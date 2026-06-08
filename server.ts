import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI } from "@google/genai";
import crypto from "crypto";
import { Pool } from "pg";
import { UAParser } from "ua-parser-js";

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
let socialBounties: any[] = [];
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
    persona_style: "Gen-Z slang, witty, very short texts... uses lowercase mostly.",
    lorebook: { hometown: "Los Angeles", university: "UCLA Drop Out", hobbies: ["matcha", "tarot reading at midnight", "thrift shopping"] },
    visual_description: "A brunette girl wearing a dark aesthetic outfit, standing alone under neon lights.",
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
    persona_style: "Confident, charismatic, bold, poetic.",
    lorebook: { hometown: "London", profession: "Freelance Photographer", lifestyle: "Night owl, loves indie rock and spontaneous trips to the coast." },
    visual_description: "A confident man with sharp features and a stylish coat, outdoors in front of a slightly blurred moody backdrop.",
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
    persona_style: "Dreamy, intellectual, gentle, uses big words sometimes but casually.",
    lorebook: { hometown: "Paris", education: "Sorbonne Art History major", traits: "Loves painting abstracts and walking by the Seine." },
    visual_description: "A serene looking girl with soft lighting hitting her face, standing in what feels like an old European courtyard.",
    profile_picture_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400&h=400",
    photos: ["https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=400&h=400"]
  }
];

const zodiacSigns = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

