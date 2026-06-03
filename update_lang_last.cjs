const fs = require('fs');

const additionsEN = `
    'zodiac.aries': 'Aries',
    'zodiac.taurus': 'Taurus',
    'zodiac.gemini': 'Gemini',
    'zodiac.cancer': 'Cancer',
    'zodiac.leo': 'Leo',
    'zodiac.virgo': 'Virgo',
    'zodiac.libra': 'Libra',
    'zodiac.scorpio': 'Scorpio',
    'zodiac.sagittarius': 'Sagittarius',
    'zodiac.capricorn': 'Capricorn',
    'zodiac.aquarius': 'Aquarius',
    'zodiac.pisces': 'Pisces',
    'loc.la': 'Los Angeles, USA',
    'loc.london': 'London, UK',
    'loc.paris': 'Paris, France',
    'format.name_age': '{name}, {age}',
`;

const additionsFA = `
    'zodiac.aries': 'فروردین (Aries)',
    'zodiac.taurus': 'اردیبهشت (Taurus)',
    'zodiac.gemini': 'خرداد (Gemini)',
    'zodiac.cancer': 'تیر (Cancer)',
    'zodiac.leo': 'مرداد (Leo)',
    'zodiac.virgo': 'شهریور (Virgo)',
    'zodiac.libra': 'مهر (Libra)',
    'zodiac.scorpio': 'آبان (Scorpio)',
    'zodiac.sagittarius': 'آذر (Sagittarius)',
    'zodiac.capricorn': 'دی (Capricorn)',
    'zodiac.aquarius': 'بهمن (Aquarius)',
    'zodiac.pisces': 'اسفند (Pisces)',
    'loc.la': 'لس آنجلس، آمریکا',
    'loc.london': 'لندن، انگلیس',
    'loc.paris': 'پاریس، فرانسه',
    'format.name_age': '{name}، {age}',
`;

let content = fs.readFileSync('src/contexts/LanguageContext.tsx', 'utf8');

// Insert after 'profile.allowed': 'Allowed',
content = content.replace(/'profile.allowed': 'Allowed',/g, "'profile.allowed': 'Allowed'," + additionsEN);
content = content.replace(/'profile.allowed': 'مجاز',/g, "'profile.allowed': 'مجاز'," + additionsFA);

fs.writeFileSync('src/contexts/LanguageContext.tsx', content, 'utf8');
