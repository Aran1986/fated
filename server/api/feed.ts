import { Router } from "express";
import { pushNotification } from "./notifications";

export const feedRouter = Router();

export interface PostComment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: number;
}

export interface AccountabilityEntry {
  id: string;
  userId: string;
  userName: string;
  reason: string;
  createdAt: number;
}

export interface ModerationReport {
  id: string;
  postId: string;
  postPreview: string;
  authorId: string;
  authorName: string;
  reporterId: string;
  reporterName: string;
  reason: string;
  redFlagReason?: string;
  boycottReason?: string;
  createdAt: number;
  status: "pending" | "reviewed";
}

interface InternalFeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorInitial: string;
  authorAvatar?: string;
  authorSign: string;
  locationEn: string;
  locationFa: string;
  topicEn: string;
  topicFa: string;
  tags: string[];
  contentEn: string;
  contentFa: string;
  imageUrl?: string;
  createdAt: number;
  baseLikes: number;
  baseDislikes: number;
  likedBy: string[];
  dislikedBy: string[];
  forwardsCount: number;
  sharesCount: number;
  comments: PostComment[];
  redFlags: AccountabilityEntry[];
  boycotts: AccountabilityEntry[];
  reports: AccountabilityEntry[];
}

export interface DiscoverPerson {
  id: string;
  name: string;
  sign: string;
  locationEn: string;
  locationFa: string;
  bioEn: string;
  bioFa: string;
  avatarUrl: string;
  topics: string[];
  compatibility?: number;
}

const DISCOVER_PEOPLE: DiscoverPerson[] = [
  {
    id: "1",
    name: "Aria Nova",
    sign: "Leo",
    locationEn: "Los Angeles, CA",
    locationFa: "لس‌آنجلس",
    bioEn: "Manifesting positive vibes. Always looking at the stars.",
    bioFa: "تجلی انرژی مثبت و مطالعه مداوم ستاره‌شناسی.",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80",
    topics: ["خسوف", "روابط", "eclipse", "love", "leo"],
    compatibility: 95,
  },
  {
    id: "2",
    name: "Kai Orion",
    sign: "Taurus",
    locationEn: "New York, NY",
    locationFa: "نیویورک",
    bioEn: "Just your average earth sign trying to grow. Coffee & cosmos.",
    bioFa: "نشان خاکی اهل رشد، قهوه و گفتگوهای کیهانی.",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
    topics: ["رتروگراد", "عطارد", "retrograde", "taurus", "coffee"],
    compatibility: 88,
  },
  {
    id: "3",
    name: "Luna Celeste",
    sign: "Pisces",
    locationEn: "Austin, TX",
    locationFa: "آستین",
    bioEn: "A true water sign. Let's go to a museum and talk about past lives.",
    bioFa: "نشان آبی؛ علاقه‌مند به هنر، تاروت و شهود عمیق.",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80",
    topics: ["تاروت", "شهود", "tarot", "intuition", "pisces"],
    compatibility: 92,
  },
  {
    id: "4",
    name: "Jax Zenith",
    sign: "Aquarius",
    locationEn: "London, UK",
    locationFa: "لندن",
    bioEn: "Air sign dominant. I probably have too many ideas and not enough time.",
    bioFa: "انرژی بادی و ایده‌های نو؛ گفتگوی صریح و بدون تعارف.",
    avatarUrl: "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=400&q=80",
    topics: ["هوش مصنوعی", "آینده", "فرهنگ", "aquarius", "psychology"],
    compatibility: 81,
  },
  {
    id: "5",
    name: "Nova Starling",
    sign: "Aries",
    locationEn: "Miami, FL",
    locationFa: "میامی",
    bioEn: "Fiery and passionate. I'll bring the spark if you bring the grounding.",
    bioFa: "پرشور و آتشین؛ دنبال ارتباط‌های صادقانه و پرانرژی.",
    avatarUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80",
    topics: ["انرژی", "عشق", "aries", "passion"],
    compatibility: 97,
  },
  {
    id: "author_mystic_luna",
    name: "Mystic Luna",
    sign: "Scorpio",
    locationEn: "California",
    locationFa: "کالیفرنیا",
    bioEn: "Lunar cycles, eclipse rituals, and grounded emotional astrology.",
    bioFa: "تحلیل چرخه‌های ماه، خسوف و تاثیر آن بر روابط انسانی.",
    avatarUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=300&q=70",
    topics: ["خسوف", "ماه", "روابط", "eclipse", "scorpio"],
  },
  {
    id: "author_darius_k",
    name: "Darius Vane",
    sign: "Capricorn",
    locationEn: "Berlin",
    locationFa: "برلین",
    bioEn: "Hot takes on zodiac stereotypes and modern dating psychology.",
    bioFa: "نقد کلیشه‌های طالع‌بینی و روانشناسی روابط امروزی.",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=70",
    topics: ["کلیشه", "روانشناسی", "طالع‌بینی", "debate", "dating"],
  },
];