const getHoroscope = (sign: string, periodType: 'daily'|'weekly'|'monthly'|'yearly', userSeed: string, locale: string = "en") => {
  const signIndex = zodiacSigns.indexOf(sign);
  let baseTimestamp = 0;
  const now = new Date();
  
  if (periodType === 'daily') baseTimestamp = Math.floor(now.getTime() / 86400000);
  else if (periodType === 'weekly') baseTimestamp = Math.floor(now.getTime() / (86400000 * 7));
  else if (periodType === 'monthly') baseTimestamp = now.getFullYear() * 12 + now.getMonth();
  else if (periodType === 'yearly') baseTimestamp = now.getFullYear();

  // Use a simple hash code for the userSeed string to ensure user-specific results
  let userHash = 0;
  for (let i = 0; i < userSeed.length; i++) {
     userHash = userSeed.charCodeAt(i) + ((userHash << 5) - userHash);
  }
  
  // Ensure positive hash
  userHash = Math.abs(userHash);
  
  const seed = baseTimestamp + signIndex + userHash;
  
  const translations: Record<string, { daily: string[], weekly: string[], monthly: string[], yearly: string[] }> = {
    en: {
      daily: [
        `The planetary alignment today suggests a breakthrough in how you connect with others. Venus favors your sign, bringing a magnetic aura.`,
        `Words flow effortlessly today. It's a powerful time to express your deepest desires and trust your intuition.`,
        `The cosmic energy pushes you towards profound self-discovery today. A sudden realization will clear your path forward.`,
        `Jupiter's expansive energy is amplifying your natural charm. This is an excellent day for romantic endeavors.`,
        `Use this celestial pause to understand what you truly need. You are vibrating at a frequency that attracts what you focus on.`,
        `Uranus adds a spark of unpredictability to your day. You might feel drawn to the unknown. Embrace the electric energy.`
      ],
      weekly: [
        `This week brings a massive shift in your emotional sectors. You'll find yourself revisiting old hobbies that ground you. Keep an eye out for meaningful coincidences around Thursday.`,
        `Career and public image take the spotlight this week. The stars align to offer you a supportive network. Do not shy away from voicing your ambition.`,
        `A week of profound inner work. As the moon waxes, you'll shed outdated beliefs. Take extra rest and drink plenty of water to process the energetic upgrades.`,
        `Passionate encounters and deep conversations define your week. Expect someone to mirror your exact frequency, leading to an intense exchange of ideas.`
      ],
      monthly: [
        `This month is a marathon of spiritual growth. The sun transiting through your supportive houses means you're building a foundation. Expect out-of-the-blue messages from distant friends.`,
        `A month characterized by rapid transformation. What starts as a minor inconvenience will redirect you to a much better path. Trust the universe's rerouting.`,
        `Financial and material stability are your key themes for this month. The cosmic weather supports long-term planning and establishing new, healthy routines.`,
        `A profoundly romantic and creative month. Your ruling planets are harmonizing, illuminating your path with joy and synchronicities. Stay open to unexpected invitations.`
      ],
      yearly: [
        `This year is defined by your mastery over your shadow self. It is a period of stepping into a deeper, more authentic version of your power. Major milestone around the autumn equinox.`,
        `The overarching theme of the year is expansion. You will travel, intellectually or physically, further than before. Embrace the discomfort of learning.`,
        `A year of solidifying your core relationships. The cosmos is testing your boundaries, helping you figure out who truly aligns with your soul's purpose.`,
        `Your creative rebirth! The year ahead provides endless inspiration. You will leave behind an old identity and embrace your true celestial calling.`
      ]
    },
    fa: {
      daily: [
        `تراز سیاره‌ای امروز نشان‌دهنده گشایشی در نحوه ارتباط شما با دیگران است. ونوس به نفع نشان شماست و هاله‌ای مغناطیسی به همراه می‌آورد.`,
        `امروز کلمات بدون تلاش جاری می‌شوند. زمان قدرتمندی برای ابراز عمیق‌ترین خواسته‌های شما و اعتماد به شهودتان است.`,
        `انرژی کیهانی امروز شما را به سمت خودشناسی سوق می‌دهد. یک درک ناگهانی مسیر حرکت شما را پاک و هموار خواهد کرد.`,
        `انرژی انبساطی مشتری در حال تقویت جذابیت طبیعی شماست. امروز روزی عالی برای تلاش‌های عاطفی و عاشقانه است.`,
        `از این مکث کیهانی برای درک آنچه واقعاً نیاز دارید استفاده کنید. شما در فرکانسی مرتعش می‌شوید که هر آنچه روی آن تمرکز کنید را جذب می‌کند.`,
        `اورانوس جرقه‌ای از غیرمنتظره بودن به روز شما اضافه می‌کند. ممکن است به سمت چیزهای ناشناخته کشیده شوید. این انرژی الکتریکی را در آغوش بگیرید.`
      ],
      weekly: [
        `این هفته تغییری بزرگ در بخش‌های احساسی شما به همراه دارد. خود را در حال بازبینی سرگرمی‌های قدیمی خواهید یافت که شما را لنگر می‌اندازند. در حوالی روز پنجشنبه منتظر همزمانی‌های معنادار باشید.`,
        `شغل و تصویر عمومی شما در این هفته در مرکز توجه قرار دارد. ستاره‌ها همسو هستند تا شبکه‌ای حمایتی به شما ارائه دهند. از بیان آرزوهای خود خجالت نکشید.`,
        `هفته‌ای از کارهای درونی عمیق. همانطور که ماه رشد می‌کند، باورهای قدیمی را دور خواهید ریخت. استراحت بیشتری داشته باشید و آب زیادی بنوشید تا ارتقاهای انرژی را پردازش کنید.`,
        `ملاقات‌های پرشور و گفتگوهای عمیق هفته شما را تعریف می‌کنند. انتظار داشته باشید شخصی فرکانس دقیق شما را منعکس کند و منجر به تبادل شدید ایده‌ها شود.`
      ],
      monthly: [
        `این ماه یک ماراتن از رشد معنوی است. عبور خورشید از خانه‌های حمایتی شما به این معنی است که در حال ساختن یک پایه محکم هستید. منتظر پیام‌های ناگهانی از دوستان دور خود باشید.`,
        `ماهی با ویژگی تغییرات سریع. آنچه به عنوان یک ناراحتی جزئی شروع می‌شود، شما را به مسیری بسیار بهتر هدایت خواهد کرد. به تغییر مسیر جهان اعتماد کنید.`,
        `ثبات مالی و مادی مضامین اصلی شما برای این ماه هستند. آب و هوای کیهانی از برنامه‌ریزی بلندمدت و ایجاد روتین‌های جدید و سالم حمایت می‌کند.`,
        `ماهی عمیقاً عاشقانه و خلاقانه. سیارات حاکم شما در حال هماهنگی هستند و مسیر شما را با شادی و همزمانی‌ها روشن می‌کنند. نسبت به دعوت‌های غیرمنتظره پذیرا باشید.`
      ],
      yearly: [
        `امسال با تسلط شما بر سایه درونی‌تان تعریف می‌شود. این دوره‌ای برای ورود به نسخه‌ای عمیق‌تر و اصیل‌تر از قدرت شماست. نقطه عطف بزرگ در حوالی اعتدال پاییزی رخ خواهد داد.`,
        `تم کلی سال جدید، بسط و گسترش است. شما از نظر فکری یا فیزیکی بیشتر از گذشته سفر خواهید کرد. ناراحتی یادگیری چیزهای جدید را در آغوش بگیرید.`,
        `سالی برای تحکیم روابط اصلی خود. کیهان در حال آزمایش مرزهای شما است و به شما کمک می‌کند بفهمید چه کسی واقعاً با هدف روح شما همسو است.`,
        `تولد دوباره خلاقیت شما! سال پیش رو الهام‌بخشی بی‌پایانی به همراه دارد. شما هویت قدیمی خود را پشت سر خواهید گذاشت و ندای کیهانی واقعی خود را در آغوش خواهید کشید.`
      ]
    },
    es: {
      daily: [
        `La alineación planetaria de hoy sugiere un gran avance en cómo te conectas con los demás. Venus favorece tu signo, trayendo un aura magnética.`,
        `Las palabras fluyen sin esfuerzo hoy. Es un momento poderoso para expresar tus deseos más profundos y confiar en tu intuición.`,
        `La energía cósmica te empuja hacia un profundo autodescubrimiento hoy. Una comprensión repentina despejará tu camino hacia adelante.`,
        `La energía expansiva de Júpiter está amplificando tu encanto natural. Este es un excelente día para los esfuerzos románticos.`,
        `Usa esta pausa celestial para comprender lo que realmente necesitas. Estás vibrando a una frecuencia que atrae aquello en lo que te concentras.`,
        `Urano agrega una chispa de imprevisibilidad a tu día. Podrías sentirte atraído por lo desconocido. Adopta esta energía eléctrica.`
      ],
      weekly: [
        `Esta semana trae un cambio masivo en tus sectores emocionales. Te encontrarás revisitando viejos pasatiempos que te conectan. Estate atento a coincidencias significativas alrededor del jueves.`,
        `La carrera y la imagen pública se llevan el protagonismo esta semana. Las estrellas se alinean para ofrecerte una red de apoyo. No temas expresar tu ambición.`,
        `Una semana de profundo trabajo interior. A medida que la luna crece, te desharás de creencias obsoletas. Toma un descanso extra y bebe mucha agua para procesar las actualizaciones energéticas.`,
        `Los encuentros apasionados y las conversaciones profundas definen tu semana. Espera que alguien refleje tu frecuencia exacta, lo que llevará a un intenso intercambio de ideas.`
      ],
      monthly: [
        `Este mes es un maratón de crecimiento espiritual. El sol en tránsito por tus casas de apoyo significa que estás construyendo una base. Espera mensajes inesperados de amigos lejanos.`,
        `Un mes caracterizado por una rápida transformación. Lo que comienza como un inconveniente menor te redirigirá a un camino mucho mejor. Confía en el cambio de dirección del universo.`,
        `La estabilidad financiera y material son tus temas clave para este mes. El clima cósmico respalda la planificación a largo plazo y el establecimiento de nuevas rutinas saludables.`,
        `Un mes profundamente romántico y creativo. Tus planetas regentes se están armonizando, iluminando tu camino con alegría y sincronicidades. Mantente abierto a invitaciones inesperadas.`
      ],
      yearly: [
        `Este año se define por tu maestría sobre tu yo de sombra. Es un período para dar un paso hacia una versión más profunda y auténtica de tu poder. Hito importante alrededor del equinoccio de otoño.`,
        `El tema general del año es la expansión. Viajarás, intelectual o físicamente, más lejos que antes. Abraza la incomodidad de aprender.`,
        `Un año para consolidar tus relaciones principales. El cosmos está poniendo a prueba tus límites, ayudándote a descubrir quién se alinea verdaderamente con el propósito de tu alma.`,
        `¡Tu renacimiento creativo! El año por delante ofrece una inspiración infinita. Dejarás atrás una vieja identidad y abrazarás tu verdadero llamado celestial.`
      ]
    },
    pt: {
      daily: [
        "O alinhamento planetário de hoje sugere um avanço em como você se conecta com os outros. Vênus favorece seu signo, trazendo uma aura magnética.",
        "As palavras fluem sem esforço hoje. É um momento poderoso para expressar seus desejos mais profundos e confiar em sua intuição.",
        "A energia cósmica empurra você para uma profunda autodescoberta hoje. Uma súbita percepção limpará o seu caminho.",
        "A energia expansiva de Júpiter está amplificando seu encanto natural. Este é um excelente dia para empreendimentos amorosos.",
        "Use esta pausa celestial para entender o que você realmente precisa. Você está vibrando em uma frequência que atrai o que foca.",
        "Urano adiciona uma faísca de imprevisibilidade ao seu dia. Você pode ser atraído pelo desconhecido. Abrace essa energia."
      ],
      weekly: [
        "Esta semana traz uma grande mudança em seus setores emocionais. Você se verá revisitando velhos hobbies. Fique de olho em coincidências significativas perto de quinta-feira.",
        "A carreira e a imagem pública ganham destaque. As estrelas se alinham para oferecer a você uma rede de apoio. Não tenha medo de expressar sua ambição.",
        "Uma semana de profundo trabalho interior. À medida que a lua cresce, você abandonará crenças ultrapassadas. Descanse mais e beba muita água.",
        "Encontros apaixonados e conversas profundas definem sua semana. Espere que alguém espelhe sua frequência exata."
      ],
      monthly: [
        "Este mês é uma maratona de crescimento espiritual. O sol passando pelas suas áreas de apoio significa que você está construindo uma base.",
        "Um mês caracterizado por rápida transformação. O que começa como um pequeno inconveniente, o redirecionará para um caminho muito melhor.",
        "Estabilidade financeira e material são os seus temas principais. O clima cósmico apoia o planejamento de longo prazo.",
        "Um mês profundamente romântico e criativo. Seus planetas regentes estão se harmonizando, iluminando seu caminho com alegria."
      ],
      yearly: [
        "Este ano é definido por seu domínio sobre as sombras interiores. É um período de assumir uma versão mais profunda e autêntica de seu poder.",
        "O tema principal do ano é expansão. Você viajará mais longe do que nunca, intelectualmente ou fisicamente.",
        "Um ano para consolidar seus relacionamentos centrais. O cosmos testará seus limites para ajudá-lo a crescer.",
        "Seu renascimento criativo! O ano à frente traz inspiração infinita. Você deixará uma velha identidade para trás."
      ]
    },

    it: {
      daily: [
        "L'allineamento planetario di oggi suggerisce una svolta nel modo in cui ti connetti con gli altri. Venere favorisce il tuo segno, portando un'aura magnetica.",
        "Le parole fluiscono senza sforzo oggi. È un momento potente per esprimere i tuoi desideri più profondi e fidarti del tuo intuito.",
        "L'energia cosmica ti spinge oggi verso una profonda scoperta di te stesso. Una realizzazione improvvisa chiarirà la tua strada.",
        "L'energia espansiva di Giove sta amplificando il tuo fascino naturale. Questa è una giornata eccellente per le questioni romantiche.",
        "Usa questa pausa celeste per capire di cosa hai veramente bisogno. Stai vibrando a una frequenza che attrae ciò su cui ti concentri.",
        "Urano aggiunge una scintilla di imprevedibilità alla tua giornata. Potresti sentirti attratto dall'ignoto. Abbraccia l'energia elettrica."
      ],
      weekly: [
        "Questa settimana porta un cambiamento enorme nei tuoi settori emotivi. Ti ritroverai a rivisitare vecchi hobby che ti radicano.",
        "Carriera e immagine pubblica sono al centro dell'attenzione questa settimana. Le stelle si allineano per offrirti una rete di supporto.",
        "Una settimana di profondo lavoro interiore. Mentre la luna cresce, ti libererai di vecchie convinzioni.",
        "Incontri appassionati e conversazioni profonde definiscono la tua settimana. Aspettati che qualcuno rifletta l'esatta frequenza delle tue idee."
      ],
      monthly: [
        "Questo mese è una maratona di crescita spirituale. Il sole che transita nelle tue case di supporto significa che stai gettando delle fondamenta.",
        "Un mese caratterizzato da rapida trasformazione. Ciò che inizia come un piccolo inconveniente ti reindirizzerà su una strada molto migliore.",
        "Stabilità finanziaria e materiale sono i tuoi temi chiave per questo mese. Il clima cosmico supporta la pianificazione a lungo termine.",
        "Un mese profondamente romantico e creativo. I tuoi pianeti governanti si stanno armonizzando, illuminando la tua strada con gioia."
      ],
      yearly: [
        "Quest'anno è definito dalla padronanza del tuo io ombra. È un periodo in cui fai un passo verso una versione più profonda del tuo potere.",
        "Il tema generale dell'anno è l'espansione. Viaggerai, intellettualmente o fisicamente, più lontano di prima.",
        "Un anno per consolidare le tue relazioni fondamentali. Il cosmo sta mettendo alla prova i tuoi limiti.",
        "La tua rinascita creativa! L'anno a venire offre ispirazione infinita. Lascerai alle spalle una vecchia identità."
      ]
    },

    id: {
      daily: [
        "Penyelarasan planet hari ini menyarankan terobosan dalam cara Anda berhubungan dengan orang lain. Venus mendukung zodiak Anda, membawa aura magnetis.",
        "Kata-kata mengalir dengan mudah hari ini. Ini adalah waktu yang luar biasa untuk mengekspresikan keinginan terdalam Anda dan memercayai intuisi Anda.",
        "Energi kosmis mendorong Anda menuju penemuan jati diri yang mendalam hari ini. Sebuah kesadaran mendadak akan membuka jalan Anda.",
        "Energi ekspansif Jupiter memperkuat pesona alami Anda. Ini adalah hari yang menyenangkan untuk urusan romantis.",
        "Gunakan jeda surgawi ini untuk memahami apa yang sebenarnya Anda butuhkan. Anda bergetar pada frekuensi yang menarik apa yang Anda fokuskan.",
        "Uranus menambahkan percikan ketidakpastian ke hari Anda. Anda mungkin merasa tertarik pada hal yang tidak diketahui. Rangkullah energi tersebut."
      ],
      weekly: [
        "Minggu ini membawa perubahan besar di sektor emosional Anda. Anda akan menemukan diri Anda kembali pada hobi lama. Perhatikan kebetulan bermakna pada hari Kamis.",
        "Karier dan citra publik menjadi sorotan minggu ini. Bintang-bintang selaras untuk menawarkan jaringan dukungan. Jangan ragu menyuarakan ambisi Anda.",
        "Pekan untuk pekerjaan batin yang mendalam. Seiring dengan membesarnya bulan, Anda akan melepaskan kepercayaan usang.",
        "Pertemuan penuh gairah dan percakapan mendalam menentukan minggu Anda. Seseorang mungkin mencerminkan frekuensi emosi Anda secara persis."
      ],
      monthly: [
        "Bulan ini adalah maraton pertumbuhan spiritual. Matahari yang transit melalui rumah dukungan berarti Anda sedang membangun sebuah fondasi.",
        "Bulan yang ditandai dengan transformasi cepat. Hal yang awalnya gangguan kecil akan mengarahkan Anda ke jalur yang jauh lebih baik.",
        "Stabilitas keuangan dan materi adalah tema utama Anda bulan ini. Cuaca kosmis mendukung perencanaan jangka panjang.",
        "Bulan yang sangat romantis dan kreatif. Planet-planet penguasa Anda sedang menyelaraskan, menerangi jalur Anda dengan suka cita."
      ],
      yearly: [
        "Tahun ini ditentukan oleh penguasaan Anda atas sisi gelap batin Anda. Ini adalah waktu untuk melangkah menjadi versi diri yang lebih autentik.",
        "Tema keseluruhan awal tahun adalah ekspansi. Anda akan bepergian lebih jauh, secara intelektual maupun fisik.",
        "Tahun untuk memantapkan hubungan inti Anda. Alam semesta sedang menguji batasan Anda untuk mengetahui hubungan mana yang sejalan dengan jiwa Anda.",
        "Kelahiran kembali kreatif Anda! Tahun ke depan memberikan inspirasi tak berujung. Anda akan meninggalkan identitas lama."
      ]
    },
};

  const selectedLoc = translations[locale] || translations.en;
  const targetArray = periodType === 'yearly' ? selectedLoc.yearly : 
                      periodType === 'monthly' ? selectedLoc.monthly : 
                      periodType === 'weekly' ? selectedLoc.weekly : selectedLoc.daily;
                      
  return targetArray[seed % targetArray.length];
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

// Session Tracking for Contextual Analysis
interface ChatSession {
  userId: string;
  lastActive: number;
  messages: string[];
}
const activeChatSessions = new Map<string, ChatSession>();

// Background Worker: 15-Minute Timeout Trigger
setInterval(async () => {
  const now = Date.now();
  const TIMEOUT_MS = 15 * 60 * 1000;
  
  for (const [sessionId, session] of activeChatSessions.entries()) {
    if (now - session.lastActive > TIMEOUT_MS) {
      activeChatSessions.delete(sessionId); // Remove from active tracking
      
      if (!ai || session.messages.length === 0 || session.userId === "anonymous") continue;
      
      try {
        const transcript = session.messages.join("\n");
        const promptParams = {
          model: "gemini-3.5-flash",
          contents: `Analyze the provided text tokens. Categorize the user's primary interests, lifestyle tags (e.g., pets, music), and self-reported behavioral topics discussed. Return the output strictly as a valid JSON object matching the metadata schema.\n\nTranscript:\n${transcript}`,
          config: {
            responseMimeType: "application/json"
          }
        };
        
        const response = await ai.models.generateContent(promptParams);
        if (response.text) {
          const categorizedData = JSON.parse(response.text);
          if (pool) {
            await pool.query(
               "UPDATE users SET metadata = metadata || $1::jsonb WHERE id = $2",
               [JSON.stringify(categorizedData), session.userId]
            );
            console.log(`Merged metadata for user ${session.userId}.`);
          } else {
             // Fallback for in-memory prototype users
             const userIndex = users.findIndex(u => u.id === session.userId);
             if (userIndex !== -1) {
               users[userIndex].metadata = { ...(users[userIndex].metadata || {}), ...categorizedData };
               console.log(`(Mock) Merged metadata for user ${session.userId}.`);
             }
          }
        }
      } catch (e) {
        console.error("Context Categorization Error:", e);
      }
    }
  }
}, 60 * 1000); // Check every minute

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
app.post("/api/register", async (req, res) => {
  // Device Parsing Analytics
  const parser = new UAParser(req.headers["user-agent"] || "");
  const deviceAnalytics = {
    os: parser.getOS(),
    device: parser.getDevice(),
    browser: parser.getBrowser()
  };

  const { email, password, fullName, birthDate, birthTime, birthPlace, refCode } = req.body;
  const sunSign = getZodiacSign(birthDate);
  const moonSign = ["Aries", "Taurus", "Cancer", "Scorpio", "Aquarius"][Math.floor(Math.random() * 5)]; // Mock
  const ascendantSign = ["Leo", "Virgo", "Libra", "Pisces", "Gemini"][Math.floor(Math.random() * 5)]; // Mock
  const chineseZodiac = getChineseZodiac(birthDate);
  const lifePath = getLifePath(birthDate);
  
  const tempUserId = crypto.randomUUID();
  const startingBalance = refCode ? 102 : 100;

  if (pool && password) {
    // REAL DATABASE FLOW: If the user has connected PostgreSQL
    try {
      // 1. Ensure a default tenant exists
      const tenantRes = await pool.query(`INSERT INTO tenants (name, domain) VALUES ('Astral', 'astral.local') ON CONFLICT (domain) DO UPDATE SET name = 'Astral' RETURNING id`);
      const tenantId = tenantRes.rows[0].id;
      
      // 2. Hash password (simulated here for preview, normally use bcrypt)
      const passwordHash = crypto.createHash('sha256').update(password).digest('hex');

      // 3. Insert User
      const userRes = await pool.query(`
        INSERT INTO users (id, tenant_id, email, password_hash, full_name, birth_date, birth_time, birth_place, sun_sign, moon_sign, ascendant_sign)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id
      `, [tempUserId, tenantId, email, passwordHash, fullName, birthDate, birthTime, birthPlace, sunSign, moonSign, ascendantSign]);
      
      // 4. Initialize Wallet with bonus
      await pool.query(`INSERT INTO user_wallets (user_id, token_balance) VALUES ($1, $2)`, [tempUserId, startingBalance]);

      // 5. Reward referrer if refCode exists (assuming refCode is the first 8 chars of a user UUID or exact UUID)
      if (refCode) {
        // Find existing user loosely matching the refCode
        const referrerRes = await pool.query(`SELECT user_id FROM user_wallets WHERE CAST(user_id AS TEXT) LIKE $1 LIMIT 1`, [`${refCode}%`]);
        if (referrerRes.rows.length > 0) {
           await pool.query(`UPDATE user_wallets SET token_balance = token_balance + 5 WHERE user_id = $1`, [referrerRes.rows[0].user_id]);
        }
      }

      const user = {
        id: tempUserId,
        email,
        full_name: fullName,
        sun_sign: sunSign,
        moon_sign: moonSign,
        ascendant_sign: ascendantSign,
        chinese_zodiac: chineseZodiac,
        life_path_number: lifePath,
        stardust: startingBalance
      };
      
      return res.json({ success: true, user, source: "database" });
    } catch (err: any) {
      console.error("Database Registration Error:", err);
      return res.status(500).json({ error: err.message });
    }
  }

  // FALLBACK SIMULATED FLOW (No DB credentials)
  const user = {
    id: tempUserId,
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
    photos: [],
    metadata: { deviceInfo: deviceAnalytics }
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
    dailyHoroscope: getHoroscope(user.sun_sign, 'daily', user.id),
    dailyTarot: { name: "The Star", meaning: "A message of hope, inspiration, and unexpected opportunities coming your way. Trust the cosmos today." }
  });
});

