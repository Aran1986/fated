const fs = require('fs');

const fileContent = fs.readFileSync('server.ts', 'utf8');

const updatedDB = `const celebrityDB = [
  { id: "c1", name: "Michael Jackson", nameFa: "مایکل جکسون", dob: "1958-08-29", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Michael_Jackson_1983_%283x4_cropped%29_%28contrast%29.jpg/330px-Michael_Jackson_1983_%283x4_cropped%29_%28contrast%29.jpg" },
  { id: "c2", name: "Michael Jordan", nameFa: "مایکل جردن", dob: "1963-02-17", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Michael_Jordan_in_2014.jpg/330px-Michael_Jordan_in_2014.jpg" },
  { id: "c3", name: "Taylor Swift", nameFa: "تیلور سوئیفت", dob: "1989-12-13", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png/330px-Taylor_Swift_at_the_2023_MTV_Video_Music_Awards_%283%29.png" },
  { id: "c4", name: "Zendaya", nameFa: "زندایا", dob: "1996-09-01", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/Zendaya_-_2019_by_Glenn_Francis.jpg/330px-Zendaya_-_2019_by_Glenn_Francis.jpg" },
  { id: "c5", name: "Tom Holland", nameFa: "تام هالند", dob: "1996-06-01", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Tom_Holland_during_pro-am_Wentworth_golf_club_2023-2_%28cropped%29.jpg/330px-Tom_Holland_during_pro-am_Wentworth_golf_club_2023-2_%28cropped%29.jpg" },
  { id: "c6", name: "Timothée Chalamet", nameFa: "تیموتی شالامی", dob: "1995-12-27", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Timoth%C3%A9e_Chalamet-63482_%28cropped%29.jpg/330px-Timoth%C3%A9e_Chalamet-63482_%28cropped%29.jpg" },
  { id: "c7", name: "Miley Cyrus", nameFa: "مایلی سایرس", dob: "1992-11-23", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Miley_Cyrus_Primavera19_-226_%2848986293772%29_%28cropped%29.jpg/330px-Miley_Cyrus_Primavera19_-226_%2848986293772%29_%28cropped%29.jpg" },
  { id: "c8", name: "Mark Zuckerberg", nameFa: "مارک زاکربرگ", dob: "1984-05-14", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/F20250904AH-2824_%2854778373111%29_%283x4_cropped_on_Zuckerberg_following_the_rule_of_thirds%29.jpg/330px-F20250904AH-2824_%2854778373111%29_%283x4_cropped_on_Zuckerberg_following_the_rule_of_thirds%29.jpg" },
  { id: "c9", name: "Lionel Messi", nameFa: "لیونل مسی", dob: "1987-06-24", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/Lionel_Messi_White_House_2026_%283x4_cropped%29.jpg/330px-Lionel_Messi_White_House_2026_%283x4_cropped%29.jpg" },
  { id: "c10", name: "Cristiano Ronaldo", nameFa: "کریستیانو رونالدو", dob: "1985-02-05", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9c/President_Donald_Trump_meets_with_Cristiano_Ronaldo_in_the_Oval_Office_%2854933344262%29_%28cropped_and_rotated%29.jpg/330px-President_Donald_Trump_meets_with_Cristiano_Ronaldo_in_the_Oval_Office_%2854933344262%29_%28cropped_and_rotated%29.jpg" },
  { id: "c11", name: "Elon Musk", nameFa: "ایلان ماسک", dob: "1971-06-28", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Elon_Musk_-_54820081119_%28cropped%29.jpg/330px-Elon_Musk_-_54820081119_%28cropped%29.jpg" },
  { id: "c12", name: "Angelina Jolie", nameFa: "آنجلینا جولی", dob: "1975-06-04", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Angelina_Jolie-643531_%28cropped%29.jpg/330px-Angelina_Jolie-643531_%28cropped%29.jpg" },
  { id: "c13", name: "Brad Pitt", nameFa: "برد پیت", dob: "1963-12-18", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Brad_Pitt-69858.jpg/330px-Brad_Pitt-69858.jpg" },
  { id: "c14", name: "Leonardo DiCaprio", nameFa: "لئوناردو دیکاپریو", dob: "1974-11-11", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2d/LeoPTABFI191125-28_%28cropped%29.jpg/330px-LeoPTABFI191125-28_%28cropped%29.jpg" },
  { id: "c15", name: "Billie Eilish", nameFa: "بیلی آیلیش", dob: "2001-12-18", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/BillieEilishO2140725-39_-_54665577407_%28cropped%29.jpg/330px-BillieEilishO2140725-39_-_54665577407_%28cropped%29.jpg" },
  { id: "c16", name: "Kylie Jenner", nameFa: "کایلی جنر", dob: "1997-08-10", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Kylie_Jenner1_%28cropped%29.png/330px-Kylie_Jenner1_%28cropped%29.png" },
  { id: "c17", name: "Selena Gomez", nameFa: "سلنا گومز", dob: "1992-07-22", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Selena_Gomez_at_the_2024_Toronto_International_Film_Festival_10_%28cropped%29.jpg/330px-Selena_Gomez_at_the_2024_Toronto_International_Film_Festival_10_%28cropped%29.jpg" },
  { id: "c18", name: "Ariana Grande", nameFa: "آریانا گرانده", dob: "1993-06-26", image: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Ariana_Grande_promoting_Wicked_%282024%29.jpg/330px-Ariana_Grande_promoting_Wicked_%282024%29.jpg" }
];`;

const start = fileContent.indexOf('const celebrityDB = [');
const end = fileContent.indexOf('];', start) + 2;

const newFileContent = fileContent.substring(0, start) + updatedDB + fileContent.substring(end);
fs.writeFileSync('server.ts', newFileContent, 'utf8');
