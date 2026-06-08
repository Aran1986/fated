const fs = require('fs');

let file = fs.readFileSync('server.ts', 'utf8');

// 1. getHoroscope translations
const getHoroscopeTranslationsPt = `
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
    },`;

const getHoroscopeTranslationsIt = `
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
    },`;

const getHoroscopeTranslationsId = `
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
    },`;


file = file.replace(/yearly:\s*\[[\s\S]*?\]\n\s*\}\n\s*\};/, (match) => {
    return match.replace(/};\s*$/, `},${getHoroscopeTranslationsPt}\n${getHoroscopeTranslationsIt}\n${getHoroscopeTranslationsId}\n};`);
});


const deepIt = `
    it: {
      core: {
        title: "Identità Centrale",
        content: "La tua identità centrale è plasmata da una potente congiunzione nel tuo tema natale. Le persone ti vedono come fiducioso, ma internamente, il tuo pianeta governante ti rende profondamente riflessivo e analitico.\\n\\nHai un'abilità straordinaria nel leggere la stanza, anche se a volte questa iperconnessione esaurisce rapidamente la tua batteria sociale.\\n\\nNato nel \${dob.split('-')[0]}, porti un'energia generazionale unica. In giovinezza, si manifestava come timidezza, ma con la maturazione si trasforma in una forza fondamentale di leadership e magnetismo silenzioso."
      },
      shadow: {
        title: "Lavoro Ombra",
        content: "Le forze invisibili della tua ottava casa dettano il tuo io-ombra. Spesso reprimi i tuoi desideri più feroci per paura del giudizio.\\n\\nLa tua lezione karmica è imparare ad abbracciare i conflitti invece di evitarli. Tendi a compiacere le persone, ma questo può consumare la tua aura celeste.\\n\\nPer trascendere, devi praticare un'autenticità radicale e possedere la tua 'oscurità'."
      },
      career: {
        title: "Carriera e Ricchezza",
        content: "La tua seconda casa delle finanze è illuminata da Giove, indicando periodi di abbondanza improvvisa seguiti da fasi di ricostruzione necessaria.\\n\\nNon sei fatto per un lavoro convenzionale. Il tuo destino è in industrie creative.\\n\\nAspettati una svolta finanziaria significativa intorno al tuo imminente ritorno di Saturno."
      },
      romantic: {
        title: "Destino Romantico",
        content: "Venere detta una vita amorosa intensa, quasi cinematografica. La tua anima brama una connessione profonda e fusa.\\n\\nQuesta intensità può portare a grovigli karmici con partner non evoluti.\\n\\nIl tuo match cosmico finale sembrerà meno come un'esplosione, e più come un ritorno a casa: un ancoraggio sicuro di terra o un piazzamento d'acqua stabile."
      }
    },`;

const deepPt = `
    pt: {
      core: {
        title: "Identidade Central",
        content: "A sua identidade central é moldada por uma conjunção poderosa em sua carta astral. As pessoas veem você como confiante, mas internamente, seu planeta regente o torna profundamente analítico.\\n\\nVocê tem uma capacidade incomum de ler o ambiente, embora às vezes isso esgote sua bateria social.\\n\\nNascido em \${dob.split('-')[0]}, você traz uma energia geracional. Esta força se traduzirá em liderança na maturidade."
      },
      shadow: {
        title: "Trabalho de Sombra",
        content: "As forças invisíveis de sua 8ª casa ditam seu eu-sombra. Muitas vezes você reprime seus desejos por medo do julgamento.\\n\\nSua lição cármica é abraçar os conflitos em vez de evitá-los. Você tende a querer agradar as pessoas.\\n\\nPara transcender, você deve praticar a autenticidade radical."
      },
      career: {
        title: "Carreira e Riqueza",
        content: "Sua segunda casa de finanças é iluminada por Júpiter, indicando períodos de abundância maciça.\\n\\nVocê não é feito para o estilo convencional. Seu destino alinha-se a jornadas inovadoras.\\n\\nEspere uma virada financeira em torno do retorno de Saturno."
      },
      romantic: {
        title: "Destino Romântico",
        content: "Vênus dita uma vida amorosa intensa. Sua alma deseja uma conexão profunda.\\n\\nEssa intensidade pode atrair parceiros que precisam de cura. Mantenha limites!\\n\\nSeu match cósmico definitivo parecerá como chegar em casa; uma colocação aterradora."
      }
    },`;

const deepId = `
    id: {
      core: {
        title: "Identitas Inti",
        content: "Identitas inti Anda dibentuk oleh konjungsi kuat dalam bagan Anda. Orang melihat Anda sebagai sosok yang percaya diri, namun di dalam, Anda sangat reflektif.\\n\\nAnda memiliki kemampuan luar biasa membaca situasi.\\n\\nLahir pada \${dob.split('-')[0]}, Anda membawa energi generasi yang unik."
      },
      shadow: {
        title: "Pekerjaan Bayangan",
        content: "Kekuatan tak terlihat dari rumah ke-8 Anda menentukan sisi bayangan Anda. Anda sering menekan keinginan Anda karena takut dihakimi.\\n\\nNamun pelajaran karma Anda adalah merangkul konflik.\\n\\nUntuk melampaui itu, latih keaslian ekstrem."
      },
      career: {
        title: "Karier & Kekayaan",
        content: "Rumah ke-2 Anda diterangi oleh Jupiter, menandakan periode kelimpahan finansial.\\n\\nAnda tidak ditakdirkan untuk pekerjaan 9-to-5 biasa.\\n\\nHarapkan titik balik besar saat kedatangan putaran Saturnus Anda."
      },
      romantic: {
        title: "Takdir Romantis",
        content: "Venus mendikte kehidupan cinta yang intens. Anda tidak mencari hubungan biasa.\\n\\nIntensitas ini kadang dapat membawa karma buruk dari orang lain jika tak dijaga.\\n\\nPasangan jiwa pamungkas Anda akan terasa seperti pulang ke rumah."
      }
    },`;

file = file.replace(/core:\s*\{\n\s*title:\s*"Identidad Central"[\s\S]*?\}\n\s*\}/, (match) => {
    return match + `,${deepIt}\n${deepPt}\n${deepId}`;
});

const positionItPtId = `
  it: { "Past": "Passato", "Present": "Presente", "Future": "Futuro" },
  pt: { "Past": "Passado", "Present": "Presente", "Future": "Futuro" },
  id: { "Past": "Masa Lalu", "Present": "Masa Kini", "Future": "Masa Depan" }`;
file = file.replace(/es:\s*\{\s*"Past".+?\}/, (match) => {
    return match + ",\n" + positionItPtId;
});

const tarotIt = `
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
  },`;
  
const tarotPt = `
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
  },`;

const tarotId = `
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
  },`;

file = file.replace(/es:\s*\{\n\s*"The Fool"[\s\S]*?\}\n\s*\};/, (match) => {
    return match.replace(/};\s*$/, `},${tarotIt}\n${tarotPt}\n${tarotId}\n};`);
});

fs.writeFileSync('server.ts', file, 'utf8');
console.log("Injected Translations into API endpoints");