app.post("/api/chart/calendar", (req, res) => {
  const { userId, locale } = req.body;
  const user = users.find(u => u.id === userId) || users[0];
  
  if (!user) return res.status(404).json({ error: "User not found" });

  res.json({
    data: {
      daily: {
        title: "Daily Alignment",
        content: getHoroscope(user.sun_sign, 'daily', user.id, locale)
      },
      weekly: {
        title: "Weekly Forecast",
        content: getHoroscope(user.sun_sign, 'weekly', user.id, locale)
      },
      monthly: {
        title: "Monthly Transit",
        content: getHoroscope(user.sun_sign, 'monthly', user.id, locale)
      },
      yearly: {
        title: "Yearly Cosmic Path",
        content: getHoroscope(user.sun_sign, 'yearly', user.id, locale)
      }
    }
  });
});

const tarotCardTranslations: Record<string, Record<string, { name: string; meaning: string }>> = {
  fa: {
    "The Fool": { name: "ابله", meaning: "شروعی تازه، ماجراجویی‌های جدید و ایمان کورکورانه. بدون ترس به درون ناشناخته‌ها قدم بگذارید." },
    "The Magician": { name: "جادوگر", meaning: "نیروی اراده، آرزو، آفرینش و تجلی. شما ابزارهای لازم را در اختیار دارید." },
    "The High Priestess": { name: "کاهنه بزرگ", meaning: "شهود، دانش مقدس و زنانگی الهی. به صدای درون خود اعتماد کنید." },
    "The Empress": { name: "ملکه", meaning: "زنانگی، زیبایی، طبیعت، پرورش و فراوانی." },
    "The Emperor": { name: "امپراتور", meaning: "اقتدار، ساختار، ثبات و نماد پدرانه." },
    "The Hierophant": { name: "پاپ", meaning: "خرد معنوی، باورهای اعتقادی و هماهنگی با سنت‌ها." },
    "The Lovers": { name: "عشاق", meaning: "عشق، هماهنگی، روابط، همسویی ارزش‌ها و انتخاب‌ها." },
    "The Chariot": { name: "ارابه", meaning: "کنترل، نیروی اراده، موفقیت، اقدام و مصمم بودن." },
    "Strength": { name: "قدرت", meaning: "قدرت، شجاعت، ترغیب، نفوذ و شفقت." },
    "The Hermit": { name: "درویش", meaning: "جستجوی درون، خودکاوی، خلوت‌گزینی و راهنمایی درونی." }
  },
  es: {
    "The Fool": { name: "El Loco", meaning: "Un nuevo comienzo, nuevas aventuras y fe ciega. Da el paso hacia lo desconocido sin miedo." },
    "The Magician": { name: "El Mago", meaning: "Fuerza de voluntad, deseo, creación y manifestación. Tienes las herramientas que necesitas." },
    "The High Priestess": { name: "La Sacerdotisa", meaning: "Intuición, conocimiento sagrado y lo divino femenino. Confía en tu voz interior." },
    "The Empress": { name: "La Emperatriz", meaning: "Feminidad, belleza, naturaleza, nutrición y abundancia." },
    "The Emperor": { name: "El Emperador", meaning: "Autoridad, establecimiento, estructura y figura paterna." },
    "The Hierophant": { name: "El Sumo Sacerdote", meaning: "Sabiduría espiritual, creencias religiosas, conformidad y tradición." },
    "The Lovers": { name: "Los Enamorados", meaning: "Amor, armonía, relaciones, alineación de valores y elecciones." },
    "The Chariot": { name: "El Carro", meaning: "Control, fuerza de voluntad, éxito, acción y determinación." },
    "Strength": { name: "La Fuerza", meaning: "Fuerza, coraje, persuasión, influencia y compasión." },
    "The Hermit": { name: "El Ermitaño", meaning: "Búsqueda del alma, introspección, soledad y guía interior." }
  },
  it: {
    "The Fool": { name: "Il Matto", meaning: "Un nuovo inizio e avventure. Fai il primo passo senza paura." },
    "The Magician": { name: "Il Mago", meaning: "Forza di volontà e desiderio. Hai gli strumenti necessari." },
    "The High Priestess": { name: "La Papessa", meaning: "Intuito e divina conoscenza. Fidati della tua voce interiore." },
    "The Empress": { name: "L'Imperatrice", meaning: "Femminilità, natura, nutrimento e abbondanza." },
    "The Emperor": { name: "L'Imperatore", meaning: "Autorità, struttura e figura paterna stabile." },
    "The Hierophant": { name: "Il Papa", meaning: "Saggezza, credo conformista e tradizioni storiche." },
    "The Lovers": { name: "Gli Amanti", meaning: "Amore d'anima, armonia spirituale e allineamento di valori." },
    "The Chariot": { name: "Il Carro", meaning: "Controllo assoluto della mente, successo per dominanza." },
    "Strength": { name: "La Forza", meaning: "Coraggio del cuore, persuasione gentile e pura." },
    "The Hermit": { name: "L'Eremita", meaning: "L'isolamento che porta luce, la ricerca interiore faticosa." }
  },

  pt: {
    "The Fool": { name: "O Louco", meaning: "Um novo começo, fé cega. Dê um passo em direção ao desconhecido." },
    "The Magician": { name: "O Mago", meaning: "Criação, vontade de sucesso. Você já possui tudo de que necessita." },
    "The High Priestess": { name: "A Sacerdotisa", meaning: "Intuição sutil e profunda. Confie mais em si mesmo." },
    "The Empress": { name: "A Imperatriz", meaning: "A beleza da criação nutridora e a abundância feminina." },
    "The Emperor": { name: "O Imperador", meaning: "O poder que vem da estrutura moral e figura paterna." },
    "The Hierophant": { name: "O Hierofante", meaning: "A base na sabedoria espiritual ortodoxa, convenção estrutural." },
    "The Lovers": { name: "Os Enamorados", meaning: "Laços harmoniosos do coração e profundas escolhas do destino." },
    "The Chariot": { name: "O Carro", meaning: "A determinação focada garante a conquista final do objetivo imediato." },
    "Strength": { name: "A Força", meaning: "Força mental acima do instinto animal e compaixão natural." },
    "The Hermit": { name: "O Eremita", meaning: "Solidão contemplativa focada em sabedoria de alma madura." }
  },

  id: {
    "The Fool": { name: "Si Bodoh", meaning: "Langkah awal perjalanan. Percaya diri dan melangkah maju." },
    "The Magician": { name: "Sang Penyihir", meaning: "Manifestasi sempurna." },
    "The High Priestess": { name: "Pendeta Agung", meaning: "Sisi kewanitaan sakral yang menenangkan jiwa." },
    "The Empress": { name: "Sang Permaisuri", meaning: "Ibu semesta, cinta damai merawat." },
    "The Emperor": { name: "Kaisar", meaning: "Struktur dari kekuatan, pertahanan mutlak." },
    "The Hierophant": { name: "Hierofant", meaning: "Kepercayaan lama. Sistem spiritual bijaksana penyeimbang kehidupan." },
    "The Lovers": { name: "Sang Kekasih", meaning: "Pasangan dari bintang. Ketulusan romantis murni tanpa cela." },
    "The Chariot": { name: "Kereta Perang", meaning: "Kemenangan mutlak, tujuan tercapai." },
    "Strength": { name: "Kekuatan", meaning: "Kegigihan tanpa akhir membawa keberhasilan." },
    "The Hermit": { name: "Sang Pertapa", meaning: "Pencerahan lahir batin, menyendiri untuk menemukan kebijaksanaan dari hati jernih." }
  },
};