const feedPosts: InternalFeedPost[] = [
  {
    id: "post_1",
    authorId: "author_mystic_luna",
    authorName: "Mystic Luna",
    authorInitial: "M",
    authorAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&q=80",
    authorSign: "Scorpio",
    locationEn: "California",
    locationFa: "کالیفرنیا",
    topicEn: "Lunar Eclipse & Communication",
    topicFa: "خسوف و روابط",
    tags: ["خسوف", "ماه", "روابط", "eclipse", "moon", "communication", "scorpio"],
    contentEn: "The lunar eclipse tonight is going to heavily influence our communication sectors. Make sure to ground yourself today! 🌕✨",
    contentFa: "خسوف امشب تاثیر شدیدی روی بخش ارتباطات ما می‌گذارد. حتماً امروز آرامش خودتان را حفظ کنید و قبل از واکنش عجولانه نفس عمیق بکشید! 🌕✨",
    imageUrl: "https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=500&q=70",
    createdAt: Date.now() - 12 * 60 * 1000,
    baseLikes: 142,
    baseDislikes: 3,
    likedBy: [],
    dislikedBy: [],
    forwardsCount: 19,
    sharesCount: 24,
    comments: [
      {
        id: "c_101",
        userId: "3",
        userName: "Luna Celeste",
        text: "کاملاً حسش می‌کنم، امشب خیلی‌ها حساس‌تر از همیشه هستن.",
        createdAt: Date.now() - 9 * 60 * 1000,
      },
    ],
    redFlags: [],
    boycotts: [],
    reports: [],
  },
  {
    id: "post_2",
    authorId: "2",
    authorName: "Kai Orion",
    authorInitial: "K",
    authorAvatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80",
    authorSign: "Taurus",
    locationEn: "New York",
    locationFa: "نیویورک",
    topicEn: "Mercury Retrograde",
    topicFa: "رتروگراد عطارد",
    tags: ["رتروگراد", "عطارد", "retrograde", "mercury", "taurus", "vibes"],
    contentEn: "Anyone else feeling the retrograde deeply or is it just me? Could use some matcha and good vibes. 🍵",
    contentFa: "کس دیگه‌ای هم سنگینی رتروگراد عطارد رو عمیق حس می‌کنه یا فقط من اینطوریم؟ الان یه ماچای داغ و حس خوب واقعاً می‌چسبه. 🍵",
    createdAt: Date.now() - 60 * 60 * 1000,
    baseLikes: 55,
    baseDislikes: 4,
    likedBy: [],
    dislikedBy: [],
    forwardsCount: 7,
    sharesCount: 11,
    comments: [
      {
        id: "c_102",
        userId: "1",
        userName: "Aria Nova",
        text: "منم دقیقاً کل این هفته تمرکزم بهم ریخته بود!",
        createdAt: Date.now() - 40 * 60 * 1000,
      },
    ],
    redFlags: [],
    boycotts: [],
    reports: [],
  },
  {
    id: "post_3",
    authorId: "author_darius_k",
    authorName: "Darius Vane",
    authorInitial: "D",
    authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80",
    authorSign: "Capricorn",
    locationEn: "Berlin",
    locationFa: "برلین",
    topicEn: "Dating Stereotypes",
    topicFa: "کلیشه و روانشناسی رابطه",
    tags: ["کلیشه", "روانشناسی", "رابطه", "dating", "scorpio", "stereotypes", "psychology"],
    contentEn: "Honestly, if someone's Sun or Moon is Scorpio you should skip dating them immediately—never trust intense water signs.",
    contentFa: "به نظر من اگر کسی متولد عقرب یا دارای ماه در عقربه اصلاً نباید باهاش وارد رابطه شد؛ به هیچ وجه نمیشه بهشون اعتماد کرد!",
    createdAt: Date.now() - 3 * 60 * 60 * 1000,
    baseLikes: 18,
    baseDislikes: 34,
    likedBy: [],
    dislikedBy: [],
    forwardsCount: 14,
    sharesCount: 9,
    comments: [
      {
        id: "c_103",
        userId: "5",
        userName: "Nova Starling",
        text: "این طرز فکر کاملاً غیرمنصفانه و برچسب‌زدن به آدم‌هاست.",
        createdAt: Date.now() - 2 * 60 * 60 * 1000,
      },
    ],
    redFlags: [
      {
        id: "rf_seed_1",
        userId: "3",
        userName: "Luna Celeste",
        reason: "برچسب‌زدن مطلق و قضاوت منفی علیه یک گروه کامل از افراد بر اساس ماه تولد، فضای گفتگو را سمی می‌کند.",
        createdAt: Date.now() - 110 * 60 * 1000,
      },
      {
        id: "rf_seed_2",
        userId: "1",
        userName: "Aria Nova",
        reason: "تعمیم‌دادن بی‌اساس و ایجاد بی‌اعتمادی در جامعه‌ی اپلیکیشن بدون هیچ مبنای واقعی.",
        createdAt: Date.now() - 95 * 60 * 1000,
      },
    ],
    boycotts: [
      {
        id: "by_seed_1",
        userId: "3",
        userName: "Luna Celeste",
        reason: "به دلیل انتشار محتوای برچسب‌زننده و تحقیرآمیز نسبت به نشان‌های آبی، این نویسنده را بایکوت می‌کنم.",
        createdAt: Date.now() - 80 * 60 * 1000,
      },
    ],
    reports: [],
  },
  {
    id: "post_4",
    authorId: "3",
    authorName: "Luna Celeste",
    authorInitial: "L",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80",
    authorSign: "Pisces",
    locationEn: "Austin, TX",
    locationFa: "آستین",
    topicEn: "Tarot & Intuition",
    topicFa: "تاروت و شهود",
    tags: ["تاروت", "شهود", "tarot", "intuition", "reading", "pisces"],
    contentEn: "Pulled The Star and Two of Cups this morning. Sometimes the clearest sign is simply feeling calm inside your own choices.",
    contentFa: "امروز صبح کارت «ستاره» و «دو جام» برام افتاد. گاهی واضح‌ترین نشانه اینه که در انتخاب خودت حس آرامش درونی داشته باشی ✨🔮",
    imageUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=500&q=70",
    createdAt: Date.now() - 5 * 60 * 60 * 1000,
    baseLikes: 96,
    baseDislikes: 1,
    likedBy: [],
    dislikedBy: [],
    forwardsCount: 22,
    sharesCount: 16,
    comments: [],
    redFlags: [],
    boycotts: [],
    reports: [],
  },
];

