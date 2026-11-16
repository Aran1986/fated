import { hashString } from './crypto';

export function getZodiacSign(day: number, month: number): string {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn";
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Pisces";
  return "Aries";
}

export const ZODIAC_FA: Record<string, string> = {
  Aries: 'حمل (فروردین)',
  Taurus: 'ثور (اردیبهشت)',
  Gemini: 'جوزا (خرداد)',
  Cancer: 'سرطان (تیر)',
  Leo: 'اسد (مرداد)',
  Virgo: 'سنبله (شهریور)',
  Libra: 'میزان (مهر)',
  Scorpio: 'عقرب (آبان)',
  Sagittarius: 'قوس (آذر)',
  Capricorn: 'جدی (دی)',
  Aquarius: 'دلو (بهمن)',
  Pisces: 'حوت (اسفند)',
};

const SIGN_ORDER = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const SIGN_ELEMENT: Record<string, 'Fire' | 'Earth' | 'Air' | 'Water'> = {
  Aries: 'Fire', Leo: 'Fire', Sagittarius: 'Fire',
  Taurus: 'Earth', Virgo: 'Earth', Capricorn: 'Earth',
  Gemini: 'Air', Libra: 'Air', Aquarius: 'Air',
  Cancer: 'Water', Scorpio: 'Water', Pisces: 'Water',
};

const SIGN_MODALITY: Record<string, 'Cardinal' | 'Fixed' | 'Mutable'> = {
  Aries: 'Cardinal', Cancer: 'Cardinal', Libra: 'Cardinal', Capricorn: 'Cardinal',
  Taurus: 'Fixed', Leo: 'Fixed', Scorpio: 'Fixed', Aquarius: 'Fixed',
  Gemini: 'Mutable', Virgo: 'Mutable', Sagittarius: 'Mutable', Pisces: 'Mutable',
};

export function getSignFromDob(dob?: string, fallbackSign?: string): string {
  if (dob && dob.includes('-')) {
    const parts = dob.split('-');
    if (parts.length >= 3) {
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      if (!Number.isNaN(m) && !Number.isNaN(d) && m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return getZodiacSign(d, m);
      }
    }
  }
  if (fallbackSign) {
    const normalized = fallbackSign.trim().toLowerCase();
    const match = SIGN_ORDER.find((s) => s.toLowerCase() === normalized);
    if (match) return match;
  }
  return 'Aries';
}

export function calculateLifePath(dob?: string): number {
  if (!dob) return 7;
  const digits = dob.replace(/\D/g, '');
  if (!digits) return 7;
  let sum = digits.split('').reduce((acc, ch) => acc + Number(ch), 0);
  while (sum > 9 && sum !== 11 && sum !== 22) {
    sum = String(sum).split('').reduce((acc, ch) => acc + Number(ch), 0);
  }
  return sum || 7;
}

export function calculateSynastry(opts: {
  userDob?: string;
  userSign?: string;
  partnerDob: string;
  partnerName: string;
}): {
  score: number;
  userSign: string;
  partnerSign: string;
  userElement: string;
  partnerElement: string;
  aspectName: string;
} {
  const userSign = getSignFromDob(opts.userDob, opts.userSign);
  const partnerSign = getSignFromDob(opts.partnerDob);

  const userEl = SIGN_ELEMENT[userSign] || 'Fire';
  const partnerEl = SIGN_ELEMENT[partnerSign] || 'Water';
  const userMod = SIGN_MODALITY[userSign] || 'Cardinal';
  const partnerMod = SIGN_MODALITY[partnerSign] || 'Fixed';

  // 1. Element compatibility (range: 6..28)
  let elementScore = 14;
  if (userEl === partnerEl) {
    elementScore = 26;
  } else if (
    (userEl === 'Fire' && partnerEl === 'Air') ||
    (userEl === 'Air' && partnerEl === 'Fire') ||
    (userEl === 'Earth' && partnerEl === 'Water') ||
    (userEl === 'Water' && partnerEl === 'Earth')
  ) {
    elementScore = 28;
  } else if (
    (userEl === 'Fire' && partnerEl === 'Water') ||
    (userEl === 'Water' && partnerEl === 'Fire') ||
    (userEl === 'Earth' && partnerEl === 'Air') ||
    (userEl === 'Air' && partnerEl === 'Earth')
  ) {
    elementScore = 7;
  } else {
    elementScore = 15;
  }

  // 2. Zodiac aspect by sign distance (range: 6..24)
  const idxA = SIGN_ORDER.indexOf(userSign);
  const idxB = SIGN_ORDER.indexOf(partnerSign);
  const diff = Math.abs(idxA - idxB);
  const dist = Math.min(diff, 12 - diff);

  let aspectScore = 12;
  let aspectName = 'Conjunction';
  if (dist === 4) {
    aspectScore = 24;
    aspectName = 'Trine';
  } else if (dist === 2) {
    aspectScore = 19;
    aspectName = 'Sextile';
  } else if (dist === 0) {
    aspectScore = 17;
    aspectName = 'Conjunction';
  } else if (dist === 6) {
    aspectScore = 15;
    aspectName = 'Opposition';
  } else if (dist === 1 || dist === 5) {
    aspectScore = 8;
    aspectName = dist === 5 ? 'Quincunx' : 'Semi-Sextile';
  } else if (dist === 3) {
    aspectScore = 6;
    aspectName = 'Square';
  }

  // 3. Life Path Numerology harmony (range: 4..16)
  const lpA = calculateLifePath(opts.userDob || '1995-05-15');
  const lpB = calculateLifePath(opts.partnerDob);
  const lpDiff = Math.abs(lpA - lpB);
  let numerologyScore = 10;
  if (lpDiff === 0 || lpDiff === 3 || lpDiff === 6) {
    numerologyScore = 15;
  } else if (lpDiff === 2 || lpDiff === 4) {
    numerologyScore = 11;
  } else {
    numerologyScore = 5;
  }

  // 4. Modality dynamic & deterministic Venus/Moon micro-offset (-7..+10)
  let modalityOffset = 0;
  if (userMod === partnerMod && userSign !== partnerSign) {
    modalityOffset = -3; // Fixed vs Fixed or Cardinal vs Cardinal friction
  } else if (userMod !== partnerMod) {
    modalityOffset = 3;
  }

  const microHash = Math.abs(hashString(`${opts.userDob || 'default'}:${opts.partnerDob}:${opts.partnerName.toLowerCase()}`));
  const microOffset = (microHash % 15) - 6; // -6 to +8

  const rawScore = 18 + elementScore + aspectScore + numerologyScore + modalityOffset + microOffset;
  const score = Math.max(24, Math.min(96, Math.round(rawScore)));

  return {
    score,
    userSign,
    partnerSign,
    userElement: userEl,
    partnerElement: partnerEl,
    aspectName,
  };
}

export function calculateSigns(dob: string, time: string, place: string) {
  const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  
  let sun = "Aries";
  if (dob) {
    const parts = dob.split('-');
    if (parts.length >= 3) {
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      sun = getZodiacSign(d, m);
    }
  }
  
  // Moon sign = deterministic based on hash of DOB
  const moonInt = Math.abs(hashString(dob + "moon")) % 12;
  const moon = signs[moonInt];
  
  // Rising sign = deterministic based on time and DOB
  const risingInt = Math.abs(hashString(dob + time + place + "rising")) % 12;
  const rising = signs[risingInt];
  
  return { sun: sun.toLowerCase(), moon: moon.toLowerCase(), rising: rising.toLowerCase() };
}