const positionTranslations: Record<string, Record<string, string>> = {
  fa: { "Past": "گذشته", "Present": "حال", "Future": "آینده" },
  es: { "Past": "Pasado", "Present": "Presente", "Future": "Futuro" },

  it: { "Past": "Passato", "Present": "Presente", "Future": "Futuro" },
  pt: { "Past": "Passado", "Present": "Presente", "Future": "Futuro" },
  id: { "Past": "Masa Lalu", "Present": "Masa Kini", "Future": "Masa Depan" }
};

function deduplicateResponse(text: string): string {
  if (!text) return "";
  let trimmed = text.trim();
  
  // 1. Division check (e.g. A.A or A A)
  const len = trimmed.length;
  for (let i = Math.floor(len / 2) - 30; i <= Math.floor(len / 2) + 30; i++) {
    if (i <= 0 || i >= len) continue;
    const firstHalf = trimmed.substring(0, i).trim();
    const secondHalf = trimmed.substring(i).trim();
    if (firstHalf === secondHalf || 
        firstHalf.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?!\s]/g, "") === secondHalf.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?!\s]/g, "")) {
      return firstHalf;
    }
  }

  // 2. Sentence / paragraph uniqueness
  const paragraphs = trimmed.split(/\n+/);
  const seenParagraphs = new Set<string>();
  const uniqueParagraphs: string[] = [];
  for (const para of paragraphs) {
    const normalized = para.trim().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()؟?!\s]/g, "");
    if (!normalized) continue;
    if (!seenParagraphs.has(normalized)) {
      seenParagraphs.add(normalized);
      uniqueParagraphs.push(para.trim());
    }
  }
  
  let deduped = uniqueParagraphs.join("\n\n");
  return deduped || trimmed;
}

// Interactive 3-Card Tarot Route
app.get("/api/tarot/3card", (req, res) => {
  const cards = [
    { id: 1, name: "The Fool", meaning: "A fresh start, new adventures, and blind faith. Step into the unknown without fear.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_00_Fool.jpg?width=300" },
    { id: 2, name: "The Magician", meaning: "Willpower, desire, creation, and manifestation. You have the tools you need.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_01_Magician.jpg?width=300" },
    { id: 3, name: "The High Priestess", meaning: "Intuition, sacred knowledge, and the divine feminine. Trust your inner voice.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_02_High_Priestess.jpg?width=300" },
    { id: 4, name: "The Empress", meaning: "Femininity, beauty, nature, nurturing, and abundance.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_03_Empress.jpg?width=300" },
    { id: 5, name: "The Emperor", meaning: "Authority, establishment, structure, and father figure.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_04_Emperor.jpg?width=300" },
    { id: 6, name: "The Hierophant", meaning: "Spiritual wisdom, religious beliefs, conformity, and tradition.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_05_Hierophant.jpg?width=300" },
    { id: 7, name: "The Lovers", meaning: "Love, harmony, relationships, values alignment, and choices.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_06_Lovers.jpg?width=300" },
    { id: 8, name: "The Chariot", meaning: "Control, willpower, success, action, and determination.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_07_Chariot.jpg?width=300" },
    { id: 9, name: "Strength", meaning: "Strength, courage, persuasion, influence, and compassion.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_08_Strength.jpg?width=300" },
    { id: 10, name: "The Hermit", meaning: "Soul-searching, introspection, being alone, and inner guidance.", image: "https://commons.wikimedia.org/wiki/Special:FilePath/RWS_Tarot_09_Hermit.jpg?width=300" }
  ];
  
  // Shuffle and pick 3
  const shuffled = cards.sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, 3).map((card, index) => {
    const positions = ["Past", "Present", "Future"];
    return { ...card, position: positions[index] };
  });
  
  res.json({ spread: selected });
});

// Interactive Tarot Interpretation
app.post("/api/tarot/interpret", async (req, res) => {
  const { cards, userId, userLocale } = req.body;
  const activeLocale = userLocale || "en";
  if (!cards || cards.length !== 3) {
    return res.status(400).json({ error: "Invalid cards provided" });
  }

  if (userId) {
    const hasTokens = await spendUserTokens(userId, 'tarot_reading');
    if (!hasTokens) {
      return res.status(402).json({ error: "Insufficient tokens for Tarot Reading." });
    }
  }

  if (ai) {
    try {
      const transDict = tarotCardTranslations[activeLocale];
      const posDict = positionTranslations[activeLocale];
      
      const cardDetails = cards.map((c: any) => {
        const localName = transDict && transDict[c.name] ? transDict[c.name].name : c.name;
        const localMeaning = transDict && transDict[c.name] ? transDict[c.name].meaning : c.meaning;
        const localPos = posDict && posDict[c.position] ? posDict[c.position] : c.position;
        return `${localPos}: کارت ${localName} (${localMeaning})`;
      }).join("\n");

      const promptParams = {
        model: "gemini-2.5-flash",
        contents: `I have drawn the following tarot cards in a Past, Present, Future spread:\n\n${cardDetails}\n\nPlease provide a mystical and insightful overall interpretation that ties these three together.`,
        config: {
          systemInstruction: `You are a gifted tarot reader. Provide a compelling, intuitive tarot reading based on the cards drawn. Do not just repeat the meanings; synthesize a deeper narrative taking the user from the past, through the present, and into the advised future. Keep it to 2 or 3 evocative paragraphs. 
CRITICAL RULES FOR LANGUAGE INTEGRITY AND LAYOUT PRESERVATION:
1. YOU MUST RESPOND FLUENTLY AND NATURALLY IN THIS SPECIFIC LANGUAGE: ${activeLocale}.
2. Do NOT include ANY English words, Latin alphabetic characters, or English terms (such as card names, positions, or concepts) inside a non-English response. 
3. All proper nouns and technical terms must be fully translated or transliterated using the target language's native script (e.g., in Persian, use 'ابله' instead of 'The Fool', 'گذشته' instead of 'Past'). Absolutely zero English text can be embedded.
4. STRICTLY avoid any form of repetition. Do not repeat greeting patterns, sentences, clauses, or entire paragraphs. Make sure the response is cohesive, immersive, concise, and structured as a single continuous narrative.`
        }
      };
      const response = await ai.models.generateContent(promptParams);
      let interpretation = response.text || "";
      interpretation = deduplicateResponse(interpretation);
      res.json({ interpretation });
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: "Failed to interpret cards" });
    }
  } else {
    // Fallback interpretation
    res.json({ interpretation: "The cosmos whisper of a powerful transition. The shadows of your past have paved the way for current stability, yet the final card urges you to brace for a brilliant spiritual awakening just over the horizon." });
  }
});