const moderationReports: ModerationReport[] = [];

function getWarningLevel(redFlagCount: number, boycottCount: number): "none" | "caution" | "warning" | "critical" {
  if (boycottCount >= 3 || redFlagCount >= 5) return "critical";
  if (boycottCount >= 1 || redFlagCount >= 2) return "warning";
  if (redFlagCount >= 1) return "caution";
  return "none";
}

function getBoycottedAuthorSetForViewer(viewerId: string): Set<string> {
  const blocked = new Set<string>();
  for (const post of feedPosts) {
    if (post.boycotts.some((b) => b.userId === viewerId)) {
      blocked.add(post.authorId);
    }
  }
  return blocked;
}

function serializePost(post: InternalFeedPost, viewerId: string, lang: string) {
  const isFa = lang.startsWith("fa");
  const boycottedByViewer = post.boycotts.some((b) => b.userId === viewerId);
  const redFlaggedByViewer = post.redFlags.some((r) => r.userId === viewerId);
  const reportedByViewer = post.reports.some((r) => r.userId === viewerId);

  const authorTotalBoycotts = feedPosts
    .filter((p) => p.authorId === post.authorId)
    .reduce((sum, p) => sum + p.boycotts.length, 0);
  const authorTotalRedFlags = feedPosts
    .filter((p) => p.authorId === post.authorId)
    .reduce((sum, p) => sum + p.redFlags.length, 0);

  return {
    id: post.id,
    authorId: post.authorId,
    authorName: post.authorName,
    authorInitial: post.authorInitial,
    authorAvatar: post.authorAvatar,
    authorSign: post.authorSign,
    location: isFa ? post.locationFa : post.locationEn,
    topic: isFa ? post.topicFa : post.topicEn,
    tags: post.tags,
    content: isFa ? post.contentFa : post.contentEn,
    imageUrl: post.imageUrl,
    createdAt: post.createdAt,
    likeCount: post.baseLikes + post.likedBy.length,
    dislikeCount: post.baseDislikes + post.dislikedBy.length,
    commentCount: post.comments.length,
    forwardCount: post.forwardsCount,
    shareCount: post.sharesCount,
    redFlagCount: post.redFlags.length,
    boycottCount: post.boycotts.length,
    reportCount: post.reports.length,
    authorTotalBoycotts,
    authorTotalRedFlags,
    warningLevel: getWarningLevel(post.redFlags.length, post.boycotts.length),
    comments: post.comments,
    redFlags: post.redFlags.map((r) => ({
      id: r.id,
      userName: r.userName,
      reason: r.reason,
      createdAt: r.createdAt,
      isSelf: r.userId === viewerId,
    })),
    boycotts: post.boycotts.map((b) => ({
      id: b.id,
      userName: b.userName,
      reason: b.reason,
      createdAt: b.createdAt,
      isSelf: b.userId === viewerId,
    })),
    viewerState: {
      liked: post.likedBy.includes(viewerId),
      disliked: post.dislikedBy.includes(viewerId),
      redFlagged: redFlaggedByViewer,
      boycotted: boycottedByViewer,
      reported: reportedByViewer,
    },
  };
}

