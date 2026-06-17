import fs from 'fs';
import path from 'path';

// Note: We use the actual JSON structure:
// "Question_1": { "Factor": "Warmth", "Type": "Positive", "Baseline_Question": "...", "Variations": { "1-1": "...", "1-2": "...", "1-3": "..."} }
export interface CattellQuestionVariantMap {
  [variantId: string]: string;
}

export interface CattellFileQuestion {
  Factor: string;
  Type: string;
  Baseline_Question: string;
  Variations: CattellQuestionVariantMap;
}

export type CattellFileSchema = Record<string, CattellFileQuestion>;

export const loadCattellQuestionsFile = (language: string): CattellFileSchema | null => {
  try {
    const filePath = path.join(process.cwd(), 'server', 'data', 'cattell', `cattell_stealth_reference_${language}.json`);
    let dataObj = null;
    if (fs.existsSync(filePath)) {
      try {
         dataObj = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (e) {
         console.error(`Syntax error in ${language} json`);
      }
    }
    
    return dataObj;
  } catch (error) {
    console.error(`Error loading Cattell JSON for language: ${language}`, error);
    return null;
  }
};

// Next unasked variation logic
export const getNextCattellQuestion = (userLogs: any[], language: string = 'en') => {
  const schema = loadCattellQuestionsFile(language);
  if (!schema) return null;

  // Track which variants have been asked
  const askedVariants = new Set<string>();
  userLogs.forEach(log => {
      askedVariants.add(log.variant_id);
  });

  const getOptions = (lang: string) => {
     if (lang.startsWith('fa')) {
        return [
           { label: "خیر (مخالفم)", score: 0, labelKey: "cattell.no" },
           { label: "تا حدودی / ممتنع", score: 1, labelKey: "cattell.depends" },
           { label: "بله (موافقم)", score: 2, labelKey: "cattell.yes" }
        ];
     }
     return [
       { label: "No / Disagree", score: 0, labelKey: "cattell.no" },
       { label: "Depends / Neutral", score: 1, labelKey: "cattell.depends" },
       { label: "Yes / Agree", score: 2, labelKey: "cattell.yes" }
     ];
  };

  // Phases: Phase 0 (first variants), Phase 1 (second variants), Phase 2 (third variants)
  // We want to ask 1 variant from all 163 questions before moving to the next variant for any question.
  let availableQuestions: any[] = [];
  for (let phase = 0; phase < 3; phase++) {
    for (const [qKey, qData] of Object.entries(schema)) {
      // Sort keys to ensure e.g. "1-1", "1-2", "1-3" order
      const varKeys = Object.keys(qData.Variations).sort();
      if (varKeys.length > phase) {
        const targetVariantKey = varKeys[phase];
        if (!askedVariants.has(targetVariantKey)) {
          availableQuestions.push({
            question_core_id: qKey,
            variant_id: targetVariantKey,
            text: qData.Variations[targetVariantKey],
            factor: qData.Factor,
            options: getOptions(language)
          });
        }
      }
    }
    
    if (availableQuestions.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableQuestions.length);
      return availableQuestions[randomIndex];
    }
  }

  // All 489 variations answered!
  return null;
};

// Check for consistency if they've answered multiple variants of the same core question
export const calculate_consistency_score = (
  q_id: string, 
  userResponses: any[]
): { score: number, alert: boolean } => {
  // Find all variants answered for this specific Question (e.g. Question_1)
  const variants = userResponses.filter(r => r.question_id === q_id);
  
  if (variants.length < 2) {
    // Need at least 2 variants to compare consistency
    return { score: 100, alert: false };
  }
  
  const scores = variants.map(v => Number(v.selected_score));
  const maxScore = Math.max(...scores);
  const minScore = Math.min(...scores);
  const scoreVariance = maxScore - minScore;
  
  // Scores are 0 (Disagree), 1 (Neutral), 2 (Agree). Max variance is 2.
  // We penalize high variance (e.g., answering Disagree to 1-1 but Agree to 1-2)
  let consistency = 100 - (scoreVariance * 35); 
  
  const latencies = variants.map(v => Number(v.response_latency_ms));
  const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  
  // Fast response implies random clicking
  if (avgLatency < 500) {
    consistency -= 30;
  }
  
  return {
      score: Math.max(0, consistency),
      alert: consistency < 50 // Trigger alert if highly inconsistent
  };
};