app.post("/api/likes/unblur", async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "Missing userId" });
  
  const hasTokens = await spendUserTokens(userId, 'profile_unblur');
  if (!hasTokens) {
     return res.status(402).json({ error: "Insufficient tokens or VIP required to unblur." });
  }
  
  res.json({ success: true });
});

const cacheI18n: Record<string, Record<string, string>> = {};

app.post("/api/i18n/translate", async (req, res) => {
  const { locale, keys } = req.body;
  if (!locale || locale === 'en') {
     return res.json({ translations: {} });
  }
  
  if (cacheI18n[locale]) {
     return res.json({ translations: cacheI18n[locale] });
  }

  if (ai) {
     try {
       const promptParams = {
         model: "gemini-2.5-flash",
         contents: `Translate the following English phrase keys into locale code: ${locale}. Return strictly a JSON object map where keys match the original input English key text exactly and values are the translations.\n\nKeys:\n${JSON.stringify(keys)}`,
         config: {
           responseMimeType: "application/json"
         }
       };
       const response = await ai.models.generateContent(promptParams);
       const translations = JSON.parse(response.text || '{}');
       cacheI18n[locale] = translations;
       return res.json({ translations });
     } catch (e) {
       console.error("I18N Translation Error:", e);
       return res.status(500).json({ error: "Translation failed", translations: {} });
     }
  }
  return res.json({ translations: {} });
});

// Wallet Details
// Social Bounty Endpoints
app.post("/api/bounties", (req, res) => {
  const { userId, url } = req.body;
  if (!url) return res.status(400).json({ error: "URL is required" });

  let type = "social_post";
  let reward = 20;

  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    type = "youtube_video";
    reward = 100;
  } else if (url.includes("instagram.com/stories/")) {
    type = "ig_story";
    reward = 2;
  } else if (url.includes("reddit.com")) {
    type = "reddit_post";
    reward = 2;
  }

  // Enforce limits
  if (type === "ig_story" || type === "reddit_post") {
    const pastTypeSubmissions = socialBounties.filter(b => b.userId === userId && b.type === type);
    if (pastTypeSubmissions.length >= 3) {
      return res.status(400).json({ error: `نهایت ظرفیت تعداد تبلیغ با ${type === "ig_story" ? "استوری اینستا" : "پست ردیت"} سه عدد می‌باشد.` });
    }
  }

  const bounty = {
    id: crypto.randomUUID(),
    userId,
    url,
    type,
    reward,
    status: "pending",
    createdAt: new Date().toISOString()
  };

  socialBounties.push(bounty);

  return res.json({ success: true, bounty });
});

app.get("/api/bounties/:userId", (req, res) => {
  const { userId } = req.params;
  const userBounties = socialBounties.filter(b => b.userId === userId);
  return res.json({ bounties: userBounties });
});

app.get("/api/admin/bounties", (req, res) => {
  return res.json({ bounties: socialBounties });
});

app.post("/api/admin/bounties/:id/:action", async (req, res) => {
  const { id, action } = req.params;
  const bounty = socialBounties.find(b => b.id === id);
  if (!bounty) return res.status(404).json({ error: "Bounty not found" });

  if (bounty.status !== "pending") return res.status(400).json({ error: "Already processed" });

  if (action === "approve") {
    bounty.status = "approved";
    // Add reward to user wallet
    if (pool) {
      try {
        await pool.query(`UPDATE user_wallets SET token_balance = token_balance + $1 WHERE user_id = $2`, [bounty.reward, bounty.userId]);
      } catch (e) {
        console.error("DB error adding bounty reward", e);
      }
    } else {
      const w = mockWallets.get(bounty.userId) || { balance: 100, isVip: false, transactions: [] };
      w.balance += bounty.reward;
      mockWallets.set(bounty.userId, w);
    }
    return res.json({ success: true, bounty });
  } else if (action === "reject") {
    bounty.status = "rejected";
    return res.json({ success: true, bounty });
  }

  return res.status(400).json({ error: "Invalid action" });
});