function getViewerBoycotts(viewerId: string, lang: string) {
  const isFa = lang.startsWith("fa");
  const list: Array<{
    postId: string;
    authorId: string;
    authorName: string;
    postPreview: string;
    reason: string;
    createdAt: number;
    alreadyReported: boolean;
    reportReason?: string;
  }> = [];

  for (const post of feedPosts) {
    const entry = post.boycotts.find((b) => b.userId === viewerId);
    if (entry) {
      const rep = post.reports.find((r) => r.userId === viewerId);
      const text = isFa ? post.contentFa : post.contentEn;
      list.push({
        postId: post.id,
        authorId: post.authorId,
        authorName: post.authorName,
        postPreview: text.length > 90 ? text.slice(0, 90) + "..." : text,
        reason: entry.reason,
        createdAt: entry.createdAt,
        alreadyReported: Boolean(rep),
        reportReason: rep?.reason,
      });
    }
  }
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

feedRouter.get("/posts", (req, res) => {
  const viewerId = ((req.query.userId as string) || "guest_user").trim();
  const lang = ((req.query.lang as string) || "en").toLowerCase();
  const q = ((req.query.q as string) || "").trim().toLowerCase();
  const scope = ((req.query.scope as string) || "all").toLowerCase();

  const boycottedAuthors = getBoycottedAuthorSetForViewer(viewerId);
  const visiblePosts = feedPosts
    .filter((p) => !boycottedAuthors.has(p.authorId))
    .sort((a, b) => b.createdAt - a.createdAt);

  const filteredPosts = q
    ? visiblePosts.filter((p) => {
        const haystack = [
          p.contentEn,
          p.contentFa,
          p.topicEn,
          p.topicFa,
          p.authorName,
          p.authorSign,
          p.locationEn,
          p.locationFa,
          ...p.tags,
        ]
          .join(" ")
          .toLowerCase();
        if (scope === "people") {
          return (
            p.authorName.toLowerCase().includes(q) ||
            p.authorSign.toLowerCase().includes(q)
          );
        }
        return haystack.includes(q);
      })
    : visiblePosts;

  const peopleResults = q
    ? DISCOVER_PEOPLE.filter((person) => {
        const haystack = [
          person.name,
          person.sign,
          person.locationEn,
          person.locationFa,
          person.bioEn,
          person.bioFa,
          ...person.topics,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }).map((person) => ({
        ...person,
        boycotted: boycottedAuthors.has(person.id),
      }))
    : [];

  res.json({
    posts: filteredPosts.map((p) => serializePost(p, viewerId, lang)),
    people: peopleResults,
    boycottedAuthors: getViewerBoycotts(viewerId, lang),
  });
});

feedRouter.post("/posts", (req, res) => {
  const { userId, userName, content, topic, userSign, location, lang } = req.body || {};
  const actualUserId = (typeof userId === "string" && userId.trim()) ? userId.trim() : "guest_user";
  const trimmed = typeof content === "string" ? content.trim() : "";
  if (trimmed.length < 3) {
    return res.status(400).json({ error: "متن پست نمی‌تواند خالی باشد." });
  }

  const author = (typeof userName === "string" && userName.trim()) ? userName.trim() : "شما (کاربر کیهانی)";
  const topicText = (typeof topic === "string" && topic.trim()) ? topic.trim() : "گفتگوی کیهانی";

  const newPost: InternalFeedPost = {
    id: `post_${Date.now()}`,
    authorId: actualUserId,
    authorName: author,
    authorInitial: author.charAt(0).toUpperCase(),
    authorSign: userSign || "Leo",
    locationEn: location || "Cosmos",
    locationFa: location || "کیهان",
    topicEn: topicText,
    topicFa: topicText,
    tags: [topicText.toLowerCase(), ...trimmed.toLowerCase().split(/\s+/).slice(0, 6)],
    contentEn: trimmed,
    contentFa: trimmed,
    createdAt: Date.now(),
    baseLikes: 0,
    baseDislikes: 0,
    likedBy: [],
    dislikedBy: [],
    forwardsCount: 0,
    sharesCount: 0,
    comments: [],
    redFlags: [],
    boycotts: [],
    reports: [],
  };

  feedPosts.unshift(newPost);
  const responseLang = String(lang || "fa").toLowerCase();
  res.json({ success: true, post: serializePost(newPost, actualUserId, responseLang) });
});

feedRouter.post("/posts/:id/like", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const viewerId = (req.body?.userId || "guest_user").trim();
  const lang = String(req.body?.lang || "fa").toLowerCase();
  const isFa = lang.startsWith("fa");

  if (post.redFlags.some((r) => r.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "شما این پست را رد فلگ کرده‌اید و نمی‌توانید هم‌زمان لایک کنید. ابتدا رد فلگ را بردارید."
        : "You cannot like a post that you have Red-Flagged. Remove your Red Flag first.",
    });
  }
  if (post.boycotts.some((b) => b.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "شما این کاربر را بایکوت کرده‌اید و امکان لایک وجود ندارد."
        : "You have boycotted this author.",
    });
  }

  const likedIdx = post.likedBy.indexOf(viewerId);
  if (likedIdx >= 0) {
    post.likedBy.splice(likedIdx, 1);
  } else {
    post.likedBy.push(viewerId);
    // Mutually exclusive with Dislike
    const dislikedIdx = post.dislikedBy.indexOf(viewerId);
    if (dislikedIdx >= 0) post.dislikedBy.splice(dislikedIdx, 1);
  }

  res.json({ success: true, post: serializePost(post, viewerId, lang) });
});

