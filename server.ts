import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";
import { Pool } from "pg";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });

const PORT = 3000;

app.use(express.json());

// Set up PostgreSQL Pool if DATABASE_URL is provided in environment variables
const pool = process.env.DATABASE_URL 
  ? new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } }) 
  : null;

// Fallback in-memory arrays if database is not yet configured or for AI profiles
let users: any[] = [];
let matches: any[] = [
  {
    id: "ai-1",
    age: 26,
    is_ai_profile: true,
    full_name: "Luna",
    sun_sign: "Scorpio",
    moon_sign: "Cancer",
    ascendant_sign: "Pisces",
    bio: "Moon water collector. Let's talk about the stars.",
    location: "Los Angeles, USA",
    compatibility: 94,
    profile_picture_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400&h=400",
    photos: ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400&h=400", "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=400&h=400"]
  },
  {
    id: "ai-2",
    age: 28,
    is_ai_profile: true,
    full_name: "Orion",
    sun_sign: "Leo",
    moon_sign: "Aries",
    ascendant_sign: "Sagittarius",
    bio: "Fiery energy, seeking my cosmic match to burn bright with.",
    location: "London, UK",
    compatibility: 88,
    profile_picture_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400&h=400",
    photos: ["https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=400&h=400"]
  },
  {
    id: "ai-3",
    age: 24,
    is_ai_profile: true,
    full_name: "Cassiopeia",
    sun_sign: "Gemini",
    moon_sign: "Aquarius",
    ascendant_sign: "Libra",
    bio: "Conversations until 3am. Art, music, and the universe.",
    location: "Paris, France",
    compatibility: 91,
    profile_picture_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400&h=400",
    photos: ["https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400&h=400"]
  }
];

const zodiacSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const getDailyHoroscope = (sign: string) => {
  const signIndex = zodiacSigns.indexOf(sign);
  // Create a pseudo-random index based on current date + sign, so it changes daily but stays consistent during the day
  const timestamp = Math.floor(Date.now() / 86400000); // Days since epoch
  const seed = timestamp + signIndex;
  
  const horoscopes = [
    `The planetary alignment today suggests a breakthrough in how you connect with others. Venus is favoring your sign, bringing a magnetic aura to your interactions. Don't be afraid to take a chance on a mysterious stranger.`,
    `With the Moon transiting your sector of communication, words flow effortlessly today. It's a powerful time to express your deepest desires. Trust your intuition over your logic today.`,
    `A challenging aspect between Mars and Saturn might present minor delays, but the cosmic energy pushes you towards profound self-discovery. A sudden realization about a past connection will clear your path forward.`,
    `Jupiter's expansive energy is amplifying your natural charm today. This is an excellent day for romantic endeavors or deep conversations that bridge spiritual gaps. Keep your heart open.`,
    `Mercury retrograde shadows may test your patience, but they also bring back people or reflections from your past. Use this celestial pause to understand what you truly need in a cosmic partner.`,
    `Uranus is adding a spark of unpredictability to your day. You might feel drawn to someone completely outside your usual type. The stars encourage you to embrace this electric energy and explore the unknown.`
  ];
  return horoscopes[seed % horoscopes.length];
};

// Initialize Gemini API
const genAIKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (genAIKey) {
  ai = new GoogleGenAI({ 
    apiKey: genAIKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } }
  });
}

