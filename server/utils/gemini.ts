import { GoogleGenAI, ThinkingLevel } from '@google/genai';

let aiClient: GoogleGenAI | null = null;
const modelCooldownUntil = new Map<string, number>();

export function getGeminiClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

export function isModelCoolingDown(model: string): boolean {
  const until = modelCooldownUntil.get(model) || 0;
  return Date.now() < until;
}

export function isGeminiRateLimited(): boolean {
  return isModelCoolingDown('gemini-4-hydrogen') && isModelCoolingDown('gemini-3.1-flash-lite');
}

export function isQuotaOrRateLimitError(err: any): boolean {
  const status = err?.status || err?.code;
  const msg = String(err?.message || '');
  return (
    status === 429 ||
    status === 503 ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded') ||
    msg.includes('rate limit')
  );
}

export function markGeminiRateLimited(err: any, model = 'gemini-4-hydrogen'): void {
  const msg = String(err?.message || '');
  // Short cooldown (30s for RPM, 3m for daily quota) so we retry cleanly rather than locking out for 30m
  const isDailyExhausted = msg.includes('PerDay') || msg.includes('per day');
  const cooldownMs = isDailyExhausted ? 3 * 60 * 1000 : 30 * 1000;
  modelCooldownUntil.set(model, Date.now() + cooldownMs);
}

export function withTimeout<T>(promise: Promise<T>, ms: number, label = 'operation'): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err: any = new Error(`${label} timed out after ${ms}ms`);
      err.code = 'ETIMEDOUT';
      reject(err);
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function isTimeoutError(err: any): boolean {
  const msg = String(err?.message || '');
  return err?.code === 'ETIMEDOUT' || err?.name === 'AbortError' || msg.includes('timed out');
}

export async function generateGeminiText(options: {
  contents: string;
  systemInstruction?: string;
  responseMimeType?: string;
  responseSchema?: any;
  timeoutMs?: number;
}): Promise<string | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  const perModelTimeoutMs = options.timeoutMs ?? 9000;
  const candidateModels: Array<{ model: string; thinkingLevel?: ThinkingLevel }> = [
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
    { model: 'gemini-3.1-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
  ];

  for (const candidate of candidateModels) {
    if (isModelCoolingDown(candidate.model)) continue;

    try {
      const config: any = {};
      if (options.systemInstruction) {
        config.systemInstruction = options.systemInstruction;
      }
      if (candidate.thinkingLevel) {
        config.thinkingConfig = { thinkingLevel: candidate.thinkingLevel };
      }
      if (options.responseMimeType) {
        config.responseMimeType = options.responseMimeType;
      }
      if (options.responseSchema) {
        config.responseSchema = options.responseSchema;
      }

      const response = await withTimeout(
        ai.models.generateContent({
          model: candidate.model,
          contents: options.contents,
          config,
        }),
        perModelTimeoutMs,
        `Gemini ${candidate.model}`
      );

      const text = response.text?.trim();
      if (text) return text;
    } catch (err: any) {
      const status = err?.status || err?.code;
      if (isQuotaOrRateLimitError(err)) {
        markGeminiRateLimited(err, candidate.model);
      } else if (isTimeoutError(err)) {
        console.warn(`Gemini Timeout (${candidate.model}):`, err?.message || err);
        modelCooldownUntil.set(candidate.model, Date.now() + 60 * 1000);
      } else if (status === 404 || status === 400) {
        // Model unsupported/unavailable on this key; cool down and try next model
        modelCooldownUntil.set(candidate.model, Date.now() + 10 * 60 * 1000);
      } else {
        console.error(`Gemini Error (${candidate.model}):`, err?.message || err);
        return null;
      }
    }
  }

  return null;
}