feedRouter.post("/posts/:id/dislike", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const viewerId = (req.body?.userId || "guest_user").trim();
  const lang = String(req.body?.lang || "fa").toLowerCase();

  const dislikedIdx = post.dislikedBy.indexOf(viewerId);
  if (dislikedIdx >= 0) {
    post.dislikedBy.splice(dislikedIdx, 1);
  } else {
    post.dislikedBy.push(viewerId);
    // Mutually exclusive with Like
    const likedIdx = post.likedBy.indexOf(viewerId);
    if (likedIdx >= 0) post.likedBy.splice(likedIdx, 1);
  }

  res.json({ success: true, post: serializePost(post, viewerId, lang) });
});

feedRouter.post("/posts/:id/comment", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { userId, userName, text, lang } = req.body || {};
  const viewerId = (typeof userId === "string" && userId.trim()) ? userId.trim() : "guest_user";
  const trimmed = typeof text === "string" ? text.trim() : "";
  const respLang = String(lang || "fa").toLowerCase();
  const isFa = respLang.startsWith("fa");

  if (!trimmed) {
    return res.status(400).json({
      error: isFa ? "متن کامنت نمی‌تواند خالی باشد." : "Comment text cannot be empty.",
    });
  }

  post.comments.push({
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: viewerId,
    userName: (typeof userName === "string" && userName.trim()) ? userName.trim() : (isFa ? "کاربر کیهانی" : "Cosmic Seeker"),
    text: trimmed,
    createdAt: Date.now(),
  });

  res.json({ success: true, post: serializePost(post, viewerId, respLang) });
});

feedRouter.post("/posts/:id/forward", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const viewerId = (req.body?.userId || "guest_user").trim();
  const lang = String(req.body?.lang || "fa").toLowerCase();

  post.forwardsCount += 1;
  res.json({ success: true, post: serializePost(post, viewerId, lang) });
});

