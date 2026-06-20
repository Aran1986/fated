import { Router } from "express";
import { GoogleGenAI, Type } from "@google/genai";

export const adOracleRouter = Router();

let ai: GoogleGenAI | null = null;
function getAi() {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

let mockRotationCounter = 0;

adOracleRouter.post("/", async (req, res) => {
  try {
    let { userState } = req.body;
    
    // MOCK ROTATION for demonstration
    mockRotationCounter++;
    const cycle = mockRotationCounter % 3;
    
    if (!userState || Object.keys(userState).length <= 1) {
      if (cycle === 0) {
        userState = { activeStoreRecommendation: "Crystal Ball Reader 3000" };
      } else if (cycle === 1) {
        userState = { activePaidAds: ["Cosmic Dating App", "Star-Map Generator"] };
      } else {
        userState = { activeCrossPromos: ["Calisthenics App", "Diet Tracker"] };
      }
    }
    
    const prompt = `You are the Ad-Routing Oracle for our ecosystem. Based on the user's current session, state, and internal system events, you must decide what to display on the sticky Bottom Banner (AdBanner).

Rules:
1. If the user state shows an active recommendation from our AI (e.g., matching a product in the store like Crystal Ball Reader), set banner_type to "STORE_RECOMMENDATION" with Priority 1. Return it with orange or gold colors.
2. If no store recommendation is triggering, check the active paid ads array. If a valid ad exists, return "PAID_AD" with Priority 2. Return it with green or cyan colors.
3. Default Fallback: If none of the above are active, return "CROSS_PROMO" with Priority 3, featuring one of our other portfolio apps (e.g., Calisthenics App). Return it with purple or blue colors.

Make sure the "title" is catchy, and "expires_in_seconds" is 5 so we can rotate quickly.

User State: ${JSON.stringify(userState || {})}
`;

    const aiClient = getAi();
    if (!aiClient) {
      return res.json({ success: true, ad: { title: "Cosmic Ad", message: "Discover the stars with Astral.", tokenReward: 5 }});
    }

    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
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
    
    // Force fast rotation for testing if model ignores prompt
    data.expires_in_seconds = 8;
    
    res.json(data);
  } catch (error: any) {
    const isRateLimit = error?.status === 429 || error?.message?.includes('429') || error?.message?.includes('Quota exceeded');
    if (error?.status !== 503 && !isRateLimit) {
      console.error("Ad Oracle Error:", error?.message || error);
    }
    
    // Fallback response with rotation
    mockRotationCounter++;
    const cycle = mockRotationCounter % 3;
    const fallbacks = [
      {
        banner_type: "STORE_RECOMMENDATION", priority: 1, expires_in_seconds: 8,
        content: { title: "✨ 50% OFF Crystal Ball Reader", cta_link: "https://store", style: { bg_color: "#b45309", text_color: "#ffffff", animation_effect: "subtle-pulse" } }
      },
      {
        banner_type: "PAID_AD", priority: 2, expires_in_seconds: 8,
        content: { title: "🌟 Try Cosmic Dating App", cta_link: "https://ad", style: { bg_color: "#0f766e", text_color: "#ffffff", animation_effect: "none" } }
      },
      {
        banner_type: "CROSS_PROMO", priority: 3, expires_in_seconds: 8,
        content: { title: "🏋️ Try Calisthenics App", cta_link: "https://cross", style: { bg_color: "#4c1d95", text_color: "#ffffff", animation_effect: "subtle-pulse" } }
      }
    ];

    res.json(fallbacks[cycle]);
  }
});
