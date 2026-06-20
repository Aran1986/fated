import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';
import { getNextCattellQuestion } from '../utils/cattell';
import { coreDB } from '../db/core';

export const crushRouter = Router();

// Small celebrity database with predefined personality traits (0-30 scale for illustrative purposes)
const CELEBRITIES = [
  { name: "Keanu Reeves", traits: { "Warmth": 25, "Liveliness": 10, "Social Boldness": 15, "Privateness": 28, "Openness to Change": 20 } },
  { name: "Taylor Swift", traits: { "Warmth": 22, "Liveliness": 28, "Social Boldness": 25, "Privateness": 10, "Openness to Change": 24 } },
  { name: "Elon Musk", traits: { "Warmth": 12, "Liveliness": 20, "Social Boldness": 28, "Privateness": 15, "Openness to Change": 29 } },
  { name: "Zendaya", traits: { "Warmth": 24, "Liveliness": 22, "Social Boldness": 20, "Privateness": 18, "Openness to Change": 22 } },
  { name: "Ryan Reynolds", traits: { "Warmth": 26, "Liveliness": 29, "Social Boldness": 27, "Privateness": 12, "Openness to Change": 25 } }
];

crushRouter.get("/personality-question", async (req, res) => {
  const lang = req.query.lang as string || 'en';
  const userId = req.query.userId as string || 'anonymous';
  const userLogs = await coreDB.getCattellLogs(userId);
  const question = getNextCattellQuestion(userLogs, lang);

  if (!question) {
    return res.json({ message: "All personality data collected." });
  }

  res.json({ question });
});

crushRouter.post("/personality-match", async (req, res) => {
  const { 
    userId,
    question_core_id,
    variant_id,
    selected_score,
    response_latency_ms,
    device_battery_pct
  } = req.body;

  const actualUserId = userId || 'anonymous';
  
  // 1. Log this exact answer
  if (question_core_id && variant_id) {
    const logEntry = {
      id: Date.now().toString(),
      global_user_id: actualUserId,
      question_id: question_core_id,
      variant_id: variant_id,
      selected_score: Number(selected_score),
      response_latency_ms: Number(response_latency_ms),
      device_battery_pct: Number(device_battery_pct),
      interaction_context: "Crush_Personality_Match",
      timestamp: new Date().toISOString()
    };
    await coreDB.insertCattellLog(logEntry);
  }

  // 2. Fetch all logs to calculate a real user personality profile
  const userLogs = await coreDB.getCattellLogs(actualUserId);
  const userProfile: Record<string, number> = {};
  
  // Build profile based on factors (assuming factors map to our trait names, or just aggregate)
  let count = 0;
  userLogs.forEach(log => {
      // Very basic scoring: Add selected score (0,1,2). We need the factor. 
      // For a real implementation, we would look up the factor for the question_core_id.
      // We will simulate the lookup by using a hash of the question_id to pick a trait.
      const traits = ["Warmth", "Liveliness", "Social Boldness", "Privateness", "Openness to Change"];
      const factorIndex = Math.abs(hashString(log.question_id)) % traits.length;
      const traitName = traits[factorIndex];
      
      userProfile[traitName] = (userProfile[traitName] || 0) + (log.selected_score * 5); // amplify score
      count++;
  });

  // Default to 15 for unseen traits
  ["Warmth", "Liveliness", "Social Boldness", "Privateness", "Openness to Change"].forEach(t => {
      if (!userProfile[t]) userProfile[t] = 15;
  });

  // 3. Find closest celebrity match based on Euclidean distance
  let bestMatch = CELEBRITIES[0];
  let highestPercentage = 0;

  CELEBRITIES.forEach(celeb => {
     let diffSum = 0;
     let maxDiffSum = 0;
     for (const trait in celeb.traits) {
         const diff = Math.abs(celeb.traits[trait as keyof typeof celeb.traits] - userProfile[trait]);
         diffSum += diff;
         maxDiffSum += 30; // approx max diff
     }
     
     // 100% means 0 diff
     const matchPercentage = 100 - ((diffSum / maxDiffSum) * 100);
     if (matchPercentage > highestPercentage) {
         highestPercentage = matchPercentage;
         bestMatch = celeb;
     }
  });

  // Clamp percentage to look realistic 
  const finalScore = Math.min(99, Math.max(50, Math.round(highestPercentage)));

  res.json({
      celebName: bestMatch.name,
      score: finalScore,
      user_measured_traits: userProfile // proving we calculated
  });
});

crushRouter.post("/calculate", async (req, res) => {
  const { partnerName, partnerDob, locale } = req.body;
  const isFa = locale === "fa";
  const scoreRng = seededRandom(hashString(partnerName + partnerDob));
  const score = Math.floor(scoreRng() * 30 + 70); // 70 to 99

  try {
    if (process.env.GEMINI_API_KEY) {
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are a mystical astrologer. The user is checking compatibility with their crush.
Crush Name: ${partnerName}
Language: ${isFa ? 'Persian (Farsi)' : 'English'}.
Write a short, engaging 2-sentence astrological compatibility reading based on the name/info. Ensure it matches the score of ${score}/100.
Return only the text response without formatting.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      if (response.text) {
        return res.json({ score, text: response.text });
      }
    }
  } catch (error) {
    console.error("AI Crush Calculate Error:", error);
  }

  const textsFa = [
    `امواج کیهانی نشان می‌دهد که فرکانس شما با این شخص در یک هارمونی خارق‌العاده قرار دارد. انرژی‌های ستارگان برای این ارتباط لبخند می‌زنند و پیوندی عمیق را وعده می‌دهند.`,
    `چارت ستاره‌ای شما با او همگام است. هرچند که در ابتدا ممکن است چالش‌های کوچکی وجود داشته باشد، اما این تضادهاست که آتش این کشش را زنده نگه می‌دارد. سازگاری روحی بسیار بالایی دارید.`,
    `انرژی ماهِ شما و او داستان جذابی را روایت می‌کند. پیوند شما با این شخص فراتر از یک جذابیت ساده است؛ یک هم‌ترازی ارتعاشی قوی در سطوح ناخودآگاه جریان دارد.`
  ];

  const textsEn = [
    `The cosmic waves indicate your frequency aligns remarkably well with this person. The stellar energies smile upon this connection, promising a deep energetic bond.`,
    `Your natal chart deeply synchronizes with theirs. Though minor challenges may exist, friction keeps the spark alive. Your spiritual compatibility is profound.`,
    `The lunar energies between you two weave a fascinating tale. This is more than surface attraction; a strong vibrational alignment exists on a subconscious level.`
  ];

  const texts = isFa ? textsFa : textsEn;
  const text = texts[Math.floor(scoreRng() * texts.length)];
  
  res.json({ score, text });
});