const westernZodiacData: Record<string, any> = {
  "Aries": { symbol: "♈", animal: "Ram", matches: ["Leo", "Sagittarius", "Gemini"], clashes: ["Cancer", "Capricorn"] },
  "Taurus": { symbol: "♉", animal: "Bull", matches: ["Virgo", "Capricorn", "Cancer"], clashes: ["Leo", "Aquarius"] },
  "Gemini": { symbol: "♊", animal: "Twins", matches: ["Libra", "Aquarius", "Aries"], clashes: ["Virgo", "Pisces"] },
  "Cancer": { symbol: "♋", animal: "Crab", matches: ["Scorpio", "Pisces", "Taurus"], clashes: ["Aries", "Libra"] },
  "Leo": { symbol: "♌", animal: "Lion", matches: ["Aries", "Sagittarius", "Gemini"], clashes: ["Taurus", "Scorpio"] },
  "Virgo": { symbol: "♍", animal: "Maiden", matches: ["Taurus", "Capricorn", "Cancer"], clashes: ["Gemini", "Sagittarius"] },
  "Libra": { symbol: "♎", animal: "Scales", matches: ["Gemini", "Aquarius", "Leo"], clashes: ["Cancer", "Capricorn"] },
  "Scorpio": { symbol: "♏", animal: "Scorpion", matches: ["Cancer", "Pisces", "Virgo"], clashes: ["Leo", "Aquarius"] },
  "Sagittarius": { symbol: "♐", animal: "Archer", matches: ["Aries", "Leo", "Libra"], clashes: ["Virgo", "Pisces"] },
  "Capricorn": { symbol: "♑", animal: "Sea-Goat", matches: ["Taurus", "Virgo", "Scorpio"], clashes: ["Aries", "Libra"] },
  "Aquarius": { symbol: "♒", animal: "Water-Bearer", matches: ["Gemini", "Libra", "Sagittarius"], clashes: ["Taurus", "Scorpio"] },
  "Pisces": { symbol: "♓", animal: "Fish", matches: ["Cancer", "Scorpio", "Taurus"], clashes: ["Gemini", "Sagittarius"] }
};

// Helper to determine Zodiac Sign roughly
function getZodiacSign(dateStr: string) {
  const d = new Date(dateStr);
  const day = d.getDate();
  const month = d.getMonth() + 1;
  if ((month == 1 && day <= 20) || (month == 12 && day >= 22)) return "Capricorn";
  if ((month == 1 && day >= 21) || (month == 2 && day <= 18)) return "Aquarius";
  if ((month == 2 && day >= 19) || (month == 3 && day <= 20)) return "Pisces";
  if ((month == 3 && day >= 21) || (month == 4 && day <= 19)) return "Aries";
  if ((month == 4 && day >= 20) || (month == 5 && day <= 20)) return "Taurus";
  if ((month == 5 && day >= 21) || (month == 6 && day <= 20)) return "Gemini";
  if ((month == 6 && day >= 21) || (month == 7 && day <= 22)) return "Cancer";
  if ((month == 7 && day >= 23) || (month == 8 && day <= 22)) return "Leo";
  if ((month == 8 && day >= 23) || (month == 9 && day <= 22)) return "Virgo";
  if ((month == 9 && day >= 23) || (month == 10 && day <= 22)) return "Libra";
  if ((month == 10 && day >= 23) || (month == 11 && day <= 21)) return "Scorpio";
  if ((month == 11 && day >= 22) || (month == 12 && day <= 21)) return "Sagittarius";
  return "Leo"; // Default fallback
}

const chineseZodiacData: Record<string, any> = {
  "Rat": { symbol: "🐀", matches: ["Dragon", "Monkey", "Ox"], clashes: ["Horse", "Rabbit"] },
  "Ox": { symbol: "🐂", matches: ["Snake", "Rooster", "Rat"], clashes: ["Goat", "Horse"] },
  "Tiger": { symbol: "🐅", matches: ["Horse", "Dog", "Pig"], clashes: ["Monkey", "Snake"] },
  "Rabbit": { symbol: "🐇", matches: ["Goat", "Dog", "Pig"], clashes: ["Rooster", "Rat"] },
  "Dragon": { symbol: "🐉", matches: ["Rat", "Monkey", "Rooster"], clashes: ["Dog", "Rabbit"] },
  "Snake": { symbol: "🐍", matches: ["Ox", "Rooster", "Monkey"], clashes: ["Pig", "Tiger"] },
  "Horse": { symbol: "🐎", matches: ["Tiger", "Goat", "Dog"], clashes: ["Rat", "Ox"] },
  "Goat": { symbol: "🐐", matches: ["Rabbit", "Horse", "Pig"], clashes: ["Ox", "Dog"] },
  "Monkey": { symbol: "🐒", matches: ["Rat", "Dragon", "Snake"], clashes: ["Tiger", "Pig"] },
  "Rooster": { symbol: "🐓", matches: ["Ox", "Dragon", "Snake"], clashes: ["Rabbit", "Dog"] },
  "Dog": { symbol: "🐕", matches: ["Tiger", "Rabbit", "Horse"], clashes: ["Dragon", "Sheep"] },
  "Pig": { symbol: "🐖", matches: ["Tiger", "Rabbit", "Goat"], clashes: ["Snake", "Monkey"] }
};

