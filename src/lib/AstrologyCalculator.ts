export function calculateZodiacSign(day: number, month: number): string {
  const signs = [
    { start: [3, 21], end: [4, 19], name: 'Aries' },
    { start: [4, 20], end: [5, 20], name: 'Taurus' },
    { start: [5, 21], end: [6, 20], name: 'Gemini' },
    { start: [6, 21], end: [7, 22], name: 'Cancer' },
    { start: [7, 23], end: [8, 22], name: 'Leo' },
    { start: [8, 23], end: [9, 22], name: 'Virgo' },
    { start: [9, 23], end: [10, 22], name: 'Libra' },
    { start: [10, 23], end: [11, 21], name: 'Scorpio' },
    { start: [11, 22], end: [12, 21], name: 'Sagittarius' },
    { start: [12, 22], end: [1, 19], name: 'Capricorn' },
    { start: [1, 20], end: [2, 18], name: 'Aquarius' },
    { start: [2, 19], end: [3, 20], name: 'Pisces' }
  ];

  for (const sign of signs) {
    if (
      (month === sign.start[0] && day >= sign.start[1]) ||
      (month === sign.end[0] && day <= sign.end[1])
    ) {
      return sign.name;
    }
  }

  // Handle year wraparound for Capricorn specifically if edge cases occur
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
      return 'Capricorn';
  }

  return 'Unknown';
}

export function calculateLifePathNumber(dateString: string): number {
  if (!dateString) return 0;
  
  const reduceToSingleDigitOrMaster = (num: number): number => {
    let current = num;
    while (current > 9 && current !== 11 && current !== 22 && current !== 33) {
      current = String(current)
        .split('')
        .reduce((sum, digit) => sum + parseInt(digit, 10), 0);
    }
    return current;
  };

  const digits = dateString.replace(/[-T:\.Z]/g, ''); // strip non numeric
  let sum = 0;
  for (const char of digits) {
    if (!isNaN(parseInt(char, 10))) {
        sum += parseInt(char, 10);
    }
  }
  return reduceToSingleDigitOrMaster(sum);
}

// In a real app this uses ephemeris data (Swiss Ephemeris etc) based on birth city config
export function estimateMoonSign(day: number, month: number, year: number): string {
    // Highly approximated moon sign logic for UI mockup purposes
    const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    const pseudoHash = (day + month * 2 + year) % 12;
    return signs[pseudoHash];
}

export function estimateAscendant(birthTime: string, sunSign: string): string {
    if (!birthTime) return 'Unknown';
    // Very rough approximation: Ascendant moves ~1 sign every 2 hours, starting from Sun sign at sunrise (~6am)
    const [hours] = birthTime.split(':').map(Number);
    if (isNaN(hours)) return 'Unknown';
    
    // offset from 6AM (sunrise approx)
    const offsetBlocks = Math.floor((hours - 6) / 2);
    
    const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
    const sunIndex = signs.indexOf(sunSign);
    
    if (sunIndex === -1) return 'Unknown';
    
    let ascIndex = (sunIndex + offsetBlocks) % 12;
    if (ascIndex < 0) ascIndex += 12;
    
    return signs[ascIndex];
}

export function calculateSynastryScore(personA: any, personB: any): number {
    // Pure math mockup of synastry compatibility
    let score = 50; // base logic
    if (personA.sun_sign === personB.sun_sign) score += 15;
    if (personA.moon_sign === personB.ascendant_sign) score += 20; // Soulmate indicator
    if (personA.moon_sign === personB.moon_sign) score += 10;
    
    // Add some random variation based on names
    const hash = (String(personA.name).length + String(personB.name).length) % 10;
    score += hash;
    
    return Math.min(100, Math.max(10, score));
}
