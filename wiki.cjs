const https = require('https');

const titles = 'Michael Jackson|Michael Jordan|Taylor Swift|Zendaya|Tom Holland|Timothée Chalamet|Miley Cyrus|Mark Zuckerberg|Lionel Messi|Cristiano Ronaldo|Elon Musk|Angelina Jolie|Brad Pitt|Leonardo DiCaprio|Billie Eilish|Kylie Jenner|Selena Gomez|Ariana Grande';

const options = {
  hostname: 'en.wikipedia.org',
  path: `/w/api.php?action=query&prop=pageimages&titles=${encodeURIComponent(titles)}&format=json&pithumbsize=300`,
  headers: {
    'User-Agent': 'CosmicAppBot/1.0 (betcart1365@gmail.com)'
  }
};

https.get(options, (res) => {
  let body = "";
  res.on("data", (chunk) => body += chunk);
  res.on("end", () => {
    const data = JSON.parse(body);
    const pages = data.query.pages;
    for (const id in pages) {
      if (pages[id].thumbnail) {
        console.log(pages[id].title + ':::' + pages[id].thumbnail.source);
      }
    }
  });
});