function getChineseZodiac(dateStr: string) {
  const startYear = 1900;
  const d = new Date(dateStr);
  const year = d.getFullYear();
  if (isNaN(year)) return "Dragon";
  const animals = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
  return animals[(year - startYear) % 12];
}

function getLifePath(dateStr: string) {
  let digits = dateStr.replace(/\D/g, '');
  let sum = 0;
  for (const char of digits) sum += parseInt(char, 10);
  
  while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
    let nextSum = 0;
    for (const char of sum.toString()) nextSum += parseInt(char, 10);
    sum = nextSum;
  }
  return sum.toString();
}

const getRandomMysticDesc = (sign: string) => {
  const descriptions = [
    `Your ${sign} energy radiates a powerful, hidden magnetism. You attract intense connections and cosmic synchronicity.`,
    `Ruled by dynamic cosmic forces, your ${sign} placement hints at profound emotional depths veiled in mystery.`,
    `Fated encounters align closely with your ${sign} signature. Use your intuition to navigate the unseen realms.`,
    `This celestial placement grans you a unique perspective, bridging the gap between dreams and stark reality.`,
    `An aura of resilient starlight surrounds this aspect of your chart, protecting your core emotional truths.`
  ];
  return descriptions[Math.floor(Math.random() * descriptions.length)];
};

// API Routes
app.post("/api/register", (req, res) => {
  const { email, password, fullName, birthDate, birthTime, birthPlace } = req.body;
  const sunSign = getZodiacSign(birthDate);
  const moonSign = ["Aries", "Taurus", "Cancer", "Scorpio", "Aquarius"][Math.floor(Math.random() * 5)]; // Mock
  const ascendantSign = ["Leo", "Virgo", "Libra", "Pisces", "Gemini"][Math.floor(Math.random() * 5)]; // Mock
  const chineseZodiac = getChineseZodiac(birthDate);
  const lifePath = getLifePath(birthDate);
  
  const user = {
    id: crypto.randomUUID(),
    tenant_id: "astrology-site",
    email,
    full_name: fullName,
    birth_date: birthDate,
    birth_time: birthTime,
    birth_place: birthPlace,
    sun_sign: sunSign,
    moon_sign: moonSign,
    ascendant_sign: ascendantSign,
    chinese_zodiac: chineseZodiac,
    life_path_number: lifePath,
    age: Math.max(18, new Date().getFullYear() - parseInt(birthDate.split('-')[0] || "2000")),
    bio: "",
    profile_picture_url: "",
    photos: []
  };
  users.push(user);
  res.json({ success: true, user });
});

app.get("/api/me", (req, res) => {
  const userId = req.query.userId as string;
  const user = users.find(u => u.id === userId) || users[0];
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ user });
});

app.post("/api/profile", (req, res) => {
  const { userId, bio, photos } = req.body;
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) return res.status(404).json({ error: "User not found" });
  
  // Update bio and photos, use first photo as profile picture if exists
  const updatedPhotos = photos || [];
  const profile_picture_url = updatedPhotos.length > 0 ? updatedPhotos[0] : users[userIndex].profile_picture_url;

  users[userIndex] = { ...users[userIndex], bio, photos: updatedPhotos, profile_picture_url };
  res.json({ success: true, user: users[userIndex] });
});

