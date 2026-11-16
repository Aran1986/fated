import { Router } from "express";
import { Type, ThinkingLevel } from "@google/genai";
import { getGeminiClient, isGeminiRateLimited, isQuotaOrRateLimitError, markGeminiRateLimited } from "../utils/gemini";

export const adOracleRouter = Router();

let mockRotationCounter = 0;
const adCache = new Map<number, { data: any; expiresAt: number }>();
const AD_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes per cycle slot

const fallbacks = [
  {
    banner_type: "STORE_RECOMMENDATION",
    priority: 1,
    expires_in_seconds: 60,
    content: {
      title: "✨ 50% OFF Crystal Ball Reader",
      cta_link: "https://store",
      style: { bg_color: "#b45309", text_color: "#ffffff", animation_effect: "subtle-pulse" }
    }
  },
  {
    banner_type: "PAID_AD",
    priority: 2,
    expires_in_seconds: 60,
    content: {
      title: "🌟 Try Cosmic Dating App",
      cta_link: "https://ad",
      style: { bg_color: "#0f766e", text_color: "#ffffff", animation_effect: "none" }
    }
  },
  {
    banner_type: "CROSS_PROMO",
    priority: 3,
    expires_in_seconds: 60,
    content: {
      title: "🏋️ Try Calisthenics App",
      cta_link: "https://cross",
      style: { bg_color: "#4c1d95", text_color: "#ffffff", animation_effect: "subtle-pulse" }
    }
  }
];

adOracleRouter.post("/", async (req, res) => {
  mockRotationCounter++;
  const cycle = mockRotationCounter % 3;

  const cached = adCache.get(cycle);
  if (cached && cached.expiresAt > Date.now()) {
    return res.json(cached.data);
  }

  try {
    let { userState } = req.body || {};

    if (!userState || Object.keys(userState).length <= 1) {
      if (cycle === 0) {
        userState = { activeStoreRecommendation: "Crystal Ball Reader 3000" };
      } else if (cycle === 1) {
        userState = { activePaidAds: ["Cosmic Dating App", "Star-Map Generator"] };
      } else {
        userState = { activeCrossPromos: ["Calisthenics App", "Diet Tracker"] };
      }
    }

    const aiClient = getGeminiClient();
    if (!aiClient || isGeminiRateLimited()) {
      return res.json(fallbacks[cycle]);
    }

    const prompt = `You are the Ad-Routing Oracle for our ecosystem. Based on the user's current session, state, and internal system events, you must decide what to display on the sticky Bottom Banner (AdBanner).

Rules:
1. If the user state shows an active recommendation from our AI (e.g., matching a product in the store like Crystal Ball Reader), set banner_type to "STORE_RECOMMENDATION" with Priority 1. Return it with orange or gold colors.
2. If no store recommendation is triggering, check the active paid ads array. If a valid ad exists, return "PAID_AD" with Priority 2. Return it with green or cyan colors.
3. Default Fallback: If none of the above are active, return "CROSS_PROMO" with Priority 3, featuring one of our other portfolio apps (e.g., Calisthenics App). Return it with purple or blue colors.

Make sure the "title" is catchy, and "expires_in_seconds" is 60.

User State: ${JSON.stringify(userState || {})}
`;

    const response = await aiClient.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            banner_type: {
              type: Type.STRING,
              description: "Must be STORE_RECOMMENDATION, PAID_AD, or CROSS_PROMO"
            },
            priority: {
              type: Type.NUMBER,
              description: "1 to 3"
            },
            content: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                cta_link: { type: Type.STRING },
                style: {
                  type: Type.OBJECT,
                  properties: {
                    bg_color: { type: Type.STRING },
                    text_color: { type: Type.STRING },
                    animation_effect: { type: Type.STRING }
                  }
                }
              }
            },
            expires_in_seconds: { type: Type.NUMBER }
          },
          required: ["banner_type", "priority", "content", "expires_in_seconds"]
        }
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    data.expires_in_seconds = 60;

    adCache.set(cycle, { data, expiresAt: Date.now() + AD_CACHE_TTL_MS });
    return res.json(data);
  } catch (error: any) {
    if (isQuotaOrRateLimitError(error)) {
      markGeminiRateLimited(error);
    } else {
      console.error("Ad Oracle Error:", error?.message || error);
    }

    return res.json(fallbacks[cycle]);
  }
});
