import { Router } from 'express';
import { seededRandom, hashString } from '../utils/crypto';

export const crushRouter = Router();

crushRouter.post("/calculate", (req, res) => {
  const { partnerName, partnerDob, locale } = req.body;
  const isFa = locale === "fa";
  const scoreRng = seededRandom(hashString(partnerName + partnerDob));
  const score = Math.floor(scoreRng() * 30 + 70); // 70 to 99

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
  
  // Simulate delay for dramatic effect
  setTimeout(() => {
     res.json({ score, text });
  }, 1500);
});