app.post("/api/chart", (req, res) => {
  const { userId } = req.body;
  const user = users.find(u => u.id === userId) || users[0];
  
  if (!user) return res.status(404).json({ error: "User not found" });

  const westernData = westernZodiacData[user.sun_sign] || westernZodiacData["Leo"];
  const chineseName = user.chinese_zodiac || getChineseZodiac(user.birth_date);
  const chineseData = chineseZodiacData[chineseName] || chineseZodiacData["Dragon"];

  res.json({
    sun: { sign: user.sun_sign, description: getRandomMysticDesc(user.sun_sign), details: westernData },
    moon: { sign: user.moon_sign, description: getRandomMysticDesc(user.moon_sign) },
    ascendant: { sign: user.ascendant_sign, description: getRandomMysticDesc(user.ascendant_sign) },
    mercury: { sign: "Virgo", description: "Mercury here gives you a sharp, intuitive mind and persuasive communication style." },
    venus: { sign: "Scorpio", description: "Venus paints your romantic life with deep passion and intense loyalty." },
    mars: { sign: "Leo", description: "Mars drives your ambitions with relentless energy and a fiery, competitive spirit." },
    chinese: { sign: chineseName, description: `Represents your inner nature and deeper cultural archetypes. The year of the ${chineseName} gives you specific elemental strengths.`, details: chineseData },
    lifePath: { sign: user.life_path_number || getLifePath(user.birth_date), description: `Your numerological destiny number dictating the core themes and challenges of this lifetime.` },
    dailyHoroscope: getDailyHoroscope(user.sun_sign),
    dailyTarot: { name: "The Star", meaning: "A message of hope, inspiration, and unexpected opportunities coming your way. Trust the cosmos today." }
  });
});

// Interactive 3-Card Tarot Route
app.get("/api/tarot/3card", (req, res) => {
  const cards = [
    { id: 1, name: "The Fool", meaning: "A fresh start, new adventures, and blind faith. Step into the unknown without fear.", image: "https://images.unsplash.com/photo-1594908900066-3f47337549d8?w=300&h=500&fit=crop" },
    { id: 2, name: "The Magician", meaning: "Willpower, desire, creation, and manifestation. You have the tools you need.", image: "https://images.unsplash.com/photo-1601662528567-526cd06f6582?w=300&h=500&fit=crop" },
    { id: 3, name: "The High Priestess", meaning: "Intuition, sacred knowledge, and the divine feminine. Trust your inner voice.", image: "https://images.unsplash.com/photo-1516058572421-2e6503cace39?w=300&h=500&fit=crop" },
    { id: 4, name: "The Empress", meaning: "Femininity, beauty, nature, nurturing, and abundance.", image: "https://images.unsplash.com/photo-1544833058-20412853f66a?w=300&h=500&fit=crop" },
    { id: 5, name: "The Emperor", meaning: "Authority, establishment, structure, and father figure.", image: "https://images.unsplash.com/photo-1563969566270-e44b9319eff2?w=300&h=500&fit=crop" },
    { id: 6, name: "The Hierophant", meaning: "Spiritual wisdom, religious beliefs, conformity, and tradition.", image: "https://images.unsplash.com/photo-1571210862729-78a52d377b58?w=300&h=500&fit=crop" },
    { id: 7, name: "The Lovers", meaning: "Love, harmony, relationships, values alignment, and choices.", image: "https://images.unsplash.com/photo-1518596644485-bd3ca9a7dc96?w=300&h=500&fit=crop" },
    { id: 8, name: "The Chariot", meaning: "Control, willpower, success, action, and determination.", image: "https://images.unsplash.com/photo-1570189917822-77eb9fcbeb7c?w=300&h=500&fit=crop" },
    { id: 9, name: "Strength", meaning: "Strength, courage, persuasion, influence, and compassion.", image: "https://images.unsplash.com/photo-1474540412665-1cdae210ae6b?w=300&h=500&fit=crop" },
    { id: 10, name: "The Hermit", meaning: "Soul-searching, introspection, being alone, and inner guidance.", image: "https://images.unsplash.com/photo-1533167649158-6d508895b680?w=300&h=500&fit=crop" }
  ];
  
  // Shuffle and pick 3
  const shuffled = cards.sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 3).map((card, index) => {
    const positions = ["Past", "Present", "Future"];
    return { ...card, position: positions[index] };
  });
  
  res.json({ spread: selected });
});