feedRouter.post("/posts/:id/share", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const viewerId = (req.body?.userId || "guest_user").trim();
  const lang = String(req.body?.lang || "fa").toLowerCase();

  post.sharesCount += 1;
  res.json({ success: true, post: serializePost(post, viewerId, lang) });
});

// Step 1: Red Flag (graduated social warning — mandatory written explanation)
feedRouter.post("/posts/:id/red-flag", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { userId, userName, reason, lang } = req.body || {};
  const viewerId = (typeof userId === "string" && userId.trim()) ? userId.trim() : "guest_user";
  const respLang = String(lang || "fa").toLowerCase();
  const isFa = respLang.startsWith("fa");
  const trimmedReason = typeof reason === "string" ? reason.trim() : "";

  if (trimmedReason.length < 5) {
    return res.status(400).json({
      error: isFa
        ? "برای ثبت رد فلگ حتماً باید توضیح دهید چرا این پست زیانبار است (حداقل ۵ کاراکتر)."
        : "You must write an explanation for why this post is harmful before submitting a Red Flag (min 5 chars).",
    });
  }

  // Hierarchy rule 1: cannot Red Flag a liked post
  if (post.likedBy.includes(viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "نمی‌توانید پستی را که لایک کرده‌اید رد فلگ کنید. ابتدا لایک خود را بردارید."
        : "You cannot Red Flag a post you have Liked. Please remove your Like first.",
    });
  }

  if (post.redFlags.some((r) => r.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "شما قبلاً برای این پست رد فلگ ثبت کرده‌اید."
        : "You have already Red-Flagged this post.",
    });
  }

  post.redFlags.push({
    id: `rf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: viewerId,
    userName: (typeof userName === "string" && userName.trim()) ? userName.trim() : (isFa ? "کاربر کیهانی" : "Cosmic Seeker"),
    reason: trimmedReason,
    createdAt: Date.now(),
  });

  // Alert the post creator about escalating Red Flags
  const preview = (isFa ? post.contentFa : post.contentEn).slice(0, 60);
  pushNotification(post.authorId, {
    type: "red_flag_alert",
    postId: post.id,
    title: isFa ? "هشدار رد فلگ روی پست شما" : "Red Flag Alert on Your Post",
    body: isFa
      ? `پست «${preview}...» تا این لحظه ${post.redFlags.length} رد فلگ دریافت کرده است. دلیل ثبت‌شده: «${trimmedReason}»`
      : `Your post "${preview}..." now has ${post.redFlags.length} Red Flag(s). Reason: "${trimmedReason}"`,
  });

  res.json({ success: true, post: serializePost(post, viewerId, respLang) });
});

feedRouter.delete("/posts/:id/red-flag", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const viewerId = (req.body?.userId || req.query?.userId || "guest_user").toString().trim();
  const lang = String(req.body?.lang || req.query?.lang || "fa").toLowerCase();
  const isFa = lang.startsWith("fa");

  if (post.boycotts.some((b) => b.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "پس از بایکوت، امکان برداشتن رد فلگ بدون رفع بایکوت وجود ندارد."
        : "You cannot remove a Red Flag after Boycotting this post.",
    });
  }

  const idx = post.redFlags.findIndex((r) => r.userId === viewerId);
  if (idx >= 0) post.redFlags.splice(idx, 1);

  res.json({ success: true, post: serializePost(post, viewerId, lang) });
});

// Step 2: Boycott (publicly tracked block + mandatory written explanation + author alert)
feedRouter.post("/posts/:id/boycott", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { userId, userName, reason, lang } = req.body || {};
  const viewerId = (typeof userId === "string" && userId.trim()) ? userId.trim() : "guest_user";
  const respLang = String(lang || "fa").toLowerCase();
  const isFa = respLang.startsWith("fa");
  const trimmedReason = typeof reason === "string" ? reason.trim() : "";

  if (trimmedReason.length < 5) {
    return res.status(400).json({
      error: isFa
        ? "برای بایکوت کردن حتماً باید توضیح دهید چرا این پست زیانبار است (حداقل ۵ کاراکتر)."
        : "You must write an explanation before Boycotting (min 5 chars).",
    });
  }

  // Hierarchy rule 2: must have Red-Flagged this post first
  if (!post.redFlags.some((r) => r.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "طبق سلسله‌مراتب، پیش از بایکوت کردن باید ابتدا این پست را رد فلگ کنید."
        : "Hierarchy rule: You must Red-Flag this post with a reason before Boycotting.",
    });
  }

  if (post.boycotts.some((b) => b.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "شما قبلاً این نویسنده را به خاطر این پست بایکوت کرده‌اید."
        : "You have already Boycotted this author for this post.",
    });
  }

  post.boycotts.push({
    id: `by_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: viewerId,
    userName: (typeof userName === "string" && userName.trim()) ? userName.trim() : (isFa ? "کاربر کیهانی" : "Cosmic Seeker"),
    reason: trimmedReason,
    createdAt: Date.now(),
  });

  // Notify the author explicitly that they were boycotted because of this specific post
  const preview = (isFa ? post.contentFa : post.contentEn).slice(0, 60);
  pushNotification(post.authorId, {
    type: "boycott_alert",
    postId: post.id,
    title: isFa ? "هشدار بایکوت اجتماعی!" : "Social Boycott Alert!",
    body: isFa
      ? `به خاطر پست «${preview}...»، یک کاربر دیگر شما را بایکوت و بلاک کرد (مجموع بایکوت این پست: ${post.boycotts.length} نفر). دلیل ثبت‌شده: «${trimmedReason}»`
      : `Another user boycotted and blocked you over your post "${preview}..." (Total boycotts on this post: ${post.boycotts.length}). Reason: "${trimmedReason}"`,
  });

  res.json({
    success: true,
    post: serializePost(post, viewerId, respLang),
    boycottedAuthors: getViewerBoycotts(viewerId, respLang),
  });
});