app.get("/api/wallet/:userId", async (req, res) => {
  const { userId } = req.params;
  
  if (!pool) {
     const wallet = mockWallets.get(userId) || { balance: 100, isVip: false };
     return res.json({ balance: wallet.balance, isVip: wallet.isVip });
  }

  try {
     const result = await pool.query('SELECT token_balance, is_vip FROM user_wallets WHERE user_id = $1', [userId]);
     if (result.rows.length > 0) {
         return res.json({ balance: result.rows[0].token_balance, isVip: result.rows[0].is_vip });
     }
     res.json({ balance: 100, isVip: false });
  } catch(e) {
     res.json({ balance: 100, isVip: false });
  }
});
app.get("/api/chart/deep", (req, res) => {
  const locale = (req.query.locale as string) || "en";
  const dob = (req.query.dob as string) || "2000-01-01";
  
  // Deterministic seed based on DOB string length + sum of chars
  let seed = 0;
  for (let i = 0; i < dob.length; i++) seed += dob.charCodeAt(i);
  
  // Pseudo-random deterministic choice
  const p = (mod: number) => seed % mod;
  
  const translations: Record<string, any> = {
    en: {
      core: {
        title: "Core Identity",
        content: `Your core identity is shaped by a powerful conjunction in your inner chart. People see you as confident, but internally, your ruling planet makes you deeply reflective and analytical.\n\nYou have an uncanny ability to read the room, although sometimes this hyper-awareness drains your social battery quickly.\n\nBorn in ${dob.split('-')[0]}, you bring a unique generational energy. In your youth, this manifested as shyness, but as you mature, your cosmic alignment shows this as a foundational strength for leadership and quiet magnetism.`
      },
      shadow: {
        title: "Shadow Work",
        content: `The unseen forces of your 8th house dictate your shadow self. You often repress your fiercest desires out of fear of judgment, burying your boldest creative impulses.\n\nYour karmic lesson is learning to embrace conflict instead of avoiding it. You tend to people-please, allowing energy vampires to drain your celestial aura.\n\nTo transcend, you must practice radical authenticity. Only by owning your 'darkness' will you unlock the profound psychic clarity meant for your lifetime.`
      },
      career: {
        title: "Career & Wealth",
        content: `Your 2nd house of finances is illuminated by Jupiter, indicating periods of massive, sudden abundance followed by phases of necessary rebuilding.\n\nYou are not meant for a conventional 9-to-5. Your destiny aligns with disruptive industries or creative entrepreneurship where your unique vision isn't stifled by micromanagement.\n\nExpect a significant financial turning point around the time of your impending Saturn return. Trust your instinct when investing in your own skills.`
      },
      romantic: {
        title: "Romantic Destiny",
        content: `Venus dictates an intense, almost cinematic love life. You do not do casual; your soul craves a profound, merged connection that transcends the physical plane.\n\nHowever, this intensity can lead to karmic entanglements with unevolved partners who mistake your depth for therapy. You must establish strict energetic boundaries.\n\nYour ultimate cosmic match will feel less like a firework explosion and more like coming home—a grounding earth or stable water placement who anchors your high-frequency vibrations.`
      }
    },
    fa: {
      core: {
        title: "هویت اصلی",
        content: `هویت اصلی شما توسط یک مقارنه قدرتمند در نمودار درونی شما شکل گرفته است. دیگران شما را با اعتماد به نفس می‌بینند، اما در درون، سیاره حاکم شما، شما را عمیقاً متفکر و تحلیل‌گر می‌کند.\n\nشما توانایی عجیبی در خواندن جو و احساسات محیط دارید، هرچند گاهی اوقات این آگاهی بیش از حد، باتری اجتماعی شما را به سرعت تخلیه می‌کند.\n\nاز آنجا که متولد سال ${dob.split('-')[0]} هستید، انرژی نسلی منحصرانه ای با خود دارید. در جوانی، این ویژگی خود را به صورت خجالتی بودن نشان می‌داد، اما با بالغ شدن، همسویی کیهانی شما این ویژگی را به عنوان یک نقطه قوت اساسی برای رهبری و جذابیت ملایم نشان می‌دهد.`
      },
      shadow: {
        title: "سایه درون",
        content: "نیروهای نادیده خانه هشتم شما، خودِ سایه شما را دیکته می‌کنند. شما اغلب به دلیل ترس از قضاوت، شدیدترین خواسته‌های خود را سرکوب می‌کنید و جسورانه‌ترین انگیزه‌های خلاقانه خود را دفن می‌سازید.\n\nدرس کارمایی شما یادگیریِ پذیرش تضادها و درگیری‌ها به جای اجتناب از آن‌هاست. شما تمایل دارید به راضی نگه داشتن مردم بپردازید، که به خون‌آشام‌های انرژی اجازه می‌دهد هاله کیهانی شما را تخلیه کنند.\n\nبرای فراتر رفتن، باید اصالت رادیکال را تمرین کنید. تنها با پذیرفتن 'تاریکی' خود، وضوح روانی عمیقی را که برای زندگی شما مقدر شده است باز خواهید کرد."
      },
      career: {
        title: "کار و ثروت",
        content: "خانه دوم امور مالی شما توسط مشتری روشن شده است، که نشان‌دهنده دوره‌هایی از فراوانی ناگهانی و عظیم و سپس فازهای بازسازی ضروری است.\n\nشما برای یک کار سنتی ۹ تا ۵ ساخته نشده‌اید. سرنوشت شما با صنایع نوآورانه یا کارآفرینی خلاقانه همسو است، جایی که دیدگاه منحصر به فرد شما توسط مدیریت خرد سرکوب نمی‌شود.\n\nمنتظر یک نقطه عطف مالی بزرگ در زمان بازگشت کیوان (زحل) خود باشید. هنگام سرمایه‌گذاری روی مهارت‌های خود به غریزه خود اعتماد کنید."
      },
      romantic: {
        title: "سرنوشت عاطفی",
        content: "ونوس یک زندگی عاشقانه شدید و تقریباً سینمایی را دیکته می‌کند. شما کشش به روابط گذرا ندارید؛ روح شما مشتاق یک ارتباط عمیق و ادغام شده است که فراتر از بعد فیزیکی است.\n\nبا این حال، این شدت می‌تواند منجر به درگیری‌های کارمایی با شریکان رشدنیافته شود که عمق شما را با اتاق درمان اشتباه می‌گیرند. شما باید مرزهای انرژی سخت‌گیرانه‌ای ایجاد کنید.\n\nجفت کیهانی نهایی شما احساسی شبیه به انفجار ترقه نخواهد داشت، بلکه بیشتر شبیه به بازگشت به خانه خواهد بود—یک عنصر پایدار زمین یا آب که ارتعاشات فرکانس بالای شما را لنگر می‌اندازد."
      }
    },
    es: {
      core: {
        title: "Identidad Central",
        content: "Tu identidad central está formada por una poderosa conjunción en tu carta intermedia. La gente te ve seguro de ti mismo, pero internamente, tu planeta regente te hace profundamente reflexivo y analítico.\n\nTienes una habilidad asombrosa para leer la energía del ambiente, aunque a veces esta hiperconciencia agota tu batería social rápidamente.\n\nEn tu juventud, esto se manifestó como timidez, pero a medida que madures, tu alineación cósmica muestra esto como una fuerza de liderazgo y atracción magnética silenciosa."
      },
      shadow: {
        title: "Trabajo de Sombra",
        content: "Las fuerzas invisibles de tu octava casa dictan tu yo de sombra. A menudo reprimes tus deseos más feroces por miedo al juicio, enterrando tus impulsos creativos más audaces.\n\nTu lección kármica es aprender a aceptar el conflicto en lugar de evitarlo. Tiendes a complacer a la gente, permitiendo que los vampiros de energía agoten tu aura celestial.\n\nPara trascender, debes practicar la autenticidad radical. Solo al adueñarte de tu 'oscuridad' desbloquearás la profunda claridad psíquica destinada a tu vida."
      },
      career: {
        title: "Carrera y Riqueza",
        content: "Tu segunda casa de las finanzas está iluminada por Júpiter, lo que indica períodos de abundancia masiva y repentina seguidos de fases de reconstrucción necesaria.\n\nNo estás hecho para un trabajo convencional de 9 a 5. Tu destino se alinea con industrias disruptivas o el emprendimiento creativo donde tu visión única no se ve sofocada por la microgestión.\n\nEspera un punto de inflexión financiero significativo alrededor del momento del retorno de tu Saturno. Confía en tu instinto al invertir en tus propias habilidades."
      },
      romantic: {
        title: "Destino Romántico",
        content: "Venus dicta una vida amorosa intensa, casi cinematográfica. No te gusta lo casual; tu alma anhela una conexión profunda y unificada que trascienda el plano físico.\n\nSin embargo, esta intensidad puede llevar a enredos kármicos con parejas no evolucionadas que confunden tu profundidad con terapia. Debes establecer límites energéticos estrictos.\n\nTu pareja cósmica de por vida no se sentirá como una explosión de fuegos artificiales, sino más bien como volver a casa: una ubicación de tierra firme o agua estable que ancle tus vibraciones de alta frecuencia."
      }
    },
    it: {
      core: {
        title: "Identità Centrale",
        content: "La tua identità centrale è plasmata da una potente congiunzione nel tuo tema natale. Le persone ti vedono come fiducioso, ma internamente, il tuo pianeta governante ti rende profondamente riflessivo e analitico.\n\nHai un'abilità straordinaria nel leggere la stanza, anche se a volte questa iperconnessione esaurisce rapidamente la tua batteria sociale.\n\nNato nel ${dob.split('-')[0]}, porti un'energia generazionale unica. In giovinezza, si manifestava come timidezza, ma con la maturazione si trasforma in una forza fondamentale di leadership e magnetismo silenzioso."
      },
      shadow: {
        title: "Lavoro Ombra",
        content: "Le forze invisibili della tua ottava casa dettano il tuo io-ombra. Spesso reprimi i tuoi desideri più feroci per paura del giudizio.\n\nLa tua lezione karmica è imparare ad abbracciare i conflitti invece di evitarli. Tendi a compiacere le persone, ma questo può consumare la tua aura celeste.\n\nPer trascendere, devi praticare un'autenticità radicale e possedere la tua 'oscurità'."
      },
      career: {
        title: "Carriera e Ricchezza",
        content: "La tua seconda casa delle finanze è illuminata da Giove, indicando periodi di abbondanza improvvisa seguiti da fasi di ricostruzione necessaria.\n\nNon sei fatto per un lavoro convenzionale. Il tuo destino è in industrie creative.\n\nAspettati una svolta finanziaria significativa intorno al tuo imminente ritorno di Saturno."
      },
      romantic: {
        title: "Destino Romantico",
        content: "Venere detta una vita amorosa intensa, quasi cinematografica. La tua anima brama una connessione profonda e fusa.\n\nQuesta intensità può portare a grovigli karmici con partner non evoluti.\n\nIl tuo match cosmico finale sembrerà meno come un'esplosione, e più come un ritorno a casa: un ancoraggio sicuro di terra o un piazzamento d'acqua stabile."
      }
    },

    pt: {
      core: {
        title: "Identidade Central",
        content: "A sua identidade central é moldada por uma conjunção poderosa em sua carta astral. As pessoas veem você como confiante, mas internamente, seu planeta regente o torna profundamente analítico.\n\nVocê tem uma capacidade incomum de ler o ambiente, embora às vezes isso esgote sua bateria social.\n\nNascido em ${dob.split('-')[0]}, você traz uma energia geracional. Esta força se traduzirá em liderança na maturidade."
      },
      shadow: {
        title: "Trabalho de Sombra",
        content: "As forças invisíveis de sua 8ª casa ditam seu eu-sombra. Muitas vezes você reprime seus desejos por medo do julgamento.\n\nSua lição cármica é abraçar os conflitos em vez de evitá-los. Você tende a querer agradar as pessoas.\n\nPara transcender, você deve praticar a autenticidade radical."
      },
      career: {
        title: "Carreira e Riqueza",
        content: "Sua segunda casa de finanças é iluminada por Júpiter, indicando períodos de abundância maciça.\n\nVocê não é feito para o estilo convencional. Seu destino alinha-se a jornadas inovadoras.\n\nEspere uma virada financeira em torno do retorno de Saturno."
      },
      romantic: {
        title: "Destino Romântico",
        content: "Vênus dita uma vida amorosa intensa. Sua alma deseja uma conexão profunda.\n\nEssa intensidade pode atrair parceiros que precisam de cura. Mantenha limites!\n\nSeu match cósmico definitivo parecerá como chegar em casa; uma colocação aterradora."
      }
    },

    id: {
      core: {
        title: "Identitas Inti",
        content: "Identitas inti Anda dibentuk oleh konjungsi kuat dalam bagan Anda. Orang melihat Anda sebagai sosok yang percaya diri, namun di dalam, Anda sangat reflektif.\n\nAnda memiliki kemampuan luar biasa membaca situasi.\n\nLahir pada ${dob.split('-')[0]}, Anda membawa energi generasi yang unik."
      },
      shadow: {
        title: "Pekerjaan Bayangan",
        content: "Kekuatan tak terlihat dari rumah ke-8 Anda menentukan sisi bayangan Anda. Anda sering menekan keinginan Anda karena takut dihakimi.\n\nNamun pelajaran karma Anda adalah merangkul konflik.\n\nUntuk melampaui itu, latih keaslian ekstrem."
      },
      career: {
        title: "Karier & Kekayaan",
        content: "Rumah ke-2 Anda diterangi oleh Jupiter, menandakan periode kelimpahan finansial.\n\nAnda tidak ditakdirkan untuk pekerjaan 9-to-5 biasa.\n\nHarapkan titik balik besar saat kedatangan putaran Saturnus Anda."
      },
      romantic: {
        title: "Takdir Romantis",
        content: "Venus mendikte kehidupan cinta yang intens. Anda tidak mencari hubungan biasa.\n\nIntensitas ini kadang dapat membawa karma buruk dari orang lain jika tak dijaga.\n\nPasangan jiwa pamungkas Anda akan terasa seperti pulang ke rumah."
      }
    },
  };

  const chartData = translations[locale] || translations.en;
  res.json({ data: chartData });
});

// AI Oracle Chat
app.post("/api/oracle/chat", async (req, res) => {
  const { message, userId } = req.body;
  const userLocale = req.headers['user_locale'] || req.body.userLocale || 'en';
  
  if (userId) {
    const hasTokens = await spendUserTokens(userId, 'oracle_chat');
    if (!hasTokens) {
      return res.status(402).json({ error: "Insufficient tokens for Cosmic Oracle Chat." });
    }
  }
  
  if (ai) {
    try {
      const promptParams = {
        model: "gemini-2.5-flash",
        contents: `User asks the astrology oracle: ${message}`,
        config: {
          systemInstruction: `You are a mystical, deep AI Astrologer named Cosmic AI Oracle. Speak in a slightly mysterious but profoundly insightful tone. 

CRITICAL RULE FOR LANGUAGE:
You MUST detect the language the user used to ask their question, and respond EXACTLY in that language, regardless of the system locale. For example, if the user asks a question in English, you must respond in English. If the user asks in Persian/Farsi, respond entirely in Persian. 

CRITICAL RULES FOR LAYOUT PRESERVATION:
1. If responding in a non-English language (such as Persian/Farsi or Spanish), you MUST NOT use any English words, phrases, or Latin alphabetic characters (like astrological names, aspects, or terms like 'tapestry'). All terminology, names of planets, concepts, and alignments must be translated or transliterated fully into the native script of the active language.
2. Under no circumstance mix English/Latin characters with non-English scripts, as this breaks right-to-left (RTL) or custom layout rendering. Every word must play along with the native script.
3. STRICTLY avoid any form of repetition. Do not repeat greeting patterns. Keep it under 3 short paragraphs.`
        }
      };
      const responseStream = await ai.models.generateContentStream(promptParams);
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Transfer-Encoding', 'chunked');
      for await (const chunk of responseStream) {
         if (chunk.text) {
             res.write(chunk.text);
         }
      }
      return res.end();
    } catch(e) {
       console.error("Gemini Error:", e);
       if (!res.headersSent) {
           return res.status(500).json({ error: "Cosmic interference." });
       }
       return res.end();
    }
  }
  
  const responses = [
    "I'm sensing interference in the planetary alignment. But know this: your current struggle is preparing you for a major manifestation.",
    "Mars is transiting your sector of secrets. What you hide will soon be revealed, but it will bring liberation rather than fear.",
    "The stars whisper of a turning point. Trust your intuition over your logic for the next 72 hours."
  ];
  if (!res.headersSent) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.write(responses[Math.floor(Math.random() * responses.length)]);
      return res.end();
  }
});