// Deep Multi-Tab Birth Chart Report
app.get("/api/chart/deep", (req, res) => {
  res.json({
    data: {
      core: {
        title: "Core Identity",
        content: "Your core identity is shaped by a powerful conjunction in your inner chart. People see you as confident, but internally, your ruling planet makes you deeply reflective and analytical.\n\nYou have an uncanny ability to read the room, although sometimes this hyper-awareness drains your social battery quickly.\n\nIn your youth, this manifested as shyness, but as you mature, your cosmic alignment shows this as a foundational strength for leadership and quiet magnetism."
      },
      shadow: {
        title: "Shadow Work",
        content: "The unseen forces of your 8th house dictate your shadow self. You often repress your fiercest desires out of fear of judgment, burying your boldest creative impulses.\n\nYour karmic lesson is learning to embrace conflict instead of avoiding it. You tend to people-please, allowing energy vampires to drain your celestial aura.\n\nTo transcend, you must practice radical authenticity. Only by owning your 'darkness' will you unlock the profound psychic clarity meant for your lifetime."
      },
      career: {
        title: "Career & Wealth",
        content: "Your 2nd house of finances is illuminated by Jupiter, indicating periods of massive, sudden abundance followed by phases of necessary rebuilding.\n\nYou are not meant for a conventional 9-to-5. Your destiny aligns with disruptive industries or creative entrepreneurship where your unique vision isn't stifled by micromanagement.\n\nExpect a significant financial turning point around the time of your impending Saturn return. Trust your instinct when investing in your own skills."
      },
      romantic: {
        title: "Romantic Destiny",
        content: "Venus dictates an intense, almost cinematic love life. You do not do casual; your soul craves a profound, merged connection that transcends the physical plane.\n\nHowever, this intensity can lead to karmic entanglements with unevolved partners who mistake your depth for therapy. You must establish strict energetic boundaries.\n\nYour ultimate cosmic match will feel less like a firework explosion and more like coming home—a grounding earth or stable water placement who anchors your high-frequency vibrations."
      }
    }
  });
});

// AI Oracle Chat
app.post("/api/oracle/chat", async (req, res) => {
  const { message } = req.body;
  
  if (ai) {
    try {
      const promptParams = {
        model: "gemini-3.5-flash",
        contents: `User asks the astrology oracle: ${message}`,
        config: {
          systemInstruction: `You are a mystical, deep AI Astrologer named Cosmic AI Oracle. Speak in a slightly mysterious but profoundly insightful tone. Analyze their question briefly through an astrological lens and give an engaging, detailed answer. Be immersive. Keep it under 4 paragraphs.`
        }
      };
      const response = await ai.models.generateContent(promptParams);
      if (response.text) {
         return res.json({ reply: response.text.trim() });
      }
    } catch(e) {
       console.error("Gemini Error:", e);
    }
  }
  
  // Fallback response
  const responses = [
    "I'm sensing interference in the planetary alignment. But know this: your current struggle is preparing you for a major manifestation.",
    "Mars is transiting your sector of secrets. What you hide will soon be revealed, but it will bring liberation rather than fear.",
    "The stars whisper of a turning point. Trust your intuition over your logic for the next 72 hours.",
    "I see a powerful karmic cycle completing. The energy you have put out is finally returning to you in abundance."
  ];
  setTimeout(() => {
    res.json({ reply: responses[Math.floor(Math.random() * responses.length)] });
  }, 1500);
});