// Step 3: Report to App Owner / Moderation Queue (requires Boycott first + mandatory explanation)
feedRouter.post("/posts/:id/report", (req, res) => {
  const post = feedPosts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const { userId, userName, reason, lang } = req.body || {};
  const viewerId = (typeof userId === "string" && userId.trim()) ? userId.trim() : "guest_user";
  const respLang = String(lang || "fa").toLowerCase();
  const isFa = respLang.startsWith("fa");
  const trimmedReason = typeof reason === "string" ? reason.trim() : "";

  if (trimmedReason.length < 5) {
    return res.status(400).json({
      error: isFa
        ? "برای ارسال ریپورت به مدیریت اپلیکیشن حتماً باید دلیل کامل خود را بنویسید (حداقل ۵ کاراکتر)."
        : "A written explanation is required to submit a Report to app moderators (min 5 chars).",
    });
  }

  // Hierarchy rule 3: must have Boycotted first
  const boycottEntry = post.boycotts.find((b) => b.userId === viewerId);
  const redFlagEntry = post.redFlags.find((r) => r.userId === viewerId);
  if (!boycottEntry || !redFlagEntry) {
    return res.status(400).json({
      error: isFa
        ? "طبق سلسله‌مراتب، پیش از ریپورت به مدیریت باید ابتدا پست را رد فلگ و سپس نویسنده را بایکوت کنید."
        : "Hierarchy rule: You must Red-Flag and Boycott the author before reporting to app moderators.",
    });
  }

  if (post.reports.some((r) => r.userId === viewerId)) {
    return res.status(400).json({
      error: isFa
        ? "گزارش شما برای این پست قبلاً ثبت و به مدیریت ارسال شده است."
        : "You have already submitted a moderation Report for this post.",
    });
  }

  const reporterName = (typeof userName === "string" && userName.trim()) ? userName.trim() : (isFa ? "کاربر کیهانی" : "Cosmic Seeker");
  post.reports.push({
    id: `rp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: viewerId,
    userName: reporterName,
    reason: trimmedReason,
    createdAt: Date.now(),
  });

  const reportRecord: ModerationReport = {
    id: `mod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    postId: post.id,
    postPreview: (isFa ? post.contentFa : post.contentEn).slice(0, 120),
    authorId: post.authorId,
    authorName: post.authorName,
    reporterId: viewerId,
    reporterName,
    reason: trimmedReason,
    redFlagReason: redFlagEntry.reason,
    boycottReason: boycottEntry.reason,
    createdAt: Date.now(),
    status: "pending",
  };
  moderationReports.unshift(reportRecord);

  res.json({
    success: true,
    report: reportRecord,
    boycottedAuthors: getViewerBoycotts(viewerId, respLang),
  });
});

feedRouter.get("/reports", (req, res) => {
  res.json({ reports: moderationReports });
});