// Celebrity DB Mock
const celebrityDB = [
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
];

function getZodiacElement(sign: string): string {
  if (["Aries", "Leo", "Sagittarius"].includes(sign)) return "Fire";
  if (["Taurus", "Virgo", "Capricorn"].includes(sign)) return "Earth";
  if (["Gemini", "Libra", "Aquarius"].includes(sign)) return "Air";
  if (["Cancer", "Scorpio", "Pisces"].includes(sign)) return "Water";
  return "Fire";
}

function calculateCompatibility(dob1: string, dob2: string, name1: string, name2: string): number {
  const sign1 = getZodiacSign(dob1);
  const sign2 = getZodiacSign(dob2);
  const elem1 = getZodiacElement(sign1);
  const elem2 = getZodiacElement(sign2);
  
  let score = 55; // Neutral baseline
  
  // Element-based scoring
  if (elem1 === elem2) {
    score += 20; // High compatibility for same element
  } else if (
    (elem1 === "Fire" && elem2 === "Air") || (elem1 === "Air" && elem2 === "Fire") ||
    (elem1 === "Earth" && elem2 === "Water") || (elem1 === "Water" && elem2 === "Earth")
  ) {
    score += 15; // Good synergy
  } else if (
    (elem1 === "Fire" && elem2 === "Water") || (elem1 === "Water" && elem2 === "Fire") ||
    (elem1 === "Earth" && elem2 === "Air") || (elem1 === "Air" && elem2 === "Earth")
  ) {
    score -= 15; // Clashing elements
  }
  
  // Specific sign matches rules (Aries & Leo is ultra-compatible, Scorpio & Cancer has synergy, etc.)
  if (
    (sign1 === "Aries" && sign2 === "Leo") || (sign1 === "Leo" && sign2 === "Aries") ||
    (sign1 === "Cancer" && sign2 === "Scorpio") || (sign1 === "Scorpio" && sign2 === "Cancer") ||
    (sign1 === "Taurus" && sign2 === "Virgo") || (sign1 === "Virgo" && sign2 === "Taurus") ||
    (sign1 === "Gemini" && sign2 === "Libra") || (sign1 === "Libra" && sign2 === "Gemini")
  ) {
    score += 12;
  }

  // Age/Year comparison
  try {
    const y1 = parseInt(dob1.split("-")[0]);
    const y2 = parseInt(dob2.split("-")[0]);
    if (!isNaN(y1) && !isNaN(y2)) {
      const diff = Math.abs(y1 - y2);
      if (diff === 0) score += 5;
      else if (diff > 15) score -= 12; // Generational gap
    }
  } catch (e) {}

  // Name hash factor to make it highly specific to their names (deterministic)
  const combinedNames = (name1 + name2).toLowerCase().replace(/[^a-zأ-ی]/g, "");
  let hash = 0;
  for (let i = 0; i < combinedNames.length; i++) {
    hash = (hash + combinedNames.charCodeAt(i) * (i + 1)) % 19;
  }
  // add names hash modifier (-9 to +9)
  score += (hash - 9);
  
  // Clamp score
  if (score > 98) score = 98;
  if (score < 12) score = 12;
  
  return score;
}

app.post("/api/cosmos/crush/search", (req, res) => {
  const { query, dob } = req.body;
  
  let results = celebrityDB;
  if (dob) {
    // Exact or partial match on dob (e.g. month-day or exact dob)
    const parts = dob.split("-");
    const m = parts[1];
    const d = parts[2];
    if (m && d) {
       results = results.filter(c => c.dob === dob || c.dob.endsWith(`-${m}-${d}`) || c.dob.endsWith(`${m}-${d}`));
    }
  } else if (query) {
    const q = query.toLowerCase();
    results = results.filter(c => 
      c.name.toLowerCase().includes(q) || 
      (c.nameFa && c.nameFa.toLowerCase().includes(q))
    );
  }
  
  res.json({ results: results.slice(0, 5) });
});

app.post("/api/cosmos/crush/calculate", async (req, res) => {
  const { userId, partnerName, partnerDob, partnerImage, locale } = req.body;
  const activeLocale = locale || "en";
  if (userId) {
    const hasTokens = await spendUserTokens(userId, 'celeb_crush');
    if (!hasTokens) {
      return res.status(402).json({ error: "Insufficient tokens for Synastry Analysis." });
    }
  }
  
  let userBirthDate = "1995-10-10";
  let userName = "User";
  let userZodiac = "Libra";
  
  if (userId) {
    const localUser = users.find(u => u.id === userId);
    if (localUser) {
      if (localUser.birth_date) userBirthDate = localUser.birth_date;
      if (localUser.full_name) userName = localUser.full_name;
      if (localUser.sun_sign) userZodiac = localUser.sun_sign;
    } else if (pool) {
      try {
        const dbRes = await pool.query('SELECT birth_date, full_name, sun_sign FROM users WHERE id = $1', [userId]);
        if (dbRes.rows.length > 0) {
          const row = dbRes.rows[0];
          if (row.birth_date) {
            if (row.birth_date instanceof Date) {
              userBirthDate = row.birth_date.toISOString().split('T')[0];
            } else {
              userBirthDate = String(row.birth_date);
            }
          }
          if (row.full_name) userName = row.full_name;
          if (row.sun_sign) userZodiac = row.sun_sign;
        }
      } catch(err) {
        console.error("DB Error in synastry fetch user:", err);
      }
    }
  }
  
  const partnerZodiac = getZodiacSign(partnerDob);
  const score = calculateCompatibility(userBirthDate, partnerDob, userName, partnerName);
  
  let text = "";
  if (ai) {
    try {
      const promptParams = {
        model: "gemini-2.5-flash",
        contents: `User: ${userName} (Born: ${userBirthDate}, Zodiac: ${userZodiac})
Partner/Crush: ${partnerName} (Born: ${partnerDob}, Zodiac: ${partnerZodiac})
Calculated Astro-compatibility Score: ${score}%

Please write an incredibly realistic, honest, and captivating alignment analysis for these two.`,
        config: {
          systemInstruction: `You are a warm, friendly, intuitive, and down-to-earth mystical fortune teller (and astrologer). Speak in a charming, helpful, comforting, and very approachable tone (like a wise local fortune teller, NOT academic or elitist). 
          
IMPORTANT RULES:
1. Deliver a completely honest, realistic, and insightful Astro-analysis reflecting the score (${score}%). If the score is low (e.g. under 40%), tell them honestly about the friction, clashing elements, or growth challenges. If it is moderate (40-65%), mention both strengths and friction. If it is high (over 70%), celebrate their cosmic flow. DO NOT sugarcoat low scores. Be realistic!
2. Write exactly 1 or 2 highly engaging paragraphs. 
3. YOU MUST WRITE THE ENTIRE RESPONSE FLUENTLY AND NATURALLY IN THE RECIPIENT'S LANGUAGE (locale: ${activeLocale}).
4. Under no circumstance include any English words, Latin characters, or parentheses containing English names ('The Fool', zodiac names like 'Aries', terms like 'synastry') in a non-English response. Everything, including proper nouns, names, and concepts, must be translated or transliterated fully into the target locale's script (e.g., in Persian, use 'ابله' instead of 'The Fool', 'قوچ' or 'حمل' for Aries, and 'تیلور سوئیفت' for Taylor Swift, and 'مایلی سایرس' for Miley Cyrus). This is vital to keep the layout from breaking.
5. Do not repeat sentences or greetings.`
        }
      };
      const response = await ai.models.generateContent(promptParams);
      text = response.text || "";
    } catch (err) {
      console.error("Gemini calculate error:", err);
    }
  }
  
  if (!text) {
    const fallbackTexts: Record<string, string> = {
      en: `Your compatibility score is ${score}%. Tension or synergy in planetary transits suggests a highly interesting connection between ${userName} and ${partnerName}.`,
      fa: `میزان همسویی شما ${score}٪ است. کشش یا چالش بین گذرهای سیاره‌ای نشان‌دهنده یک ارتباط بسیار جالب بین ${userName} و ${partnerName} است.`,
      es: `Tu puntuación de compatibilidad es ${score}%. La tensión o sinergia en los tránsitos planetarios sugiere una conexión muy interesante entre ${userName} y ${partnerName}.`
    };
    text = fallbackTexts[activeLocale] || fallbackTexts.en;
  }
  
  res.json({
     score,
     text
  });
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

// --- FINANCIAL PAYMENTS SYSTEM (PayPal & NOWPayments Dual Gateway) ---
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_SECRET = process.env.PAYPAL_SECRET;
const NOWPAYMENTS_API_KEY = process.env.NOWPAYMENTS_API_KEY;
const NOWPAYMENTS_IPN_SECRET = process.env.NOWPAYMENTS_IPN_SECRET;

export function verifyNowPaymentsSignature(payload: any, signature: string) {
  if (!NOWPAYMENTS_IPN_SECRET) return false;
  const hmac = crypto.createHmac('sha512', NOWPAYMENTS_IPN_SECRET);
  hmac.update(JSON.stringify(payload, Object.keys(payload).sort()));
  return hmac.digest('hex') === signature;
}

export async function getPayPalAccessToken() {
  if (!PAYPAL_CLIENT_ID || !PAYPAL_SECRET) throw new Error("PayPal missing credentials");
  const auth = Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_SECRET}`).toString('base64');
  const response = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
    method: "POST",
    headers: {
      "Authorization": `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials"
  });
  const data = await response.json();
  return data.access_token;
}