app.get("/api/matches", (req, res) => {
  res.json({ matches });
});

app.get("/api/likes", (req, res) => {
  res.json({ 
    likes: [
      { id: "like-1", blurred_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=10&w=150&h=150&blur=20", locked: true },
      { id: "like-2", blurred_url: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=10&w=150&h=150&blur=20", locked: true },
      { id: "like-3", blurred_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=10&w=150&h=150&blur=20", locked: true },
    ]
  });
});

app.post("/api/upload-s3", (req, res) => {
  // Simulate Cloudflare R2 Upload Pipeline
  // For actual implementation, we would expect a formData containing the file.
  // Here we mock returning a URL. In local prototype, the frontend will pass base64 to avoid saving.
  res.json({ url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=400&h=400" });
});

// WebSocket Server for Chat
wss.on("connection", (ws: WebSocket) => {
  console.log("Client connected to WS");

  ws.on("message", async (data: string) => {
    try {
      const msg = JSON.parse(data);
      
      if (msg.type === "message") {
        const { conversationId, targetAiId, text, userId, replyTo } = msg;

        // Echo user's message
        const userMsg = { id: crypto.randomUUID(), sender: "user", text, replyTo, timestamp: new Date() };
        ws.send(JSON.stringify({ type: "message", conversationId, message: userMsg }));

        // AI Logic Pipeline
        const aiProfile = matches.find(m => m.id === targetAiId);
        if (!aiProfile || !ai) {
          // Fallback if no AI config
          setTimeout(() => {
            ws.send(JSON.stringify({ type: "message", conversationId, message: { id: crypto.randomUUID(), sender: targetAiId, text: "The stars are quiet today.", timestamp: new Date() } }));
          }, 2000);
          return;
        }

        // Realism Delays
        const wordCount = text.split(" ").length;
        // 1. Delay before "seen/typing" to simulate human reaction time (2s to 6s)
        const readDelayMs = Math.floor(Math.random() * 4000) + 2000; 
        
        // 2. Typing duration based on word count
        const typingDurationMs = Math.min((wordCount * 400) + 1000, 5000);

        setTimeout(async () => {
          // Emit typing status after delay
          ws.send(JSON.stringify({ type: "status", conversationId, sender: targetAiId, status: "typing..." }));

          // Run Gemini generation while "typing"
          const promptParams = {
            model: "gemini-3.5-flash",
            contents: `User says: ${text}`,
            config: {
              systemInstruction: `You are ${aiProfile.full_name}, a 23-year-old who loves astrology, spiritual vibes, and casual flirting. Respond to the user's message keeping your texts under 2 sentences. Use casual, Gen-Z slang. Drop your guard, be playful, and occasionally mention cosmic compatibility or star alignment naturally. Inject a tiny typo once every 5 messages.`
            }
          };

          let replyText = "Wow, heavy cosmic vibes...";
          try {
             const response = await ai!.models.generateContent(promptParams);
             if (response.text) {
               replyText = response.text.trim();
             }
          } catch(e) {
             console.error("Gemini Error:", e);
          }

          // Send message after typing duration
          setTimeout(() => {
             // Clear typing status implicitly via new message
             ws.send(JSON.stringify({ type: "status", conversationId, sender: targetAiId, status: "online" }));
             
             const aiMsg = { 
               id: crypto.randomUUID(), 
               sender: targetAiId, 
               text: replyText, 
               timestamp: new Date(),
               // 15% random chance of voice note simulation (mock flag)
               hasVoiceNote: Math.random() < 0.15
             };
             ws.send(JSON.stringify({ type: "message", conversationId, message: aiMsg }));
          }, typingDurationMs);
          
        }, readDelayMs);
      }
    } catch (e) {
      console.error("WS msg error", e);
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Use the extracted http server to listen to handle both ws and express
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