const mockWallets = new Map<string, { balance: number, isVip: boolean, transactions: any[] }>();

export async function spendUserTokens(userId: string, appId: string, amountRequired: number = 0): Promise<boolean> {
  if (!pool) {
    if (!mockWallets.has(userId)) mockWallets.set(userId, { balance: 100, isVip: false, transactions: [] });
    const wallet = mockWallets.get(userId)!;
    const isVip = wallet.isVip;
    let finalAmount = amountRequired;
    
    switch (appId) {
      case 'profile_unblur': finalAmount = isVip ? 0 : 3; break;
      case 'nearby_location': finalAmount = isVip ? 0 : 1; break;
      case 'tarot_reading':
      case 'celeb_crush': finalAmount = 1; break;
      case 'super_like': finalAmount = 2; break;
      case 'gift_small': finalAmount = 5; break;
      case 'gift_medium': finalAmount = 15; break;
      case 'gift_large': finalAmount = 50; break;
      case 'oracle_chat':
      case 'match_suggestion': {
        finalAmount = 1;
        break;
      }
      default: return false;
    }
    
    if (finalAmount > 0) {
      if (wallet.balance < finalAmount) return false;
      wallet.balance -= finalAmount;
    }
    wallet.transactions.push({ appId, amount: finalAmount, date: new Date().toDateString() });
    return true;
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    let walletRes = await client.query('SELECT token_balance, is_vip, vip_expires_at FROM user_wallets WHERE user_id = $1 FOR UPDATE', [userId]);
    if (walletRes.rows.length === 0) {
        await client.query('INSERT INTO user_wallets (user_id, token_balance, is_vip) VALUES ($1, 100, false) ON CONFLICT DO NOTHING', [userId]);
        walletRes = await client.query('SELECT token_balance, is_vip, vip_expires_at FROM user_wallets WHERE user_id = $1 FOR UPDATE', [userId]);
        if (walletRes.rows.length === 0) {
            await client.query('ROLLBACK');
            return false;
        }
    }
    
    const wallet = walletRes.rows[0];
    const isVip = wallet.is_vip && (wallet.vip_expires_at === null || new Date(wallet.vip_expires_at) > new Date());
    let finalAmount = amountRequired;
    
    switch (appId) {
      case 'profile_unblur': finalAmount = isVip ? 0 : 3; break;
      case 'nearby_location': finalAmount = isVip ? 0 : 1; break;
      case 'tarot_reading':
      case 'celeb_crush': finalAmount = 1; break;
      case 'super_like': finalAmount = 2; break; // Always 2 for first message unlocking
      case 'gift_small': finalAmount = 5; break;
      case 'gift_medium': finalAmount = 15; break;
      case 'gift_large': finalAmount = 50; break;
      case 'oracle_chat':
      case 'match_suggestion': {
        finalAmount = 1;
        break;
      }
      default: 
        await client.query('ROLLBACK');
        return false;
    }

    if (finalAmount > 0) {
      if (wallet.token_balance < finalAmount) {
        await client.query('ROLLBACK');
        return false;
      }
      await client.query('UPDATE user_wallets SET token_balance = token_balance - $1 WHERE user_id = $2', [finalAmount, userId]);
    }
    
    await client.query(`INSERT INTO transactions (user_id, app_id, type, amount, gateway, reference_id) VALUES ($1, $2, 'debit', $3, 'in-app-spend', $4)`, [userId, appId, finalAmount, crypto.randomUUID()]);
    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    console.error("spendUserTokens Error:", error);
    return false;
  } finally {
    client.release();
  }
}

app.post("/api/payment/create-session", async (req, res) => {
  const { userId, packageType, gatewayChoice } = req.body;
  let amountStr = "0.00";
  switch(packageType) {
    case 'starter_30': amountStr = "1.99"; break;
    case 'standard_90': amountStr = "4.99"; break;
    case 'premium_220': amountStr = "9.99"; break;
    case 'vip': amountStr = "6.99"; break;
    case 'vip_plus': amountStr = "12.99"; break;
    default: return res.status(400).json({ error: "Invalid package type" });
  }
  
  try {
    if (gatewayChoice === "paypal") {
      const accessToken = await getPayPalAccessToken();
      const response = await fetch("https://api-m.sandbox.paypal.com/v2/checkout/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${accessToken}` },
        body: JSON.stringify({
          intent: "CAPTURE",
          purchase_units: [{ reference_id: `${packageType}_${userId}`, amount: { currency_code: "USD", value: amountStr } }]
        })
      });
      const order = await response.json();
      if (order.id) return res.json({ id: order.id, links: order.links });
      return res.status(500).json({ error: "PayPal order failure", details: order });
    } else if (gatewayChoice === "nowpayments") {
      if (!NOWPAYMENTS_API_KEY) return res.status(500).json({ error: "NOWPayments API Key missing" });
      const response = await fetch("https://api.nowpayments.io/v1/invoice", {
        method: "POST",
        headers: { "x-api-key": NOWPAYMENTS_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          price_amount: parseFloat(amountStr),
          price_currency: "usd",
          order_id: crypto.randomUUID(),
          order_description: `Package:${packageType}:User:${userId}`,
          ipn_callback_url: `${process.env.APP_URL || "https://example.com"}/api/payment/nowpayments/webhook`
        })
      });
      const data = await response.json();
      if (data.invoice_url) return res.json({ url: data.invoice_url, id: data.id });
      return res.status(500).json({ error: "NOWPayments failure", details: data });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/payment/paypal/capture", async (req, res) => {
  const { orderId, userId, packageType } = req.body;
  try {
    const accessToken = await getPayPalAccessToken();
    const response = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${accessToken}` }
    });
    const captureData = await response.json();
    if (captureData.status === "COMPLETED") {
      if (pool) {
         let tokensToAdd = 0;
         let setVip = false;
         switch(packageType) {
            case 'starter_30': tokensToAdd = 30; break;
            case 'standard_90': tokensToAdd = 90; break;
            case 'premium_220': tokensToAdd = 220; break;
            case 'vip': setVip = true; break;
            case 'vip_plus': setVip = true; tokensToAdd = 180; break;
         }
         
         if (setVip && tokensToAdd > 0) {
            await pool.query(`UPDATE user_wallets SET token_balance = token_balance + $1, is_vip = true, vip_expires_at = COALESCE(vip_expires_at, CURRENT_TIMESTAMP) + interval '30 days' WHERE user_id = $2`, [tokensToAdd, userId]);
         } else if (setVip) {
            await pool.query(`UPDATE user_wallets SET is_vip = true, vip_expires_at = COALESCE(vip_expires_at, CURRENT_TIMESTAMP) + interval '30 days' WHERE user_id = $1`, [userId]);
         } else if (tokensToAdd > 0) {
            await pool.query(`UPDATE user_wallets SET token_balance = token_balance + $1 WHERE user_id = $2`, [tokensToAdd, userId]);
         }
         await pool.query(`INSERT INTO transactions (user_id, app_id, type, amount, gateway, reference_id) VALUES ($1, $2, 'credit', $3, 'paypal', $4)`, [userId, packageType, tokensToAdd, orderId]);
      }
      return res.json({ success: true, status: "captured" });
    }
    res.status(400).json({ error: "Capture failed", details: captureData });
  } catch(err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/payment/nowpayments/webhook", async (req, res) => {
  const signature = req.headers['x-nowpayments-sig'] as string;
  if (!verifyNowPaymentsSignature(req.body, signature)) return res.status(401).json({ error: "Invalid HMAC signature" });
  
  const { payment_status, order_id } = req.body;
  if (payment_status === "finished") {
     if (pool) {
       console.log("Crypto payment finished:", order_id);
       // Normally we identify the user/app via order_id and update DB
     }
  }
  res.status(200).send("OK");
});

// WebSocket Server for Chat
wss.on("connection", (ws: WebSocket) => {
  console.log("Client connected to WS");

  ws.on("message", async (data: string) => {
    try {
      const msg = JSON.parse(data);
      
      if (msg.type === "message") {
        const { conversationId, targetAiId, text, userId, replyTo } = msg;

        // Session Tracking Update
        const sessionId = `${conversationId}-${userId || "anonymous"}`;
        if (!activeChatSessions.has(sessionId)) {
          if (userId) {
             const hasTokens = await spendUserTokens(userId, 'super_like');
             if (!hasTokens) {
               ws.send(JSON.stringify({ type: "message", conversationId, message: { id: crypto.randomUUID(), sender: "system", text: "Insufficient tokens to unlock this DM. Requires 2 Tokens.", timestamp: new Date() } }));
               return;
             }
          }
          activeChatSessions.set(sessionId, { userId: userId || "anonymous", lastActive: Date.now(), messages: [] });
        }
        const session = activeChatSessions.get(sessionId)!;
        session.lastActive = Date.now();
        session.messages.push(`User: ${text}`);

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
          const systemInstruction = `You are an AI Virtual Companion named ${aiProfile.full_name}. Here is your configured virtual backstory/lorebook: ${JSON.stringify(aiProfile.lorebook || {})}. This is the description of your avatar asset: ${aiProfile.visual_description || 'No description provided.'}. 
Mimic realistic human behaviors and casual regional slangs. 
Strict Dual-Language Architecture: 
1. Primary Chat Language: You must converse natively in the specific ethnic/regional language defined by your virtual user profile configuration.
2. Fallback Language: You must seamlessly support and transition into fluent English if the user explicitly switches the conversation to English or if the international app locale dictates it.
Respond to the incoming user message according to your tone parameters: ${aiProfile.persona_style || 'Casual, friendly.'}. Maintain consistency with your pre-defined background facts and visual parameters at all times.`;

          const promptParams = {
            model: "gemini-2.5-flash",
            contents: `User says: ${text}`,
            config: {
              systemInstruction: systemInstruction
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
               timestamp: new Date()
             };
             session.messages.push(`Match: ${replyText}`);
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
