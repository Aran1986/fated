var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express16 = __toESM(require("express"));
var import_path2 = __toESM(require("path"));
var import_vite = require("vite");

// server/api/index.ts
var import_express15 = require("express");

// server/api/tarot.ts
var import_express = require("express");

// server/utils/crypto.ts
function seededRandom(seed) {
  var a = seed ? seed : 12345;
  return function() {
    var t = a += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = Math.imul(31, hash) + str.charCodeAt(i) | 0;
  }
  return Math.abs(hash);
}

// server/api/tarot.ts
var tarotRouter = (0, import_express.Router)();
tarotRouter.get("/3card", (req, res) => {
  const locale = req.query.locale || "en";
  const isFa = locale === "fa";
  const cards = [
    { name: isFa ? "\u0627\u0628\u0644\u0647" : "The Fool", name_en: "The Fool", meaning: isFa ? "\u06CC\u06A9 \u0634\u0631\u0648\u0639 \u062A\u0627\u0632\u0647\u060C \u062C\u0647\u0634\u06CC \u062C\u0633\u0648\u0631\u0627\u0646\u0647\u060C \u0627\u06CC\u0645\u0627\u0646 \u0628\u0647 \u0646\u0627\u0634\u0646\u0627\u062E\u062A\u0647\u200C\u0647\u0627 \u0648 \u0631\u0647\u0627\u06CC\u06CC \u0627\u0632 \u0645\u062D\u062F\u0648\u062F\u06CC\u062A\u200C\u0647\u0627\u06CC \u06AF\u0630\u0634\u062A\u0647." : "A new beginning, taking a leap of faith, exploring the unknown.", image: "https://upload.wikimedia.org/wikipedia/en/9/90/RWS_Tarot_00_Fool.jpg" },
    { name: isFa ? "\u062C\u0627\u062F\u0648\u06AF\u0631" : "The Magician", name_en: "The Magician", meaning: isFa ? "\u0642\u062F\u0631\u062A \u0627\u0631\u0627\u062F\u0647\u060C \u062A\u062C\u0644\u06CC \u062E\u0648\u0627\u0633\u062A\u0647\u200C\u0647\u0627\u060C \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0627\u0632 \u0645\u0647\u0627\u0631\u062A\u200C\u0647\u0627 \u0628\u0631\u0627\u06CC \u0622\u0641\u0631\u06CC\u0646\u0634 \u0648\u0627\u0642\u0639\u06CC\u062A \u062C\u062F\u06CC\u062F." : "Manifestation, resourcefulness, power, and creating your reality.", image: "https://upload.wikimedia.org/wikipedia/en/d/de/RWS_Tarot_01_Magician.jpg" },
    { name: isFa ? "\u06A9\u0627\u0647\u0646 \u0627\u0639\u0638\u0645" : "The High Priestess", name_en: "The High Priestess", meaning: isFa ? "\u0634\u0647\u0648\u062F \u0639\u0645\u06CC\u0642\u060C \u062E\u0631\u062F \u067E\u0646\u0647\u0627\u0646 \u0636\u0645\u06CC\u0631 \u0646\u0627\u062E\u0648\u062F\u0622\u06AF\u0627\u0647 \u0648 \u06AF\u0648\u0634 \u062F\u0627\u062F\u0646 \u0628\u0647 \u0646\u062F\u0627\u06CC \u062F\u0631\u0648\u0646." : "Intuition, unconscious knowledge, listening to your inner voice.", image: "https://upload.wikimedia.org/wikipedia/en/8/88/RWS_Tarot_02_High_Priestess.jpg" },
    { name: isFa ? "\u0627\u0645\u067E\u0631\u0627\u062A\u0648\u0631 \u0632\u0646" : "The Empress", name_en: "The Empress", meaning: isFa ? "\u0632\u0627\u06CC\u0634\u060C \u0641\u0631\u0627\u0648\u0627\u0646\u06CC\u060C \u0637\u0628\u06CC\u0639\u062A\u060C \u0628\u0627\u0631\u0648\u0631\u06CC \u0648 \u062A\u063A\u0630\u06CC\u0647 \u062C\u0633\u0645 \u0648 \u0631\u0648\u062D." : "Femininity, nature, abundance, nurturing your creations.", image: "https://upload.wikimedia.org/wikipedia/en/d/d2/RWS_Tarot_03_Empress.jpg" },
    { name: isFa ? "\u0627\u0645\u067E\u0631\u0627\u062A\u0648\u0631" : "The Emperor", name_en: "The Emperor", meaning: isFa ? "\u0627\u0642\u062A\u062F\u0627\u0631\u060C \u0633\u0627\u062E\u062A\u0627\u0631\u060C \u062B\u0628\u0627\u062A\u060C \u0648 \u0627\u06CC\u062C\u0627\u062F \u067E\u0627\u06CC\u0647 \u0647\u0627\u06CC \u0645\u0633\u062A\u062D\u06A9\u0645 \u0628\u0631\u0627\u06CC \u0622\u06CC\u0646\u062F\u0647." : "Authority, establishment, structure, and solid foundations.", image: "https://upload.wikimedia.org/wikipedia/en/c/c3/RWS_Tarot_04_Emperor.jpg" },
    { name: isFa ? "\u0639\u0634\u0627\u0642" : "The Lovers", name_en: "The Lovers", meaning: isFa ? "\u0639\u0634\u0642\u060C \u0647\u0645\u0627\u0647\u0646\u06AF\u06CC \u0642\u0644\u0628\u06CC\u060C \u0627\u0646\u062A\u062E\u0627\u0628\u200C\u0647\u0627\u06CC \u0645\u0647\u0645 \u062F\u0631 \u0631\u0648\u0627\u0628\u0637 \u0648 \u067E\u06CC\u0648\u0646\u062F\u0647\u0627\u06CC \u0639\u0645\u06CC\u0642." : "Love, harmony, relationships, and important life choices.", image: "https://upload.wikimedia.org/wikipedia/en/d/db/RWS_Tarot_06_Lovers.jpg" },
    { name: isFa ? "\u0628\u0631\u062C" : "The Tower", name_en: "The Tower", meaning: isFa ? "\u062A\u062D\u0648\u0644\u0627\u062A \u0646\u0627\u06AF\u0647\u0627\u0646\u06CC\u060C \u0641\u0631\u0648\u067E\u0627\u0634\u06CC \u0627\u0641\u062A\u062E\u0627\u0631\u0627\u062A \u062F\u0631\u0648\u063A\u06CC\u0646 \u0648 \u0628\u06CC\u062F\u0627\u0631\u06CC \u062F\u0631\u062F\u0646\u0627\u06A9 \u0627\u0645\u0627 \u0636\u0631\u0648\u0631\u06CC." : "Sudden upheaval, broken pride, inevitable but necessary change.", image: "https://upload.wikimedia.org/wikipedia/en/5/53/RWS_Tarot_16_Tower.jpg" },
    { name: isFa ? "\u0633\u062A\u0627\u0631\u0647" : "The Star", name_en: "The Star", meaning: isFa ? "\u0627\u0645\u06CC\u062F \u062A\u0627\u0632\u0647\u060C \u0627\u06CC\u0645\u0627\u0646\u060C \u062A\u062C\u062F\u06CC\u062F \u0642\u0648\u0627 \u0648 \u0622\u0631\u0627\u0645\u0634 \u06A9\u06CC\u0647\u0627\u0646\u06CC \u067E\u0633 \u0627\u0632 \u0637\u0648\u0641\u0627\u0646." : "Hope, faith, rejuvenation, and cosmic peace after the storm.", image: "https://upload.wikimedia.org/wikipedia/en/c/cd/RWS_Tarot_17_Star.jpg" }
  ];
  const shuffled = cards.sort(() => 0.5 - Math.random());
  res.json({ spread: [
    { ...shuffled[0], position: isFa ? "\u06AF\u0630\u0634\u062A\u0647" : "Past" },
    { ...shuffled[1], position: isFa ? "\u062D\u0627\u0644" : "Present" },
    { ...shuffled[2], position: isFa ? "\u0622\u06CC\u0646\u062F\u0647" : "Future" }
  ] });
});
tarotRouter.post("/interpret", (req, res) => {
  const { cards, userLocale } = req.body;
  let cardNamesStr = "";
  if (cards && Array.isArray(cards)) {
    cardNamesStr = cards.map((c) => c.name).join(" \u0648 ");
  }
  const isFa = userLocale === "fa";
  const interpretationsFa = [
    `\u06A9\u0627\u0631\u062A\u200C\u0647\u0627\u06CC ${cardNamesStr} \u062D\u0627\u0645\u0644 \u067E\u06CC\u0627\u0645\u06CC \u0631\u0648\u0634\u0646 \u0648 \u0642\u062F\u0631\u062A\u0645\u0646\u062F \u0647\u0633\u062A\u0646\u062F. \u0627\u06CC\u0646 \u062A\u0631\u06A9\u06CC\u0628 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u06A9\u0647 \u06A9\u0627\u0626\u0646\u0627\u062A \u0628\u0627 \u0645\u0633\u06CC\u0631 \u0634\u0645\u0627 \u0647\u0645\u0631\u0627\u0647 \u0648 \u0647\u0645\u0627\u0647\u0646\u06AF \u0627\u0633\u062A. \u0628\u0627 \u0642\u0644\u0628\u06CC \u06AF\u0634\u0648\u062F\u0647 \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A \u067E\u06CC\u0634 \u0631\u0648 \u0631\u0627 \u062F\u0631 \u0622\u063A\u0648\u0634 \u0628\u06AF\u06CC\u0631\u06CC\u062F\u060C \u0632\u06CC\u0631\u0627 \u0627\u06CC\u0646 \u0627\u0646\u0631\u0698\u06CC\u200C\u0647\u0627\u06CC \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0628\u0631\u0627\u06CC \u0628\u0627\u0632 \u06A9\u0631\u062F\u0646 \u062F\u0631\u0647\u0627\u06CC \u062C\u062F\u06CC\u062F \u062F\u0631 \u0632\u0646\u062F\u06AF\u06CC \u0634\u0645\u0627 \u0635\u0641 \u06A9\u0634\u06CC\u062F\u0647\u200C\u0627\u0646\u062F. \u0634\u062C\u0627\u0639\u062A \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u06CC\u062F.`,
    `\u062A\u0623\u0645\u0644 \u062F\u0631 \u06A9\u0627\u0631\u062A\u200C\u0647\u0627\u06CC ${cardNamesStr} \u0646\u06CC\u0627\u0632 \u0634\u0645\u0627 \u0631\u0627 \u0628\u0647 \u0633\u06A9\u0648\u062A \u0648 \u062F\u0631\u0648\u0646\u200C\u0646\u06AF\u0631\u06CC \u062F\u0631 \u0627\u06CC\u0646 \u0645\u0642\u0637\u0639 \u0627\u0632 \u0632\u0646\u062F\u06AF\u06CC \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F. \u0633\u062A\u0627\u0631\u06AF\u0627\u0646 \u0627\u0634\u0627\u0631\u0647 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F \u06A9\u0647 \u062D\u0642\u0627\u06CC\u0642\u06CC \u067E\u0646\u0647\u0627\u0646 \u0627\u0632 \u06AF\u0630\u0634\u062A\u0647 \u0628\u0647 \u0632\u0648\u062F\u06CC \u0631\u062E \u0645\u06CC\u200C\u0646\u0645\u0627\u06CC\u062F. \u0622\u0645\u0627\u062F\u0647 \u0628\u0627\u0634\u06CC\u062F \u06A9\u0647 \u0644\u0627\u06CC\u0647\u200C\u0647\u0627\u06CC \u0639\u0645\u06CC\u0642\u200C\u062A\u0631\u06CC \u0627\u0632 \u0622\u06AF\u0627\u0647\u06CC \u0631\u0627 \u06A9\u0634\u0641 \u06A9\u0646\u06CC\u062F. \u0635\u0628\u0648\u0631\u06CC \u0648 \u062A\u0645\u0631\u06A9\u0632 \u062F\u0631\u0648\u0646\u06CC\u060C \u06A9\u0644\u06CC\u062F \u0645\u0648\u0641\u0642\u06CC\u062A \u0634\u0645\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u0645\u0633\u06CC\u0631 \u0627\u0633\u062A.`,
    `\u06A9\u0627\u0631\u062A\u200C\u0647\u0627\u06CC ${cardNamesStr} \u062A\u0623\u06CC\u06CC\u062F \u0645\u06CC\u200C\u06A9\u0646\u062F \u06A9\u0647 \u0645\u0633\u06CC\u0631 \u0634\u0645\u0627 \u06A9\u0627\u0645\u0644\u0627\u064B \u0628\u0627 \u0633\u0631\u0646\u0648\u0634\u062A \u0627\u0644\u0647\u06CC\u200C\u062A\u0627\u0646 \u062A\u0637\u0627\u0628\u0642 \u062F\u0627\u0631\u062F. \u062D\u0636\u0648\u0631 \u0627\u06CC\u0646 \u06A9\u0627\u0631\u062A\u200C\u0647\u0627 \u062F\u0631 \u06A9\u0646\u0627\u0631 \u0647\u0645 \u0628\u0647 \u0645\u0639\u0646\u0627\u06CC \u062F\u0639\u0648\u062A \u06A9\u06CC\u0647\u0627\u0646 \u0628\u0631\u0627\u06CC \u0628\u0631\u062F\u0627\u0634\u062A\u0646 \u0642\u062F\u0645\u200C\u0647\u0627\u06CC \u062C\u0633\u0648\u0631\u0627\u0646\u0647 \u0627\u0633\u062A\u060C \u0686\u0631\u0627 \u06A9\u0647 \u0634\u0645\u0627 \u0627\u06A9\u0646\u0648\u0646 \u062A\u0648\u0633\u0637 \u0627\u0646\u0631\u0698\u06CC\u200C\u0647\u0627\u06CC \u0628\u0631\u062A\u0631 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F. \u0632\u0645\u0627\u0646 \u062F\u0633\u062A \u0631\u0648\u06CC \u062F\u0633\u062A \u06AF\u0630\u0627\u0634\u062A\u0646 \u0646\u06CC\u0633\u062A\u061B \u0627\u0642\u062F\u0627\u0645 \u06A9\u0646\u06CC\u062F.`,
    `\u0627\u06CC\u0646 \u062A\u0631\u06A9\u06CC\u0628 \u0627\u0632 \u06A9\u0627\u0631\u062A\u200C\u0647\u0627\u06CC ${cardNamesStr} \u0628\u0647 \u0634\u0645\u0627 \u0647\u0634\u062F\u0627\u0631 \u0645\u06CC\u200C\u062F\u0647\u062F \u06A9\u0647 \u0645\u062D\u062A\u0627\u0637 \u0628\u0627\u0634\u06CC\u062F. \u062C\u0631\u06CC\u0627\u0646\u0627\u062A \u0633\u062A\u0627\u0631\u0647\u200C\u0627\u06CC \u062F\u0631 \u0627\u0637\u0631\u0627\u0641 \u0634\u0645\u0627 \u062F\u0631 \u062D\u0627\u0644 \u062A\u063A\u06CC\u06CC\u0631 \u0648 \u062C\u0627\u200C\u0628\u0647\u200C\u062C\u0627\u06CC\u06CC \u0627\u0633\u062A \u0648 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0686\u0627\u0644\u0634\u200C\u0647\u0627\u06CC \u063A\u06CC\u0631\u0645\u0646\u062A\u0638\u0631\u0647\u200C\u0627\u06CC \u0628\u0647 \u0647\u0645\u0631\u0627\u0647 \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u062F. \u0628\u0627 \u0627\u06CC\u0646 \u062D\u0627\u0644\u060C \u0627\u06CC\u0646 \u062F\u06AF\u0631\u06AF\u0648\u0646\u06CC\u200C\u0647\u0627 \u0628\u0631\u0627\u06CC \u0631\u0634\u062F \u0648 \u0627\u0631\u062A\u0642\u0627\u06CC \u0631\u0648\u062D\u06CC \u0634\u0645\u0627 \u0636\u0631\u0648\u0631\u06CC \u0647\u0633\u062A\u0646\u062F. \u0642\u0648\u06CC \u0628\u0645\u0627\u0646\u06CC\u062F.`
  ];
  const interpretationsEn = [
    `Your draw of ${cardNamesStr} shows a powerful narrative. The cosmos favors your journey. Embrace the changes ahead with an open heart knowing these forces are at play.`,
    `Reflecting on ${cardNamesStr}, a period of introspection is needed. The stars indicate hidden truths related to your past will soon surface.`,
    `Your path is aligned with your destiny. The presence of ${cardNamesStr} suggests taking bold steps, for the universe supports you in this combination.`,
    `Caution is advised. The astral currents surrounding ${cardNamesStr} are shifting, bringing unexpected challenges but ultimately profound growth.`
  ];
  const interpretations = isFa ? interpretationsFa : interpretationsEn;
  const rng = seededRandom(hashString(cardNamesStr || "tarot"));
  const interpretation = interpretations[Math.floor(rng() * interpretations.length)];
  res.json({ interpretation });
});

// server/api/chart.ts
var import_express2 = require("express");

// server/utils/astrology.ts
function getZodiacSign(day, month) {
  if (month === 3 && day >= 21 || month === 4 && day <= 19) return "Aries";
  if (month === 4 && day >= 20 || month === 5 && day <= 20) return "Taurus";
  if (month === 5 && day >= 21 || month === 6 && day <= 20) return "Gemini";
  if (month === 6 && day >= 21 || month === 7 && day <= 22) return "Cancer";
  if (month === 7 && day >= 23 || month === 8 && day <= 22) return "Leo";
  if (month === 8 && day >= 23 || month === 9 && day <= 22) return "Virgo";
  if (month === 9 && day >= 23 || month === 10 && day <= 22) return "Libra";
  if (month === 10 && day >= 23 || month === 11 && day <= 21) return "Scorpio";
  if (month === 11 && day >= 22 || month === 12 && day <= 21) return "Sagittarius";
  if (month === 12 && day >= 22 || month === 1 && day <= 19) return "Capricorn";
  if (month === 1 && day >= 20 || month === 2 && day <= 18) return "Aquarius";
  if (month === 2 && day >= 19 || month === 3 && day <= 20) return "Pisces";
  return "Aries";
}
function calculateSigns(dob, time, place) {
  const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  let sun = "Aries";
  if (dob) {
    const parts = dob.split("-");
    if (parts.length >= 3) {
      const y = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      const d = parseInt(parts[2], 10);
      sun = getZodiacSign(d, m);
    }
  }
  const moonInt = Math.abs(hashString(dob + "moon")) % 12;
  const moon = signs[moonInt];
  const risingInt = Math.abs(hashString(dob + time + place + "rising")) % 12;
  const rising = signs[risingInt];
  return { sun: sun.toLowerCase(), moon: moon.toLowerCase(), rising: rising.toLowerCase() };
}

// server/api/chart.ts
var import_genai = require("@google/genai");
var chartRouter = (0, import_express2.Router)();
var horoscopeTemplates = {
  daily: [
    "The moon's current position highlights your need for emotional authenticity. Be honest with yourself today; a small revelation could lead to significant inner peace. Trust the subtle nudges of your intuition when making minor decisions.",
    "A planetary alignment brings a surge of creative energy to your daily routine. Approach mundane tasks from a new angle, and you might discover a hidden talent. Someone unexpected will offer guidance if you remain open to conversation.",
    "The dynamic between Mars and Venus suggests a day of balance and harmony in your interactions. Your ability to mediate will be called upon, resolving a lingering tension. Focus your evening on restorative practices.",
    "Uranus introduces a touch of unpredictability today. Embrace sudden changes in your schedule; they are leading you toward a necessary shift in perspective. Ground yourself spending a moment in nature.",
    "The sun highlights your sector of communication. It's a powerful day to express your underlying feelings or pitch a new idea you've been sitting on. Your words carry unusual weight and clarity right now."
  ],
  weekly: [
    "This week, the celestial currents are urging you to step out of your comfort zone and reassess long-term ambitions. A recurring theme of self-worth will surface, asking you to set firmer boundaries in both personal and professional spheres. By midweek, a surprising opportunity regarding your creative pursuits may arrive; don't dismiss it as a mere coincidence. The stars advise you to end the week with quiet reflection, allowing these new insights to settle into your consciousness.",
    "A rare trine occurring early this week brings emotional focus and profound clarity to chaotic situations. You are entering a period where your problem-solving skills will shine brightly, drawing admiration from peers. Be cautious of overcommitting your time, as the weekend alignments indicate a need for deep rest and spiritual restoration. Let the week unfold organically rather than forcing outcomes.",
    "The cosmic weather this week is characterized by transformative energy, particularly concerning your daily habits and health routines. You may feel an unusual pull to try a new wellness practice or rearrange your living space to improve energy flow. Relationship dynamics could feel intense around Thursday; listen more than you speak. Take the weekend to celebrate your small victories and cultivate gratitude.",
    "As Mercury shifts this week, prepare for a breakthrough in an ongoing project or a complex relationship that has felt stagnant. The friction you've recently felt is finally sparking a fire of true progress and understanding. Financial or resource-based decisions should be made with pragmatic care on Tuesday or Wednesday. Trust that the universe is aligning the right connections for you as the week concludes."
  ],
  monthly: [
    "The overarching theme for this lunar cycle is profound transformation and the shedding of outdated identities. Over the next four weeks, you will find yourself increasingly drawn away from superficial engagements, seeking deeper meaning and more authentic connections. Around the time of the full moon, expect a turning point regarding your career or public standing, bringing long-awaited recognition. However, you must remain grounded and authentic; do not let ego dictate your path. This month is about clearing the slate and preparing for a vibrant new chapter of spiritual and material abundance.",
    "This month, the planetary emphasis shifts heavily toward your sectors of learning, exploration, and philosophical growth. You are embarking on a 30-day journey of intense mental expansion, where old beliefs will be challenged by fresh, exciting perspectives. It's an excellent time to study, travel, or engage with communities that push you to think differently. The new moon will plant seeds of an idea that will blossom into a major life goal by the year's end. Keep your mind open, document your dreams, and allow your worldview to evolve beautifully.",
    "A powerful cosmic focus on foundations and emotional security dominates your chart this month, urging you to turn your attention homeward. You are being asked to heal ancestral patterns and create a deeply nurturing environment for yourself. While the outside world may demand your attention, your true work over these four weeks is internal and private. Expect deep, bonding moments with close family or chosen family mid-month. By the end of this cycle, you will step back into the world feeling emotionally fortified and vastly more secure in your own skin."
  ],
  yearly: [
    "This year is defined by a massive transit that will fundamentally restructure your approach to meaning and purpose. For the next twelve months, the universe is removing what is no longer aligned with your highest good, which may sometimes feel like upheaval, but is ultimately a liberating clearing process. You are being called to step into a leadership role within your own life, casting aside the victim narrative and embracing profound self-responsibility. Financially and professionally, this is a year of slow, steady building rather than overnight success; patience and discipline are your greatest allies. By the year's end, you will look back and barely recognize the person you used to be, having forged a resilient, deeply authentic version of yourself.",
    "The cosmic blueprint for your year is one of expansive social growth and the manifestation of long-held dreams through community. You will be pulled away from isolation and thrust into networks that resonate with your deeply held values. It's a year where who you know will beautifully intersect with what you know, leading to serendipitous opportunities that change your life trajectory. You must, however, guard against scattering your energy too widely; focus on the connections that truly feed your soul. This year promises joyful collaborative creations, unexpected benefactors, and the sweet realization that you are profoundly supported by the universe and the people within it."
  ]
};
var horoscopeTemplatesFa = {
  daily: [
    "\u0645\u0648\u0642\u0639\u06CC\u062A \u06A9\u0646\u0648\u0646\u06CC \u0645\u0627\u0647 \u0627\u0647\u0645\u06CC\u062A \u0646\u06CC\u0627\u0632 \u0634\u0645\u0627 \u0628\u0647 \u0627\u0635\u0627\u0644\u062A \u0639\u0627\u0637\u0641\u06CC \u0631\u0627 \u0628\u0631\u062C\u0633\u062A\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0627\u0645\u0631\u0648\u0632 \u0628\u0627 \u062E\u0648\u062F\u062A\u0627\u0646 \u0635\u0627\u062F\u0642 \u0628\u0627\u0634\u06CC\u062F\u061B \u06CC\u06A9 \u06A9\u0634\u0641 \u062F\u0631\u0648\u0646\u06CC \u06A9\u0648\u0686\u06A9 \u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0628\u0647 \u0622\u0631\u0627\u0645\u0634 \u0639\u0645\u06CC\u0642\u06CC \u0645\u0646\u062C\u0631 \u0634\u0648\u062F. \u0628\u0647 \u0646\u062F\u0627\u06CC \u0642\u0644\u0628\u06CC \u062E\u0648\u062F \u0627\u0639\u062A\u0645\u0627\u062F \u06A9\u0646\u06CC\u062F.",
    "\u06CC\u06A9 \u0647\u0645\u200C\u062A\u0631\u0627\u0632\u06CC \u0633\u06CC\u0627\u0631\u0647\u200C\u0627\u06CC \u0645\u0648\u062C\u06CC \u0627\u0632 \u0627\u0646\u0631\u0698\u06CC \u062E\u0644\u0627\u0642\u0627\u0646\u0647 \u0631\u0627 \u0628\u0647 \u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0647\u0627\u06CC \u0631\u0648\u0632\u0645\u0631\u0647\u200C\u062A\u0627\u0646 \u0648\u0627\u0631\u062F \u0645\u06CC\u200C\u06A9\u0646\u062F. \u062F\u0631 \u0647\u0646\u06AF\u0627\u0645 \u0627\u0646\u062C\u0627\u0645 \u06A9\u0627\u0631\u0647\u0627 \u0627\u0632 \u0632\u0627\u0648\u06CC\u0647\u200C\u0627\u06CC \u062C\u062F\u06CC\u062F \u0628\u0647 \u0645\u0633\u0627\u0626\u0644 \u0646\u06AF\u0627\u0647 \u06A9\u0646\u06CC\u062F. \u0641\u0631\u062F\u06CC \u063A\u06CC\u0631\u0645\u0646\u062A\u0638\u0631\u0647 \u0628\u0647 \u0634\u0645\u0627 \u0631\u0627\u0647\u0646\u0645\u0627\u06CC\u06CC \u062E\u0648\u0627\u0647\u062F \u062F\u0627\u062F.",
    "\u067E\u0648\u06CC\u0627\u06CC\u06CC \u0628\u06CC\u0646 \u0645\u0631\u06CC\u062E \u0648 \u0648\u0646\u0648\u0633\u060C \u0631\u0648\u0632\u06CC \u067E\u0631 \u0627\u0632 \u062A\u0639\u0627\u062F\u0644 \u0648 \u0647\u0645\u0627\u0647\u0646\u06AF\u06CC \u062F\u0631 \u0631\u0648\u0627\u0628\u0637 \u0634\u0645\u0627 \u0631\u0627 \u0646\u0648\u06CC\u062F \u0645\u06CC\u200C\u062F\u0647\u062F. \u062A\u0648\u0627\u0646\u0627\u06CC\u06CC \u0634\u0645\u0627 \u062F\u0631 \u0648\u0627\u0633\u0637\u0647\u200C\u06AF\u0631\u06CC \u0645\u0648\u0631\u062F \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0642\u0631\u0627\u0631 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F \u0648 \u062A\u0646\u0634\u200C\u0647\u0627\u06CC \u0628\u0627\u0642\u06CC\u200C\u0645\u0627\u0646\u062F\u0647 \u0631\u0627 \u062D\u0644 \u062E\u0648\u0627\u0647\u062F \u06A9\u0631\u062F.",
    "\u0627\u0648\u0631\u0627\u0646\u0648\u0633 \u0627\u0645\u0631\u0648\u0632 \u06A9\u0645\u06CC \u063A\u06CC\u0631\u0642\u0627\u0628\u0644 \u067E\u06CC\u0634\u200C\u0628\u06CC\u0646\u06CC \u0628\u0648\u062F\u0646 \u0631\u0627 \u0628\u0647 \u0631\u0648\u0632 \u0634\u0645\u0627 \u0627\u0636\u0627\u0641\u0647 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A \u0646\u0627\u06AF\u0647\u0627\u0646\u06CC \u062F\u0631 \u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0647\u0627\u06CC\u062A\u0627\u0646 \u0631\u0627 \u062F\u0631 \u0622\u063A\u0648\u0634 \u0628\u06AF\u06CC\u0631\u06CC\u062F\u061B \u0622\u0646\u200C\u0647\u0627 \u0634\u0645\u0627 \u0631\u0627 \u0628\u0647 \u0633\u0645\u062A \u06CC\u06A9 \u062A\u063A\u06CC\u06CC\u0631 \u0632\u0627\u0648\u06CC\u0647 \u062F\u06CC\u062F \u0636\u0631\u0648\u0631\u06CC \u0647\u062F\u0627\u06CC\u062A \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F.",
    "\u062E\u0648\u0631\u0634\u06CC\u062F \u0628\u062E\u0634 \u0645\u0631\u0628\u0648\u0637 \u0628\u0647 \u0627\u0631\u062A\u0628\u0627\u0637\u0627\u062A \u0634\u0645\u0627 \u0631\u0627 \u0631\u0648\u0634\u0646 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0627\u0645\u0631\u0648\u0632 \u0631\u0648\u0632 \u0628\u0633\u06CC\u0627\u0631 \u0642\u062F\u0631\u062A\u0645\u0646\u062F\u06CC \u0628\u0631\u0627\u06CC \u0628\u06CC\u0627\u0646 \u0627\u062D\u0633\u0627\u0633\u0627\u062A \u067E\u0646\u0647\u0627\u0646\u062A\u0627\u0646 \u06CC\u0627 \u0645\u0637\u0631\u062D \u06A9\u0631\u062F\u0646 \u0627\u06CC\u062F\u0647\u200C\u0647\u0627\u06CC \u062C\u062F\u06CC\u062F\u06CC \u0627\u0633\u062A \u06A9\u0647 \u062A\u0627 \u0628\u0647 \u062D\u0627\u0644 \u0645\u0633\u06A9\u0648\u062A \u06AF\u0630\u0627\u0634\u062A\u0647\u200C \u0628\u0648\u062F\u06CC\u062F."
  ],
  weekly: [
    "\u0627\u06CC\u0646 \u0647\u0641\u062A\u0647\u060C \u062C\u0631\u06CC\u0627\u0646\u0627\u062A \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0627\u0632 \u0634\u0645\u0627 \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u0646\u062F \u0627\u0632 \u0645\u0646\u0637\u0642\u0647 \u0627\u0645\u0646 \u062E\u0648\u062F \u062E\u0627\u0631\u062C \u0634\u0648\u06CC\u062F. \u0645\u0648\u0636\u0648\u0639 \u062A\u06A9\u0631\u0627\u0631\u0634\u0648\u0646\u062F\u0647\u200C\u06CC \u0627\u0631\u0632\u0634\u200C\u0647\u0627\u06CC \u062F\u0631\u0648\u0646\u06CC \u062F\u0648\u0628\u0627\u0631\u0647 \u0646\u0645\u0648\u062F\u0627\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0627\u0648\u0627\u0633\u0637 \u0647\u0641\u062A\u0647\u060C \u0641\u0631\u0635\u062A \u0634\u06AF\u0641\u062A\u200C\u0627\u0646\u06AF\u06CC\u0632\u06CC \u062F\u0631\u0628\u0627\u0631\u0647 \u06A9\u0627\u0631\u0647\u0627\u06CC \u062E\u0644\u0627\u0642\u0627\u0646\u0647 \u067E\u06CC\u0634 \u0645\u06CC\u200C\u0622\u06CC\u062F.",
    "\u06CC\u06A9 \u0632\u0627\u0648\u06CC\u0647 \u062A\u062B\u0644\u06CC\u062B \u0646\u0627\u062F\u0631 \u062F\u0631 \u0627\u0648\u0627\u06CC\u0644 \u0627\u06CC\u0646 \u0647\u0641\u062A\u0647 \u062A\u0645\u0631\u06A9\u0632 \u0627\u062D\u0633\u0627\u0633\u06CC \u0648 \u0648\u0636\u0648\u062D \u0639\u0645\u06CC\u0642\u06CC \u062F\u0631 \u0634\u0631\u0627\u06CC\u0637 \u0622\u0634\u0641\u062A\u0647 \u0628\u0647 \u0627\u0631\u0645\u063A\u0627\u0646 \u0645\u06CC\u200C\u0622\u0648\u0631\u062F. \u0634\u0645\u0627 \u0648\u0627\u0631\u062F \u062F\u0648\u0631\u0647\u200C\u0627\u06CC \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F \u06A9\u0647 \u0645\u0647\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u062D\u0644 \u0645\u0634\u06A9\u0644\u200C\u062A\u0627\u0646 \u0628\u0647 \u0634\u062F\u062A \u0645\u06CC\u200C\u062F\u0631\u062E\u0634\u062F.",
    "\u0622\u0628 \u0648 \u0647\u0648\u0627\u06CC \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0627\u06CC\u0646 \u0647\u0641\u062A\u0647 \u0645\u0645\u0644\u0648 \u0627\u0632 \u0627\u0646\u0631\u0698\u06CC\u200C\u0647\u0627\u06CC \u062F\u06AF\u0631\u06AF\u0648\u0646\u200C\u06A9\u0646\u0646\u062F\u0647\u200C \u0627\u0633\u062A. \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0628\u0647 \u0635\u0648\u0631\u062A \u063A\u06CC\u0631\u0639\u0627\u062F\u06CC \u0628\u0647 \u0633\u0645\u062A \u0627\u0645\u062A\u062D\u0627\u0646 \u06A9\u0631\u062F\u0646 \u06CC\u06A9 \u0631\u0648\u0634 \u0633\u0644\u0627\u0645\u062A\u06CC \u062C\u062F\u06CC\u062F \u06CC\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u0686\u06CC\u062F\u0645\u0627\u0646 \u0641\u0636\u0627\u06CC \u0632\u0646\u062F\u06AF\u06CC \u062E\u0648\u062F \u06A9\u0634\u06CC\u062F\u0647 \u0634\u0648\u06CC\u062F.",
    "\u0628\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u0645\u0633\u06CC\u0631 \u0639\u0637\u0627\u0631\u062F \u062F\u0631 \u0627\u06CC\u0646 \u0647\u0641\u062A\u0647\u060C \u062E\u0648\u062F \u0631\u0627 \u0628\u0631\u0627\u06CC \u06CC\u06A9 \u067E\u06CC\u0634\u0631\u0641\u062A \u062F\u0631 \u067E\u0631\u0648\u0698\u0647\u200C\u0627\u06CC \u0646\u0627\u062A\u0645\u0627\u0645 \u0622\u0645\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F. \u0627\u0635\u0637\u06A9\u0627\u06A9\u06CC \u06A9\u0647 \u0627\u062E\u06CC\u0631\u0627\u064B \u0627\u062D\u0633\u0627\u0633 \u0645\u06CC\u200C\u06A9\u0631\u062F\u06CC\u062F\u060C \u062F\u0631 \u0646\u0647\u0627\u06CC\u062A \u0628\u0647 \u0622\u062A\u0634 \u06CC\u06A9 \u067E\u06CC\u0634\u0631\u0641\u062A \u0648\u0627\u0642\u0639\u06CC \u062A\u0628\u062F\u06CC\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F."
  ],
  monthly: [
    "\u0645\u0648\u0636\u0648\u0639 \u0627\u0635\u0644\u06CC \u0627\u06CC\u0646 \u0686\u0631\u062E\u0647 \u0642\u0645\u0631\u06CC\u060C \u062F\u06AF\u0631\u06AF\u0648\u0646\u06CC \u0639\u0645\u06CC\u0642 \u0648 \u0631\u0647\u0627 \u06A9\u0631\u062F\u0646 \u0647\u0648\u06CC\u062A\u200C\u0647\u0627\u06CC \u0645\u0646\u0633\u0648\u062E \u0634\u062F\u0647 \u0627\u0633\u062A. \u0637\u06CC \u0686\u0647\u0627\u0631 \u0647\u0641\u062A\u0647 \u0622\u06CC\u0646\u062F\u0647\u060C \u0645\u062A\u0648\u062C\u0647 \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F \u06A9\u0647 \u0628\u0647 \u0637\u0648\u0631 \u0641\u0632\u0627\u06CC\u0646\u062F\u0647\u200C\u0627\u06CC \u0627\u0632 \u062F\u0631\u06AF\u06CC\u0631\u06CC\u200C\u0647\u0627\u06CC \u0633\u0637\u062D\u06CC \u062F\u0648\u0631 \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F.",
    "\u0627\u06CC\u0646 \u0645\u0627\u0647\u060C \u062A\u0623\u06A9\u06CC\u062F \u0633\u06CC\u0627\u0631\u0647\u200C\u0627\u06CC \u0628\u0647 \u0634\u062F\u062A \u0628\u0647 \u0633\u0645\u062A \u0628\u062E\u0634\u200C\u0647\u0627\u06CC \u06CC\u0627\u062F\u06AF\u06CC\u0631\u06CC \u0648 \u0631\u0634\u062F \u0641\u0644\u0633\u0641\u06CC \u0634\u0645\u0627 \u0645\u062A\u0645\u0627\u06CC\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F. \u0634\u0645\u0627 \u062F\u0631 \u062D\u0627\u0644 \u0622\u063A\u0627\u0632 \u06CC\u06A9 \u0633\u0641\u0631 \u0633\u06CC \u0631\u0648\u0632\u0647 \u0627\u0632 \u062A\u0648\u0633\u0639\u0647 \u0630\u0647\u0646\u06CC \u0634\u062F\u06CC\u062F \u0647\u0633\u062A\u06CC\u062F.",
    "\u06CC\u06A9 \u062A\u0645\u0631\u06A9\u0632 \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0642\u062F\u0631\u062A\u0645\u0646\u062F \u0631\u0648\u06CC \u067E\u0627\u06CC\u0647\u200C\u0647\u0627 \u0648 \u0627\u0645\u0646\u06CC\u062A \u0639\u0627\u0637\u0641\u06CC\u060C \u0646\u0645\u0648\u062F\u0627\u0631 \u0634\u0645\u0627 \u0631\u0627 \u062F\u0631 \u0627\u06CC\u0646 \u0645\u0627\u0647 \u062F\u0631 \u062F\u0633\u062A \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F. \u0627\u0632 \u0634\u0645\u0627 \u062E\u0648\u0627\u0633\u062A\u0647 \u0634\u062F\u0647 \u06A9\u0647 \u0627\u0644\u06AF\u0648\u0647\u0627\u06CC \u0642\u062F\u06CC\u0645\u06CC \u0631\u0627 \u0627\u0644\u062A\u06CC\u0627\u0645 \u0628\u062E\u0634\u06CC\u062F."
  ],
  yearly: [
    "\u0627\u06CC\u0646 \u0633\u0627\u0644 \u0628\u0627 \u06CC\u06A9 \u06AF\u0630\u0631 \u0639\u0638\u06CC\u0645 \u062A\u0639\u0631\u06CC\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0631\u0648\u06CC\u06A9\u0631\u062F \u0634\u0645\u0627 \u0628\u0647 \u0645\u0639\u0646\u0627 \u0648 \u0647\u062F\u0641\u0645\u0646\u062F\u06CC \u0631\u0627 \u0628\u0647 \u0637\u0648\u0631 \u0627\u0633\u0627\u0633\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u0633\u0627\u062E\u062A\u0627\u0631 \u0645\u06CC\u200C\u062F\u0647\u062F. \u0628\u0631\u0627\u06CC \u062F\u0648\u0627\u0632\u062F\u0647 \u0645\u0627\u0647 \u0622\u06CC\u0646\u062F\u0647\u060C \u06A9\u06CC\u0647\u0627\u0646 \u0647\u0631 \u0622\u0646\u0686\u0647 \u0631\u0627 \u06A9\u0647 \u062F\u06CC\u06AF\u0631 \u0628\u0627 \u0628\u0647\u062A\u0631\u06CC\u0646 \u062D\u0627\u0644\u062A \u0634\u0645\u0627 \u0647\u0645\u200C\u0633\u0648 \u0646\u06CC\u0633\u062A\u060C \u062D\u0630\u0641 \u0645\u06CC\u200C\u06A9\u0646\u062F.",
    "\u0637\u0631\u062D \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0633\u0627\u0644 \u0634\u0645\u0627 \u0634\u0627\u0645\u0644 \u0634\u06A9\u0648\u0641\u0627\u06CC\u06CC \u0627\u062C\u062A\u0645\u0627\u0639\u06CC \u0648 \u062A\u062C\u0644\u06CC \u0622\u0631\u0632\u0648\u0647\u0627\u06CC \u062F\u06CC\u0631\u06CC\u0646\u0647\u200C \u0627\u0633\u062A. \u0634\u0645\u0627 \u0627\u0632 \u0627\u0646\u0632\u0648\u0627 \u062F\u0648\u0631 \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F \u0648 \u0628\u0647 \u0634\u0628\u06A9\u0647\u200C\u0647\u0627\u06CC\u06CC \u06A9\u0634\u06CC\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F \u06A9\u0647 \u0628\u0627 \u0627\u0631\u0632\u0634\u200C\u0647\u0627\u06CC \u0639\u0645\u06CC\u0642 \u062F\u0631\u0648\u0646\u06CC\u062A\u0627\u0646 \u0637\u0646\u06CC\u0646\u200C\u0627\u0646\u062F\u0627\u0632 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F."
  ]
};
chartRouter.post("/calendar", (req, res) => {
  const { userId, dateOfBirth, locale } = req.body;
  const baseId = userId || "unknown";
  const dob = dateOfBirth || "1990-01-01";
  const isFa = locale === "fa";
  const now = /* @__PURE__ */ new Date();
  const currentDay = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const currentWeek = `${now.getFullYear()}-W${Math.floor(now.getDate() / 7)}`;
  const currentMonth = `${now.getFullYear()}-${now.getMonth()}`;
  const currentYear = `${now.getFullYear()}`;
  const dayRng = seededRandom(hashString(baseId + dob + currentDay));
  const weekRng = seededRandom(hashString(baseId + dob + currentWeek));
  const monthRng = seededRandom(hashString(baseId + dob + currentMonth));
  const yearRng = seededRandom(hashString(baseId + dob + currentYear));
  const templates = isFa ? horoscopeTemplatesFa : horoscopeTemplates;
  const dText = templates.daily[Math.floor(dayRng() * templates.daily.length)];
  const wText = templates.weekly[Math.floor(weekRng() * templates.weekly.length)];
  const mText = templates.monthly[Math.floor(monthRng() * templates.monthly.length)];
  const yText = templates.yearly[Math.floor(yearRng() * templates.yearly.length)];
  res.json({ data: {
    daily: { title: isFa ? "\u0646\u0628\u0636 \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0631\u0648\u0632\u0627\u0646\u0647" : "Daily Cosmic Pulse", content: dText },
    weekly: { title: isFa ? "\u06A9\u0645\u0627\u0646 \u0647\u0641\u062A\u06AF\u06CC" : "The Weekly Arc", content: wText },
    monthly: { title: isFa ? "\u062A\u0645 \u06A9\u0644\u06CC \u0686\u0631\u062E\u0647 \u0642\u0645\u0631\u06CC" : "Lunar Cycle Overarching Theme", content: mText },
    yearly: { title: isFa ? "\u0633\u0641\u0631 \u0627\u062E\u062A\u0631\u06CC \u0633\u0627\u0644\u0627\u0646\u0647" : "Yearly Astral Journey", content: yText }
  } });
});
chartRouter.get("/deep", async (req, res) => {
  const { dob, userId, locale } = req.query;
  const inputDob = dob || "1990-01-01";
  const rng = seededRandom(hashString((userId || "default") + inputDob));
  const isFa = locale === "fa";
  let sign = "Aries";
  let signFa = "\u062D\u0645\u0644";
  if (inputDob.includes("-")) {
    const parts = inputDob.split("-");
    sign = getZodiacSign(parseInt(parts[2], 10), parseInt(parts[1], 10));
    const farsiMap = {
      Aries: "\u062D\u0645\u0644",
      Taurus: "\u062B\u0648\u0631",
      Gemini: "\u062C\u0648\u0632\u0627",
      Cancer: "\u0633\u0631\u0637\u0627\u0646",
      Leo: "\u0627\u0633\u062F",
      Virgo: "\u0633\u0646\u0628\u0644\u0647",
      Libra: "\u0645\u06CC\u0632\u0627\u0646",
      Scorpio: "\u0639\u0642\u0631\u0628",
      Sagittarius: "\u0642\u0648\u0633",
      Capricorn: "\u062C\u062F\u06CC",
      Aquarius: "\u062F\u0644\u0648",
      Pisces: "\u062D\u0648\u062A"
    };
    signFa = farsiMap[sign] || sign;
  }
  try {
    if (process.env.GEMINI_API_KEY) {
      const ai2 = new import_genai.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are a talented astrologer providing a "deep chart reading". 
Provide 4 short paragraphs (Core Identity, The Shadow Self, Career Path, Romantic Destiny) based on the sun sign: ${sign}.
Language: ${isFa ? "Persian (Farsi)" : "English"}.
Return EXACTLY a JSON object with these exact keys: "core", "shadow", "career", "romantic". 
Inside each, put "title" (the title of the section in the requested language) and "content" (the generated reading paragraph).`;
      const response = await ai2.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });
      if (response.text) {
        const parsed = JSON.parse(response.text);
        return res.json({ data: parsed });
      }
    }
  } catch (err) {
    console.error("AI Chart Error:", err);
  }
  const coreTexts = isFa ? [
    `\u062E\u0648\u0631\u0634\u06CC\u062F \u0634\u0645\u0627 \u062F\u0631 \u0646\u0634\u0627\u0646 ${signFa} \u0628\u0647 \u0634\u0645\u0627 \u0645\u062E\u0632\u0646\u06CC \u0627\u0632 \u0642\u062F\u0631\u062A \u062F\u0631\u0648\u0646\u06CC \u0648 \u062C\u0630\u0627\u0628\u06CC\u062A \u063A\u06CC\u0631\u0642\u0627\u0628\u0644 \u0627\u0646\u06A9\u0627\u0631 \u0645\u06CC\u200C\u062F\u0647\u062F. \u0634\u0645\u0627 \u0628\u0627 \u062A\u0631\u06A9\u06CC\u0628\u06CC \u0645\u0646\u062D\u0635\u0631 \u0628\u0647 \u0641\u0631\u062F \u0627\u0632 \u0634\u0648\u0631 \u0648 \u0634\u0648\u0642 \u0648 \u062F\u06CC\u062F\u06AF\u0627\u0647 \u0639\u0645\u0644\u200C\u06AF\u0631\u0627\u06CC\u0627\u0646\u0647 \u0628\u0627 \u0632\u0646\u062F\u06AF\u06CC \u0631\u0648\u0628\u0631\u0648 \u0645\u06CC\u200C\u0634\u0648\u06CC\u062F.`,
    `\u0628\u0627 \u062A\u0623\u062B\u06CC\u0631 \u0642\u0648\u06CC ${signFa} \u062F\u0631 \u0646\u0645\u0648\u062F\u0627\u0631 \u062A\u0648\u0644\u062F \u0634\u0645\u0627\u060C \u0647\u0648\u06CC\u062A \u0627\u0635\u0644\u06CC \u0634\u0645\u0627 \u0639\u0645\u06CC\u0642\u0627\u064B \u062F\u0644\u0633\u0648\u0632\u0627\u0646\u0647 \u0648 \u0628\u0647 \u0634\u062F\u062A \u062E\u0644\u0627\u0642\u0627\u0646\u0647 \u0627\u0633\u062A. \u0634\u0645\u0627 \u0627\u0633\u062A\u0639\u062F\u0627\u062F\u06CC \u0630\u0627\u062A\u06CC \u062F\u0631 \u062F\u0631\u06A9 \u0686\u06CC\u0632\u0647\u0627\u06CC\u06CC \u062F\u0627\u0631\u06CC\u062F \u06A9\u0647 \u062F\u06CC\u06AF\u0631\u0627\u0646 \u0646\u0645\u06CC\u200C\u0628\u06CC\u0646\u0646\u062F.`,
    `\u0627\u0646\u0631\u0698\u06CC \u067E\u0627\u06CC\u0647\u200C\u0627\u06CC \u0634\u0645\u0627 \u06A9\u0647 \u0631\u06CC\u0634\u0647 \u062F\u0631 ${signFa} \u062F\u0627\u0631\u062F\u060C \u0634\u0645\u0627 \u0631\u0627 \u062A\u0628\u062F\u06CC\u0644 \u0628\u0647 \u06CC\u06A9 \u067E\u06CC\u0634\u06AF\u0627\u0645 \u0637\u0628\u06CC\u0639\u06CC \u0645\u06CC\u200C\u06A9\u0646\u062F. \u06A9\u06CC\u0647\u0627\u0646 \u0647\u0648\u0634\u06CC \u0628\u0647 \u0634\u0645\u0627 \u0647\u062F\u06CC\u0647 \u062F\u0627\u062F\u0647 \u06A9\u0647 \u0627\u06CC\u062F\u0647\u200C\u0647\u0627 \u0631\u0627 \u0628\u0647 \u0633\u0631\u0639\u062A \u062A\u0631\u06A9\u06CC\u0628 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u0627\u0632 \u0634\u0645\u0627 \u062F\u0631 \u0645\u06CC\u0627\u0646 \u0647\u0645\u200C\u0646\u0633\u0644\u0627\u0646\u062A\u0627\u0646 \u06CC\u06A9 \u0627\u0646\u0633\u0627\u0646 \u0628\u0627 \u062F\u06CC\u062F \u0628\u0627\u0632 \u0645\u06CC\u200C\u0633\u0627\u0632\u062F.`
  ] : [
    `Your natal sun in ${sign} gives you an extraordinary reservoir of inner strength and undeniable magnetism. You approach life with a unique blend of passion and pragmatic vision.`,
    `With a strong ${sign} influence in your chart, your core identity is deeply compassionate and intensely creative. You have an innate ability to perceive what others miss.`,
    `Your foundational energy, rooted in ${sign}, marks you as a natural pioneer. The cosmos gifted you with an intellect that synthesizes ideas rapidly, making you a visionary among peers.`
  ];
  const shadowTexts = isFa ? [
    "\u0628\u062E\u0634 \u062A\u0627\u0631\u06CC\u06A9 \u0648 \u0633\u0627\u06CC\u0647\u200C\u06CC \u0634\u0645\u0627 \u0627\u063A\u0644\u0628 \u062F\u0631\u06AF\u06CC\u0631 \u062A\u0631\u0633 \u0627\u0632 \u0622\u0633\u06CC\u0628\u200C\u067E\u0630\u06CC\u0631\u06CC \u0627\u0633\u062A. \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0628\u0631\u0627\u06CC \u067E\u0646\u0647\u0627\u0646 \u06A9\u0631\u062F\u0646 \u0645\u06CC\u0644 \u0639\u0645\u06CC\u0642 \u062E\u0648\u062F \u0628\u0647 \u0635\u0645\u06CC\u0645\u06CC\u062A \u0639\u0627\u0637\u0641\u06CC\u060C \u0632\u0631\u0647\u06CC \u0627\u0632 \u0627\u0633\u062A\u0642\u0644\u0627\u0644 \u0648 \u0628\u06CC\u200C\u0646\u06CC\u0627\u0632\u06CC \u0628\u0647 \u062A\u0646 \u06A9\u0646\u06CC\u062F.",
    "\u0645\u0627\u0647 \u067E\u0646\u0647\u0627\u0646 \u062F\u0631 \u0646\u0645\u0648\u062F\u0627\u0631 \u0634\u0645\u0627 \u0646\u0634\u0627\u0646\u062F\u0647\u0646\u062F\u0647\u200C\u06CC \u062A\u0645\u0627\u06CC\u0644\u06CC \u0628\u0647 \u06A9\u0645\u0627\u0644\u200C\u06AF\u0631\u0627\u06CC\u06CC \u0627\u0633\u062A \u06A9\u0647 \u0645\u0627\u0646\u0639 \u0627\u0642\u062F\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F. \u067E\u0630\u06CC\u0631\u0641\u062A\u0646 \u0632\u06CC\u0628\u0627\u06CC\u06CC \u0646\u0627\u0642\u0635 \u0628\u0648\u062F\u0646\u060C \u0645\u0647\u0645\u200C\u062A\u0631\u06CC\u0646 \u062A\u06A9\u0644\u06CC\u0641 \u0631\u0648\u062D \u0634\u0645\u0627\u0633\u062A.",
    "\u062F\u0631 \u0632\u06CC\u0631 \u0644\u0627\u06CC\u0647\u200C\u0647\u0627\u06CC \u0628\u06CC\u0631\u0648\u0646\u06CC\u060C \u0634\u06A9\u06CC \u062A\u06A9\u0631\u0627\u0631\u0634\u0648\u0646\u062F\u0647 \u062F\u0631\u0628\u0627\u0631\u0647 \u0627\u0631\u0632\u0634 \u0648\u0627\u0642\u0639\u06CC \u062E\u0648\u062F\u062A\u0627\u0646 \u0648\u062C\u0648\u062F \u062F\u0627\u0631\u062F. \u0639\u0645\u06CC\u0642\u200C\u062A\u0631\u06CC\u0646 \u0627\u0644\u062A\u06CC\u0627\u0645 \u0634\u0645\u0627 \u0627\u0632 \u062A\u0634\u062E\u06CC\u0635 \u0627\u06CC\u0646 \u0645\u0648\u0636\u0648\u0639 \u062D\u0627\u0635\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0627\u0631\u0632\u0634\u062A\u0627\u0646 \u0630\u0627\u062A\u06CC \u0627\u0633\u062A\u060C \u0646\u0647 \u062D\u0627\u0635\u0644 \u0645\u0648\u0641\u0642\u06CC\u062A\u200C\u0647\u0627\u06CC \u0628\u06CC\u200C\u067E\u0627\u06CC\u0627\u0646."
  ] : [
    "Your shadow self often grapples with a fear of vulnerability. You may project an armor of independence to hide a deep yearning for true emotional intimacy.",
    "The hidden moon in your chart points to a tendency towards perfectionism that paralyzes action. Embracing the beauty of the flawed and incomplete is your soul's great homework.",
    "Beneath the surface, there is a recurring doubt regarding your true worth. Your deepest healing comes from recognizing that your value is intrinsic, not earned through endless achievement."
  ];
  const careerTexts = isFa ? [
    "\u0646\u0642\u0637\u0647 Midheaven \u062F\u0631 \u0646\u0645\u0648\u062F\u0627\u0631 \u0634\u0645\u0627 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u06A9\u0647 \u0634\u0645\u0627 \u0628\u0631\u0627\u06CC \u0645\u0633\u06CC\u0631\u06CC \u062A\u0639\u06CC\u06CC\u0646 \u0634\u062F\u0647\u200C\u0627\u06CC\u062F \u06A9\u0647 \u0634\u0627\u0645\u0644 \u0631\u0627\u0647\u0646\u0645\u0627\u06CC\u06CC \u06CC\u0627 \u0634\u0641\u0627\u06CC \u062F\u06CC\u06AF\u0631\u0627\u0646 \u0627\u0633\u062A. \u0633\u0627\u062E\u062A\u0627\u0631\u0647\u0627\u06CC \u0633\u0646\u062A\u06CC \u0634\u0631\u06A9\u062A\u06CC \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0631\u0648\u062D \u0634\u0645\u0627 \u0631\u0627 \u0622\u0632\u0627\u0631 \u062F\u0647\u062F.",
    "\u0627\u0632 \u0646\u0638\u0631 \u0646\u062C\u0648\u0645\u06CC\u060C \u0628\u062E\u0634 \u0634\u063A\u0644\u06CC \u0634\u0645\u0627 \u062A\u0648\u0633\u0637 \u0645\u0634\u062A\u0631\u06CC \u062D\u0645\u0627\u06CC\u062A \u0645\u06CC\u200C\u0634\u0648\u062F \u06A9\u0647 \u0646\u0634\u0627\u0646\u200C\u062F\u0647\u0646\u062F\u0647 \u0645\u0648\u0641\u0642\u06CC\u062A \u062F\u0631 \u0627\u0631\u062A\u0628\u0627\u0637\u0627\u062A\u060C \u0646\u0648\u06CC\u0633\u0646\u062F\u06AF\u06CC \u06CC\u0627 \u062A\u06A9\u0646\u0648\u0644\u0648\u0698\u06CC \u0627\u0633\u062A. \u062B\u0631\u0648\u062A \u0645\u0627\u0644\u06CC \u0632\u0645\u0627\u0646\u06CC \u0628\u0647 \u062F\u0646\u0628\u0627\u0644\u062A\u0627\u0646 \u0645\u06CC\u200C\u0622\u06CC\u062F \u06A9\u0647 \u062D\u0642\u06CC\u0642\u062A \u0645\u0639\u062A\u0628\u0631 \u062E\u0648\u062F \u0631\u0627 \u0628\u06CC\u0627\u0646 \u06A9\u0646\u06CC\u062F.",
    "\u0634\u0645\u0627 \u06CC\u06A9 \u0633\u0627\u0632\u0646\u062F\u0647 \u062A\u0645\u0627\u0645 \u0639\u06CC\u0627\u0631 \u0647\u0633\u062A\u06CC\u062F. \u0646\u0645\u0648\u062F\u0627\u0631 \u0634\u0645\u0627 \u0635\u0639\u0648\u062F\u06CC \u06A9\u0646\u062F \u0627\u0645\u0627 \u063A\u06CC\u0631\u0642\u0627\u0628\u0644 \u0634\u06A9\u0633\u062A \u0628\u0647 \u0633\u0645\u062A \u0645\u0647\u0627\u0631\u062A \u062F\u0631 \u06CC\u06A9 \u0632\u0645\u06CC\u0646\u0647 \u0628\u0633\u06CC\u0627\u0631 \u062A\u062E\u0635\u0635\u06CC \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F. \u062F\u0631 \u0645\u0633\u06CC\u0631 \u0628\u0645\u0627\u0646\u06CC\u062F \u062A\u0627 \u06A9\u0627\u0626\u0646\u0627\u062A \u067E\u0627\u062F\u0627\u0634 \u062A\u0645\u0631\u06A9\u0632\u062A\u0627\u0646 \u0631\u0627 \u0628\u062F\u0647\u062F."
  ] : [
    "The Midheaven in your chart suggests you are destined for a path that involves guiding or healing others. Traditional corporate structures may chafe your spirit; look for roles that allow autonomy.",
    "Astrologically, your career sector is favored by Jupiter, indicating success in communications, writing, or technology. Financial abundance follows when you speak your authentic truth.",
    "You are a master builder. Your chart shows a slow but unbreakable ascent to mastery in a highly specialized field. Stay the course; the universe rewards your disciplined focus."
  ];
  res.json({ data: {
    core: { title: isFa ? "\u0647\u0648\u06CC\u062A \u0627\u0635\u0644\u06CC \u0648 \u062E\u0648\u0631\u0634\u06CC\u062F \u0632\u0645\u0627\u0646 \u062A\u0648\u0644\u062F" : "Core Identity & Natal Sun", content: coreTexts[Math.floor(rng() * coreTexts.length)] },
    shadow: { title: isFa ? "\u0628\u062E\u0634 \u0633\u0627\u06CC\u0647 \u0648 \u0646\u0627\u062E\u0648\u062F\u0622\u06AF\u0627\u0647" : "The Shadow Self & Subconscious", content: shadowTexts[Math.floor(rng() * shadowTexts.length)] },
    career: { title: isFa ? "\u0645\u0633\u06CC\u0631 \u0634\u063A\u0644\u06CC \u0648 \u0633\u0631\u0646\u0648\u0634\u062A" : "Career Path & Midheaven", content: careerTexts[Math.floor(rng() * careerTexts.length)] },
    romantic: { title: isFa ? "\u0633\u0631\u0646\u0648\u0634\u062A \u0639\u0627\u0634\u0642\u0627\u0646\u0647 \u0648 \u0648\u0646\u0648\u0633" : "Romantic Destiny & Venus", content: isFa ? "\u0639\u0634\u0642 \u0632\u0645\u0627\u0646\u06CC \u0641\u0631\u0627 \u0645\u06CC\u200C\u0631\u0633\u062F \u06A9\u0647 \u0648\u0646\u0648\u0633 \u0627\u0632 \u062E\u0627\u0646\u0647 \u067E\u0646\u062C\u0645 \u0634\u0645\u0627 \u0639\u0628\u0648\u0631 \u06A9\u0646\u062F. \u0627\u0644\u06AF\u0648\u0647\u0627\u06CC \u0627\u0631\u062A\u0628\u0627\u0637\u06CC \u0634\u0645\u0627 \u0646\u06CC\u0627\u0632 \u0639\u0645\u06CC\u0642\u06CC \u0628\u0647 \u0627\u0631\u062A\u0628\u0627\u0637 \u0645\u0639\u0646\u0648\u06CC \u0648 \u0641\u06CC\u0632\u06CC\u06A9\u06CC \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F." : "Love awaits when Venus transits your 5th house. Your relational patterns show a deep need for spiritual as well as physical connection." }
  } });
});

// server/api/oracle.ts
var import_express3 = require("express");

// server/utils/cattell.ts
var import_fs = __toESM(require("fs"));
var import_path = __toESM(require("path"));
var loadCattellQuestionsFile = (language) => {
  try {
    const filePath = import_path.default.join(process.cwd(), "server", "data", "cattell", `cattell_stealth_reference_${language}.json`);
    let dataObj = null;
    if (import_fs.default.existsSync(filePath)) {
      try {
        dataObj = JSON.parse(import_fs.default.readFileSync(filePath, "utf8"));
      } catch (e) {
        console.error(`Syntax error in ${language} json`);
      }
    }
    return dataObj;
  } catch (error) {
    console.error(`Error loading Cattell JSON for language: ${language}`, error);
    return null;
  }
};
var getNextCattellQuestion = (userLogs, language = "en") => {
  const schema = loadCattellQuestionsFile(language);
  if (!schema) return null;
  const askedVariants = /* @__PURE__ */ new Set();
  userLogs.forEach((log) => {
    askedVariants.add(log.variant_id);
  });
  const getOptions = (lang) => {
    if (lang.startsWith("fa")) {
      return [
        { label: "\u062E\u06CC\u0631 (\u0645\u062E\u0627\u0644\u0641\u0645)", score: 0, labelKey: "cattell.no" },
        { label: "\u062A\u0627 \u062D\u062F\u0648\u062F\u06CC / \u0645\u0645\u062A\u0646\u0639", score: 1, labelKey: "cattell.depends" },
        { label: "\u0628\u0644\u0647 (\u0645\u0648\u0627\u0641\u0642\u0645)", score: 2, labelKey: "cattell.yes" }
      ];
    }
    return [
      { label: "No / Disagree", score: 0, labelKey: "cattell.no" },
      { label: "Depends / Neutral", score: 1, labelKey: "cattell.depends" },
      { label: "Yes / Agree", score: 2, labelKey: "cattell.yes" }
    ];
  };
  let availableQuestions = [];
  for (let phase = 0; phase < 3; phase++) {
    for (const [qKey, qData] of Object.entries(schema)) {
      const varKeys = Object.keys(qData.Variations).sort();
      if (varKeys.length > phase) {
        const targetVariantKey = varKeys[phase];
        if (!askedVariants.has(targetVariantKey)) {
          availableQuestions.push({
            question_core_id: qKey,
            variant_id: targetVariantKey,
            text: qData.Variations[targetVariantKey],
            factor: qData.Factor,
            options: getOptions(language)
          });
        }
      }
    }
    if (availableQuestions.length > 0) {
      const randomIndex = Math.floor(Math.random() * availableQuestions.length);
      return availableQuestions[randomIndex];
    }
  }
  return null;
};
var calculate_consistency_score = (q_id, userResponses) => {
  const variants = userResponses.filter((r) => r.question_id === q_id);
  if (variants.length < 2) {
    return { score: 100, alert: false };
  }
  const scores = variants.map((v) => Number(v.selected_score));
  const maxScore = Math.max(...scores);
  const minScore = Math.min(...scores);
  const scoreVariance = maxScore - minScore;
  let consistency = 100 - scoreVariance * 35;
  const latencies = variants.map((v) => Number(v.response_latency_ms));
  const avgLatency = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  if (avgLatency < 500) {
    consistency -= 30;
  }
  return {
    score: Math.max(0, consistency),
    alert: consistency < 50
    // Trigger alert if highly inconsistent
  };
};

// server/db/postgres.ts
var import_serverless = require("@neondatabase/serverless");
var sqlClient = null;
function getDb() {
  if (!sqlClient) {
    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.POSTGRES_URL_NON_POOLING;
    if (!connectionString) {
      console.warn("DATABASE_URL is not set. Falling back to in-memory mocks if applicable.");
      return null;
    }
    sqlClient = (0, import_serverless.neon)(connectionString);
  }
  return {
    query: async (text, params) => {
      if (!sqlClient) return { rows: [] };
      const rows = params ? await sqlClient(text, params) : await sqlClient(text);
      return { rows };
    }
  };
}
async function initDatabase() {
  const db = getDb();
  if (!db) return;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS global_users (
        global_user_id VARCHAR(255) PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS cattell_logs (
        id VARCHAR(255) PRIMARY KEY,
        global_user_id VARCHAR(255),
        question_id VARCHAR(255) NOT NULL,
        variant_id VARCHAR(255),
        selected_score INTEGER NOT NULL,
        response_latency_ms INTEGER,
        device_battery_pct INTEGER,
        interaction_context TEXT,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tokenomics_wallets (
        global_user_id VARCHAR(255) PRIMARY KEY,
        balance INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS hardware_telemetry (
        id VARCHAR(255) PRIMARY KEY,
        global_user_id VARCHAR(255),
        device_model VARCHAR(255),
        os_version VARCHAR(255),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS global_social_profiles (
        global_user_id VARCHAR(255) PRIMARY KEY,
        display_name VARCHAR(255) NOT NULL,
        avatar_url TEXT,
        profile_data JSONB DEFAULT '{}'::jsonb,
        connections JSONB DEFAULT '[]'::jsonb
      );

      CREATE TABLE IF NOT EXISTS app_oracle_tarot_logs (
        id VARCHAR(255) PRIMARY KEY,
        global_user_id VARCHAR(255),
        spread_type VARCHAR(255) NOT NULL,
        cards_drawn JSONB NOT NULL,
        reading_result TEXT NOT NULL,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("PostgreSQL Database initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize PostgreSQL Database:", error);
  }
}

// server/db/core.ts
var CoreDatabase = class {
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.socialProfiles = /* @__PURE__ */ new Map();
    this.cattellLogs = [];
    this.wallets = /* @__PURE__ */ new Map();
    this.telemetry = [];
  }
  // Methods for tracking Win-Win Cattell 16PF
  async getCattellLogs(global_user_id) {
    const db = getDb();
    if (db) {
      const res = await db.query("SELECT * FROM cattell_logs WHERE global_user_id = $1", [global_user_id]);
      return res.rows;
    }
    return this.cattellLogs.filter((log) => log.global_user_id === global_user_id);
  }
  async insertCattellLog(log) {
    const db = getDb();
    if (db) {
      await db.query(
        "INSERT INTO cattell_logs (id, global_user_id, question_id, variant_id, selected_score, response_latency_ms, device_battery_pct, interaction_context, timestamp) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)",
        [log.id, log.global_user_id, log.question_id, log.variant_id, log.selected_score, log.response_latency_ms, log.device_battery_pct, log.interaction_context, log.timestamp || (/* @__PURE__ */ new Date()).toISOString()]
      );
      return;
    }
    this.cattellLogs.push(log);
  }
  async getWallet(global_user_id) {
    const db = getDb();
    if (db) {
      const res = await db.query("SELECT * FROM tokenomics_wallets WHERE global_user_id = $1", [global_user_id]);
      if (res.rows.length > 0) return res.rows[0];
      await db.query("INSERT INTO tokenomics_wallets (global_user_id, balance) VALUES ($1, 0)", [global_user_id]);
      return { global_user_id, balance: 0 };
    }
    if (!this.wallets.has(global_user_id)) {
      this.wallets.set(global_user_id, { global_user_id, balance: 0 });
    }
    return this.wallets.get(global_user_id);
  }
  async addTokens(global_user_id, amount) {
    const db = getDb();
    if (db) {
      await db.query(
        "INSERT INTO tokenomics_wallets (global_user_id, balance) VALUES ($1, $2) ON CONFLICT (global_user_id) DO UPDATE SET balance = tokenomics_wallets.balance + $2",
        [global_user_id, amount]
      );
      return;
    }
    const wallet = await this.getWallet(global_user_id);
    wallet.balance += amount;
    this.wallets.set(global_user_id, wallet);
  }
  // Cross-App Social Ecosystem Methods
  async getSocialProfile(global_user_id) {
    const db = getDb();
    if (db) {
      const res = await db.query("SELECT * FROM global_social_profiles WHERE global_user_id = $1", [global_user_id]);
      if (res.rows.length > 0) return res.rows[0];
      const newProfile = {
        global_user_id,
        display_name: `User_${global_user_id.substring(0, 4)}`,
        avatar_url: "",
        connections: JSON.stringify([])
      };
      await db.query(
        "INSERT INTO global_social_profiles (global_user_id, display_name, avatar_url, connections) VALUES ($1, $2, $3, $4)",
        [newProfile.global_user_id, newProfile.display_name, newProfile.avatar_url, newProfile.connections]
      );
      return { ...newProfile, connections: [] };
    }
    if (!this.socialProfiles.has(global_user_id)) {
      this.socialProfiles.set(global_user_id, {
        global_user_id,
        display_name: `User_${global_user_id.substring(0, 4)}`,
        avatar_url: "",
        connections: []
      });
    }
    return this.socialProfiles.get(global_user_id);
  }
};
var coreDB = new CoreDatabase();

// server/api/oracle.ts
var import_genai2 = require("@google/genai");
var oracleRouter = (0, import_express3.Router)();
oracleRouter.get("/connect", async (req, res) => {
  const lang = req.query.lang || "en";
  const userId = req.query.userId || "anonymous";
  const userLogs = await coreDB.getCattellLogs(userId);
  const question = getNextCattellQuestion(userLogs, lang);
  if (!question) {
    if (lang.startsWith("fa")) {
      return res.json({ message: "\u0627\u0646\u0631\u0698\u06CC \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0634\u0645\u0627 \u0647\u0645\u06AF\u0627\u0645 \u0627\u0633\u062A. \u0686\u0647 \u0631\u0627\u0647\u0646\u0645\u0627\u06CC\u06CC \u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u06CC\u062F\u061F" });
    } else {
      return res.json({ message: "Your cosmic frequencies are attuned. What guidance do you seek today?" });
    }
  }
  if (lang.startsWith("fa")) {
    res.json({
      message: "\u062E\u0648\u0634 \u0622\u0645\u062F\u06CC\u062F\u060C \u062C\u0633\u062A\u062C\u0648\u06AF\u0631. \u06A9\u06CC\u0647\u0627\u0646 \u062F\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u0632\u0645\u0632\u0645\u0647\u200C\u0647\u0627\u06CC \u0634\u0645\u0627\u0633\u062A. \u0628\u0631\u0627\u06CC \u0647\u0645\u06AF\u0627\u0645\u200C\u0633\u0627\u0632\u06CC \u062F\u0642\u06CC\u0642 \u0627\u0646\u0631\u0698\u06CC\u200C\u0647\u0627\u060C \u0644\u0637\u0641\u0627\u064B \u0627\u0628\u062A\u062F\u0627 \u0628\u0647 \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634 \u067E\u0627\u0633\u062E \u062F\u0647\u06CC\u062F:",
      question
    });
  } else {
    res.json({
      message: "Welcome, seeker. The cosmos awaits your whispers. To mathematically attune your cosmic frequencies, please answer this truth:",
      question
    });
  }
});
oracleRouter.post("/answer", async (req, res) => {
  const { userId, question_core_id, variant_id, selected_score, response_latency_ms, device_battery_pct } = req.body;
  await coreDB.insertCattellLog({
    id: Date.now().toString(),
    global_user_id: userId || "anonymous",
    question_id: question_core_id,
    variant_id,
    selected_score: Number(selected_score),
    response_latency_ms: Number(response_latency_ms || 1e3),
    device_battery_pct: Number(device_battery_pct || 100),
    interaction_context: "Oracle_Chat_Connect",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true });
});
oracleRouter.post("/chat", async (req, res) => {
  const { message } = req.body;
  const locale = req.headers["user_locale"] || "en";
  const isFa = locale === "fa" || message && /[\u0600-\u06FF]/.test(message);
  try {
    if (process.env.GEMINI_API_KEY) {
      const ai2 = new import_genai2.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are a mystical, cosmic oracle. The user is asking you for guidance or a question. 
Answer concisely (1-3 sentences) in a cryptic but insightful astrology/tarot reading style.
User's message: "${message || "tell me about my future"}"
Language to respond in: ${isFa ? "Persian (Farsi)" : "English"}`;
      const response2 = await ai2.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
      });
      return res.json({ response: response2.text });
    }
  } catch (error) {
    console.error("AI Oracle Error:", error);
  }
  const rng = seededRandom(hashString(message || "oracle"));
  const oracleTextsFa = [
    "\u0633\u062A\u0627\u0631\u06AF\u0627\u0646 \u062F\u0631 \u0645\u0648\u0631\u062F \u0627\u06CC\u0646 \u0645\u0648\u0636\u0648\u0639 \u0632\u0645\u0632\u0645\u0647 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F\u060C \u0627\u0645\u0627 \u0622\u06CC\u0646\u062F\u0647 \u0647\u0646\u0648\u0632 \u06A9\u0627\u0645\u0644\u0627\u064B \u0634\u06A9\u0644 \u0646\u06AF\u0631\u0641\u062A\u0647 \u0627\u0633\u062A. \u0628\u0647 \u0646\u062F\u0627\u06CC \u062F\u0631\u0648\u0646 \u0642\u0644\u0628\u062A \u06AF\u0648\u0634 \u0628\u0633\u067E\u0627\u0631\u060C \u0627\u06CC \u062C\u0633\u062A\u062C\u0648\u06AF\u0631.",
    "\u0633\u06CC\u0627\u0631\u0627\u062A \u0647\u0645\u0633\u0648 \u0634\u062F\u0647\u200C\u0627\u0646\u062F \u062A\u0627 \u0645\u0633\u06CC\u0631\u062A \u0631\u0627 \u0631\u0648\u0634\u0646 \u06A9\u0646\u0646\u062F. \u0628\u0644\u0647\u060C \u0627\u0646\u0631\u0698\u06CC\u200C\u0647\u0627\u06CC \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0627\u0632 \u0627\u06CC\u0646 \u067E\u0631\u0633\u0634 \u062A\u0648 \u0628\u0647 \u0634\u062F\u062A \u062D\u0645\u0627\u06CC\u062A \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F.",
    "\u06CC\u06A9 \u0627\u0628\u0631 \u06A9\u06CC\u0647\u0627\u0646\u06CC \u062F\u06CC\u062F \u0631\u0627 \u062A\u0627\u0631 \u06A9\u0631\u062F\u0647 \u0627\u0633\u062A. \u0634\u0627\u06CC\u062F \u0644\u0627\u0632\u0645 \u0628\u0627\u0634\u062F \u0642\u0628\u0644 \u0627\u0632 \u067E\u0631\u0633\u06CC\u062F\u0646 \u062F\u0648\u0628\u0627\u0631\u0647\u060C \u0646\u06CC\u062A\u062A \u0631\u0627 \u067E\u0627\u06A9\u200C\u0633\u0627\u0632\u06CC \u06A9\u0646\u06CC \u0648 \u06A9\u0645\u06CC \u0632\u0645\u0627\u0646 \u0628\u062F\u0647\u06CC.",
    "\u0645\u0646 \u062F\u0631 \u0627\u0644\u06AF\u0648\u0647\u0627\u06CC \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0646\u06AF\u0627\u0647 \u06A9\u0631\u062F\u0645\u061B \u067E\u0627\u0633\u062E \u062A\u0648 \u062F\u0631 \u0633\u0627\u06CC\u0647\u200C\u0647\u0627 \u0646\u0647\u0641\u062A\u0647 \u0627\u0633\u062A. \u0645\u0631\u0627\u0642\u0628 \u0628\u0627\u0634\u060C \u0686\u0631\u0627 \u06A9\u0647 \u0647\u0645\u0647 \u0686\u06CC\u0632 \u0622\u0646\u200C\u06AF\u0648\u0646\u0647 \u06A9\u0647 \u0628\u0647 \u0646\u0638\u0631 \u0645\u06CC\u200C\u0631\u0633\u062F \u0646\u06CC\u0633\u062A.",
    "\u0645\u0627\u0647 \u06A9\u0627\u0645\u0644 \u0647\u0645\u06CC\u0634\u0647 \u062D\u0642\u0627\u06CC\u0642 \u0631\u0627 \u0622\u0634\u06A9\u0627\u0631 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0635\u0628\u0648\u0631 \u0628\u0627\u0634\u060C \u06A9\u06CC\u0647\u0627\u0646 \u0628\u0631\u0646\u0627\u0645\u0647 \u062F\u0642\u06CC\u0642 \u0648 \u0632\u06CC\u0628\u0627\u06CC\u06CC \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0645\u0648\u0636\u0648\u0639 \u062F\u0627\u0631\u062F."
  ];
  const oracleTextsEn = [
    "The stars whisper of this, yet the future remains unwritten. Listen to the pull of your own heart, seeker.",
    "The planets have aligned to illuminate your path. Yes, the cosmic energies heavily support this inquiry.",
    "A nebula clouds the vision. You may need to clarify your intentions before the universe reveals the truth.",
    "I have gazed into the astral patterns; your answer lies in the shadows. Be cautious, for not all is as it seems.",
    "The full moon always reveals hidden truths. Be patient, the cosmos has a meticulous and beautiful plan for this."
  ];
  const texts = isFa ? oracleTextsFa : oracleTextsEn;
  const response = texts[Math.floor(rng() * texts.length)];
  res.json({ response });
});

// server/api/crush.ts
var import_express4 = require("express");
var import_genai3 = require("@google/genai");
var crushRouter = (0, import_express4.Router)();
var CELEBRITIES = [
  { name: "Keanu Reeves", traits: { "Warmth": 25, "Liveliness": 10, "Social Boldness": 15, "Privateness": 28, "Openness to Change": 20 } },
  { name: "Taylor Swift", traits: { "Warmth": 22, "Liveliness": 28, "Social Boldness": 25, "Privateness": 10, "Openness to Change": 24 } },
  { name: "Elon Musk", traits: { "Warmth": 12, "Liveliness": 20, "Social Boldness": 28, "Privateness": 15, "Openness to Change": 29 } },
  { name: "Zendaya", traits: { "Warmth": 24, "Liveliness": 22, "Social Boldness": 20, "Privateness": 18, "Openness to Change": 22 } },
  { name: "Ryan Reynolds", traits: { "Warmth": 26, "Liveliness": 29, "Social Boldness": 27, "Privateness": 12, "Openness to Change": 25 } }
];
crushRouter.get("/personality-question", async (req, res) => {
  const lang = req.query.lang || "en";
  const userId = req.query.userId || "anonymous";
  const userLogs = await coreDB.getCattellLogs(userId);
  const question = getNextCattellQuestion(userLogs, lang);
  if (!question) {
    return res.json({ message: "All personality data collected." });
  }
  res.json({ question });
});
crushRouter.post("/personality-match", async (req, res) => {
  const {
    userId,
    question_core_id,
    variant_id,
    selected_score,
    response_latency_ms,
    device_battery_pct
  } = req.body;
  const actualUserId = userId || "anonymous";
  if (question_core_id && variant_id) {
    const logEntry = {
      id: Date.now().toString(),
      global_user_id: actualUserId,
      question_id: question_core_id,
      variant_id,
      selected_score: Number(selected_score),
      response_latency_ms: Number(response_latency_ms),
      device_battery_pct: Number(device_battery_pct),
      interaction_context: "Crush_Personality_Match",
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    };
    await coreDB.insertCattellLog(logEntry);
  }
  const userLogs = await coreDB.getCattellLogs(actualUserId);
  const userProfile = {};
  let count = 0;
  userLogs.forEach((log) => {
    const traits = ["Warmth", "Liveliness", "Social Boldness", "Privateness", "Openness to Change"];
    const factorIndex = Math.abs(hashString(log.question_id)) % traits.length;
    const traitName = traits[factorIndex];
    userProfile[traitName] = (userProfile[traitName] || 0) + log.selected_score * 5;
    count++;
  });
  ["Warmth", "Liveliness", "Social Boldness", "Privateness", "Openness to Change"].forEach((t) => {
    if (!userProfile[t]) userProfile[t] = 15;
  });
  let bestMatch = CELEBRITIES[0];
  let highestPercentage = 0;
  CELEBRITIES.forEach((celeb) => {
    let diffSum = 0;
    let maxDiffSum = 0;
    for (const trait in celeb.traits) {
      const diff = Math.abs(celeb.traits[trait] - userProfile[trait]);
      diffSum += diff;
      maxDiffSum += 30;
    }
    const matchPercentage = 100 - diffSum / maxDiffSum * 100;
    if (matchPercentage > highestPercentage) {
      highestPercentage = matchPercentage;
      bestMatch = celeb;
    }
  });
  const finalScore = Math.min(99, Math.max(50, Math.round(highestPercentage)));
  res.json({
    celebName: bestMatch.name,
    score: finalScore,
    user_measured_traits: userProfile
    // proving we calculated
  });
});
crushRouter.post("/calculate", async (req, res) => {
  const { partnerName, partnerDob, locale } = req.body;
  const isFa = locale === "fa";
  const scoreRng = seededRandom(hashString(partnerName + partnerDob));
  const score = Math.floor(scoreRng() * 30 + 70);
  try {
    if (process.env.GEMINI_API_KEY) {
      const ai2 = new import_genai3.GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `You are a mystical astrologer. The user is checking compatibility with their crush.
Crush Name: ${partnerName}
Language: ${isFa ? "Persian (Farsi)" : "English"}.
Write a short, engaging 2-sentence astrological compatibility reading based on the name/info. Ensure it matches the score of ${score}/100.
Return only the text response without formatting.`;
      const response = await ai2.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt
      });
      if (response.text) {
        return res.json({ score, text: response.text });
      }
    }
  } catch (error) {
    console.error("AI Crush Calculate Error:", error);
  }
  const textsFa = [
    `\u0627\u0645\u0648\u0627\u062C \u06A9\u06CC\u0647\u0627\u0646\u06CC \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u06A9\u0647 \u0641\u0631\u06A9\u0627\u0646\u0633 \u0634\u0645\u0627 \u0628\u0627 \u0627\u06CC\u0646 \u0634\u062E\u0635 \u062F\u0631 \u06CC\u06A9 \u0647\u0627\u0631\u0645\u0648\u0646\u06CC \u062E\u0627\u0631\u0642\u200C\u0627\u0644\u0639\u0627\u062F\u0647 \u0642\u0631\u0627\u0631 \u062F\u0627\u0631\u062F. \u0627\u0646\u0631\u0698\u06CC\u200C\u0647\u0627\u06CC \u0633\u062A\u0627\u0631\u06AF\u0627\u0646 \u0628\u0631\u0627\u06CC \u0627\u06CC\u0646 \u0627\u0631\u062A\u0628\u0627\u0637 \u0644\u0628\u062E\u0646\u062F \u0645\u06CC\u200C\u0632\u0646\u0646\u062F \u0648 \u067E\u06CC\u0648\u0646\u062F\u06CC \u0639\u0645\u06CC\u0642 \u0631\u0627 \u0648\u0639\u062F\u0647 \u0645\u06CC\u200C\u062F\u0647\u0646\u062F.`,
    `\u0686\u0627\u0631\u062A \u0633\u062A\u0627\u0631\u0647\u200C\u0627\u06CC \u0634\u0645\u0627 \u0628\u0627 \u0627\u0648 \u0647\u0645\u06AF\u0627\u0645 \u0627\u0633\u062A. \u0647\u0631\u0686\u0646\u062F \u06A9\u0647 \u062F\u0631 \u0627\u0628\u062A\u062F\u0627 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0686\u0627\u0644\u0634\u200C\u0647\u0627\u06CC \u06A9\u0648\u0686\u06A9\u06CC \u0648\u062C\u0648\u062F \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u062F\u060C \u0627\u0645\u0627 \u0627\u06CC\u0646 \u062A\u0636\u0627\u062F\u0647\u0627\u0633\u062A \u06A9\u0647 \u0622\u062A\u0634 \u0627\u06CC\u0646 \u06A9\u0634\u0634 \u0631\u0627 \u0632\u0646\u062F\u0647 \u0646\u06AF\u0647 \u0645\u06CC\u200C\u062F\u0627\u0631\u062F. \u0633\u0627\u0632\u06AF\u0627\u0631\u06CC \u0631\u0648\u062D\u06CC \u0628\u0633\u06CC\u0627\u0631 \u0628\u0627\u0644\u0627\u06CC\u06CC \u062F\u0627\u0631\u06CC\u062F.`,
    `\u0627\u0646\u0631\u0698\u06CC \u0645\u0627\u0647\u0650 \u0634\u0645\u0627 \u0648 \u0627\u0648 \u062F\u0627\u0633\u062A\u0627\u0646 \u062C\u0630\u0627\u0628\u06CC \u0631\u0627 \u0631\u0648\u0627\u06CC\u062A \u0645\u06CC\u200C\u06A9\u0646\u062F. \u067E\u06CC\u0648\u0646\u062F \u0634\u0645\u0627 \u0628\u0627 \u0627\u06CC\u0646 \u0634\u062E\u0635 \u0641\u0631\u0627\u062A\u0631 \u0627\u0632 \u06CC\u06A9 \u062C\u0630\u0627\u0628\u06CC\u062A \u0633\u0627\u062F\u0647 \u0627\u0633\u062A\u061B \u06CC\u06A9 \u0647\u0645\u200C\u062A\u0631\u0627\u0632\u06CC \u0627\u0631\u062A\u0639\u0627\u0634\u06CC \u0642\u0648\u06CC \u062F\u0631 \u0633\u0637\u0648\u062D \u0646\u0627\u062E\u0648\u062F\u0622\u06AF\u0627\u0647 \u062C\u0631\u06CC\u0627\u0646 \u062F\u0627\u0631\u062F.`
  ];
  const textsEn = [
    `The cosmic waves indicate your frequency aligns remarkably well with this person. The stellar energies smile upon this connection, promising a deep energetic bond.`,
    `Your natal chart deeply synchronizes with theirs. Though minor challenges may exist, friction keeps the spark alive. Your spiritual compatibility is profound.`,
    `The lunar energies between you two weave a fascinating tale. This is more than surface attraction; a strong vibrational alignment exists on a subconscious level.`
  ];
  const texts = isFa ? textsFa : textsEn;
  const text = texts[Math.floor(scoreRng() * texts.length)];
  res.json({ score, text });
});

// server/api/auth.ts
var import_express5 = require("express");
var authRouter = (0, import_express5.Router)();
authRouter.post("/register", async (req, res) => {
  const { birthDate, birthTime, birthPlace, username } = req.body;
  const signs = calculateSigns(birthDate || "2000-01-01", birthTime || "12:00", birthPlace || "Unknown");
  const db = getDb();
  if (db) {
    try {
      const userId = "user_" + Math.random().toString(36).substring(2, 10);
      await db.query(
        "INSERT INTO global_users (global_user_id, username) VALUES ($1, $2)",
        [userId, username || "Stranger"]
      );
      await db.query(
        "INSERT INTO global_social_profiles (global_user_id, display_name) VALUES ($1, $2)",
        [userId, username || "Stranger"]
      );
      res.json({ success: true, user: { id: userId, username }, signs });
    } catch (e) {
      console.error("Registration error:", e);
      res.status(500).json({ success: false, error: "Database error during registration" });
    }
  } else {
    res.json({ success: true, user: { id: "new" }, signs });
  }
});
authRouter.post("/profile", async (req, res) => {
  const { userId, ...profileData } = req.body;
  if (!userId) return res.status(400).json({ success: false, error: "Missing userId" });
  const db = getDb();
  if (db) {
    try {
      await db.query(
        "UPDATE global_social_profiles SET avatar_url = $1, profile_data = $2 WHERE global_user_id = $3",
        [profileData.profile_picture_url || "", JSON.stringify(profileData), userId]
      );
      res.json({ success: true });
    } catch (e) {
      console.error("Profile update error:", e);
      res.status(500).json({ success: false, error: "Database error" });
    }
  } else {
    res.json({ success: true });
  }
});

// server/api/social.ts
var import_express6 = require("express");
var socialRouter = (0, import_express6.Router)();
socialRouter.get("/matches", (req, res) => res.json({ matches: [
  { id: "1", full_name: "Aria Nova", compatibility: 95, location: "Los Angeles, CA", age: 25, bio: "Manifesting positive vibes. Always looking at the stars.", profile_picture_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80", sun_sign: "Leo", moon_sign: "Cancer" },
  { id: "2", full_name: "Kai Orion", compatibility: 88, location: "New York, NY", age: 28, bio: "Just your average earth sign trying to grow. Coffee & cosmos.", profile_picture_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80", sun_sign: "Taurus", moon_sign: "Libra" },
  { id: "3", full_name: "Luna Celeste", compatibility: 92, location: "Austin, TX", age: 24, bio: "A true water sign. Let's go to a museum and talk about past lives.", profile_picture_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80", sun_sign: "Pisces", moon_sign: "Scorpio" },
  { id: "4", full_name: "Jax Zenith", compatibility: 81, location: "London, UK", age: 29, bio: "Air sign dominant. I probably have too many ideas and not enough time.", profile_picture_url: "https://images.unsplash.com/photo-1543852786-1cf6624b9987?w=400&q=80", sun_sign: "Aquarius", moon_sign: "Gemini" },
  { id: "5", full_name: "Nova Starling", compatibility: 97, location: "Miami, FL", age: 26, bio: "Fiery and passionate. I'll bring the spark if you bring the grounding.", profile_picture_url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80", sun_sign: "Aries", moon_sign: "Sagittarius" }
] }));
socialRouter.get("/me", async (req, res) => {
  const userId = req.query.userId || "me";
  try {
    const profile = await coreDB.getSocialProfile(userId);
    const db = getDb();
    let additionalProps = {};
    if (db) {
      const resDb = await db.query("SELECT profile_data FROM global_social_profiles WHERE global_user_id = $1", [userId]);
      if (resDb.rows.length > 0 && resDb.rows[0].profile_data) {
        additionalProps = typeof resDb.rows[0].profile_data === "string" ? JSON.parse(resDb.rows[0].profile_data) : resDb.rows[0].profile_data;
      }
    }
    res.json({
      user: {
        id: profile.global_user_id,
        full_name: profile.display_name,
        profile_picture_url: profile.avatar_url || "",
        sun_sign: "Leo",
        moon_sign: "Cancer",
        ascendant_sign: "Scorpio",
        life_path_number: 7,
        bio: "",
        photos: [],
        ...additionalProps
        // Merge in saved data like bio, signs, photos
      }
    });
  } catch (error) {
    res.json({ user: { id: "me", full_name: "Cosmic Explorer", profile_picture_url: "", sun_sign: "Leo", moon_sign: "Cancer", ascendant_sign: "Scorpio", life_path_number: 7, bio: "", photos: [] } });
  }
});
socialRouter.get("/wallet/:id", (req, res) => res.json({ balance: 1500 }));
socialRouter.get("/bounties", (req, res) => res.json({ items: [] }));
socialRouter.get("/admin/bounties", (req, res) => res.json({ items: [] }));
socialRouter.post("/likes/unblur", (req, res) => res.json({ success: true }));
socialRouter.post("/nearby/unlock-location", (req, res) => res.json({ success: true }));
socialRouter.get("/likes", (req, res) => res.json({ likes: [] }));

// server/api/autocomplete.ts
var import_express7 = require("express");

// server/utils/languageDetector.ts
function detectLanguage(text) {
  if (/[\u0600-\u06FF]/.test(text)) {
    return "fa";
  }
  if (/[\u0400-\u04FF]/.test(text)) {
    return "ru";
  }
  return "en";
}
function levenshteinDistance(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

// server/services/AutocompleteService.ts
var AutocompleteService = class {
  static async searchCelebrity(query) {
    if (!query || query.length < 2) return [];
    try {
      const lang = detectLanguage(query);
      const searchUrl = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(query)}&language=${lang}&uselang=${lang}&format=json&limit=15`;
      const searchReq = await fetch(searchUrl);
      const searchData = await searchReq.json();
      if (!searchData.search || searchData.search.length === 0) {
        return [];
      }
      const results = [];
      const entities = searchData.search.map((s) => s.id).join("|");
      const propsUrl = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${entities}&props=claims&format=json`;
      const propsReq = await fetch(propsUrl);
      const propsData = await propsReq.json();
      for (const item of searchData.search) {
        const entityId = item.id;
        const claims = propsData.entities[entityId]?.claims;
        if (!claims) continue;
        let isHuman = false;
        if (claims.P31) {
          for (const p31 of claims.P31) {
            if (p31.mainsnak?.datavalue?.value?.id === "Q5") isHuman = true;
          }
        }
        if (!isHuman && !claims.P569) continue;
        let dobStr = "";
        if (claims.P569 && claims.P569[0]?.mainsnak?.datavalue?.value?.time) {
          const timeStr = claims.P569[0].mainsnak.datavalue.value.time;
          const match = timeStr.match(/\+?(-?\d{4}-\d{2}-\d{2})/);
          if (match) dobStr = match[1];
        } else {
          continue;
        }
        let imageUrl = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80";
        if (claims.P18 && claims.P18[0]?.mainsnak?.datavalue?.value) {
          const fileName = claims.P18[0].mainsnak.datavalue.value.replace(/ /g, "_");
          imageUrl = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}?width=400`;
        }
        results.push({
          id: entityId,
          name: item.label,
          description: item.description,
          dob: dobStr,
          image: imageUrl
        });
        if (results.length >= 6) break;
      }
      results.sort((a, b) => {
        const distA = levenshteinDistance(query.toLowerCase(), a.name.toLowerCase());
        const distB = levenshteinDistance(query.toLowerCase(), b.name.toLowerCase());
        return distA - distB;
      });
      return results;
    } catch (error) {
      console.error("Autocomplete search error:", error);
      return [];
    }
  }
};

// server/api/autocomplete.ts
var autocompleteRouter = (0, import_express7.Router)();
autocompleteRouter.post("/celebrity", async (req, res) => {
  const { query } = req.body;
  if (!query) {
    return res.json({ results: [] });
  }
  const results = await AutocompleteService.searchCelebrity(query);
  res.json({ results });
});

// server/api/tokens.ts
var import_express8 = require("express");

// server/services/TokenService.ts
var TokenService = class {
  static {
    // In-memory ledger for prototype
    this.ledger = [];
  }
  static {
    this.balances = {};
  }
  static getBalance(userId) {
    return this.balances[userId] ?? 150;
  }
  static getLedger(userId) {
    return this.ledger.filter((tx) => tx.userId === userId).sort((a, b) => b.createdAt - a.createdAt);
  }
  static addTransaction(userId, amount, reason, sourceType) {
    const tx = {
      id: Math.random().toString(36).substring(2, 9),
      userId,
      amount,
      reason,
      sourceType,
      createdAt: Date.now()
    };
    this.ledger.push(tx);
    this.balances[userId] = this.getBalance(userId) + amount;
    return tx;
  }
  // 1. Welcome/Onboarding Bonus
  static processOnboarding(userId) {
    const hasOnboarded = this.ledger.some((t) => t.userId === userId && t.sourceType === "onboarding");
    if (hasOnboarded) throw new Error("User already onboarded");
    return this.addTransaction(userId, 2, "Welcome to Astra Matcher (Oracle Onboarding)", "onboarding");
  }
  // 2. Referral System
  static processReferralInvite(inviterId, inviteeId) {
    this.addTransaction(inviterId, 5, `Referral bonus for inviting user ${inviteeId}`, "referral_invite");
    this.processOnboarding(inviteeId);
  }
  static processReferralPurchase(inviterId, purchaseAmountUsd) {
    const bonusTokens = Math.floor(purchaseAmountUsd);
    if (bonusTokens > 0) {
      this.addTransaction(inviterId, bonusTokens, "Revenue share from referral purchase", "referral_purchase");
    }
  }
  // 3. YouTube Content Mining
  static evaluateYouTubeContent(userId, views) {
    const base = Math.floor(Math.random() * 51) + 100;
    const performanceBonus = Math.floor(views / 1e3) * 10;
    const total = base + performanceBonus;
    return this.addTransaction(userId, total, `YouTube Content Mining (${views} views)`, "youtube_mining");
  }
  // 4. Short-Form Video Mining
  static evaluateShortForm(userId, views) {
    let total = 20;
    if (views >= 1e4) {
      total += 100;
    }
    return this.addTransaction(userId, total, `Short Form Content Mining (${views} views)`, "short_form_mining");
  }
  // 5. Quick Social Sharing
  static processSocialShare(userId) {
    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1e3;
    const recentShares = this.ledger.filter((t) => t.userId === userId && t.sourceType === "social_share" && t.createdAt > oneWeekAgo);
    if (recentShares.length >= 3) {
      throw new Error("Weekly social share limit reached (max 3 per week).");
    }
    return this.addTransaction(userId, 1, "Social share reward (Twitter/IG Story)", "social_share");
  }
};

// server/api/tokens.ts
var tokenRouter = (0, import_express8.Router)();
var getUserId = (req) => {
  return req.headers["x-user-id"] || req.body.userId || "guest_user";
};
tokenRouter.get("/balance", (req, res) => {
  const userId = getUserId(req);
  const balance = TokenService.getBalance(userId);
  res.json({ balance });
});
tokenRouter.get("/ledger", (req, res) => {
  const userId = getUserId(req);
  const ledger = TokenService.getLedger(userId);
  res.json({ ledger });
});
tokenRouter.post("/onboard", (req, res) => {
  const userId = getUserId(req);
  try {
    const tx = TokenService.processOnboarding(userId);
    res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
tokenRouter.post("/referral/invite", (req, res) => {
  const { inviterId, inviteeId } = req.body;
  if (!inviterId || !inviteeId) return res.status(400).json({ error: "Missing inviterId or inviteeId" });
  try {
    TokenService.processReferralInvite(inviterId, inviteeId);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
tokenRouter.post("/referral/purchase", (req, res) => {
  const { inviterId, purchaseAmountUsd } = req.body;
  if (!inviterId || !purchaseAmountUsd) return res.status(400).json({ error: "Missing inviterId or purchaseAmountUsd" });
  try {
    TokenService.processReferralPurchase(inviterId, purchaseAmountUsd);
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
tokenRouter.post("/mine/youtube", (req, res) => {
  const userId = getUserId(req);
  const { views } = req.body;
  if (views === void 0) return res.status(400).json({ error: "Missing views" });
  try {
    const tx = TokenService.evaluateYouTubeContent(userId, views);
    res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
tokenRouter.post("/mine/shortform", (req, res) => {
  const userId = getUserId(req);
  const { views } = req.body;
  if (views === void 0) return res.status(400).json({ error: "Missing views" });
  try {
    const tx = TokenService.evaluateShortForm(userId, views);
    res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
tokenRouter.post("/share", (req, res) => {
  const userId = getUserId(req);
  try {
    const tx = TokenService.processSocialShare(userId);
    res.json({ success: true, transaction: tx, balance: TokenService.getBalance(userId) });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// server/api/win-win.ts
var import_express9 = require("express");
var winWinRouter = (0, import_express9.Router)();
var dailyLimits = /* @__PURE__ */ new Map();
var MAX_DAILY_QUESTIONS = 3;
var TOKEN_REWARD_PER_ANSWER = 5;
var TWO_HOURS_MS = 5 * 1e3;
winWinRouter.get("/next", async (req, res) => {
  const lang = req.query.lang || "en";
  const userId = req.query.userId || "anonymous";
  const actualUserId = userId || "anonymous";
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  let userLimit = dailyLimits.get(actualUserId);
  if (userLimit && userLimit.date === today) {
    if (userLimit.count >= MAX_DAILY_QUESTIONS) {
      return res.status(429).json({ message: "Daily limit reached for Win-Win.", next_available_in_ms: -1 });
    }
    const timeSinceLast = Date.now() - userLimit.last_answer_timestamp;
    if (timeSinceLast < TWO_HOURS_MS) {
      return res.status(429).json({
        message: "You must wait 2 hours between questions.",
        next_available_in_ms: TWO_HOURS_MS - timeSinceLast
      });
    }
  }
  const userLogs = await coreDB.getCattellLogs(actualUserId);
  const question = getNextCattellQuestion(userLogs, lang);
  if (!question) {
    return res.json({ message: "All questions completed" });
  }
  res.json({ question });
});
winWinRouter.post("/submit", async (req, res) => {
  const {
    userId,
    question_core_id,
    variant_id,
    selected_score,
    response_latency_ms,
    device_battery_pct,
    interaction_context
  } = req.body;
  if (interaction_context !== "Win_Win_Daily_Quest") {
    return res.status(400).json({ error: "Invalid interaction context" });
  }
  const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
  const actualUserId = userId || "anonymous";
  let userLimit = dailyLimits.get(actualUserId);
  if (!userLimit || userLimit.date !== today) {
    userLimit = { count: 0, date: today, last_answer_timestamp: 0 };
  }
  if (userLimit.count >= MAX_DAILY_QUESTIONS) {
    return res.status(429).json({ error: "Daily maximum of questions reached." });
  }
  const timeSinceLast = Date.now() - userLimit.last_answer_timestamp;
  if (userLimit.count > 0 && timeSinceLast < TWO_HOURS_MS) {
    return res.status(429).json({ error: "You must wait 2 hours between questions." });
  }
  const logEntry = {
    id: Date.now().toString(),
    global_user_id: actualUserId,
    question_id: question_core_id,
    variant_id,
    selected_score: Number(selected_score),
    response_latency_ms: Number(response_latency_ms),
    device_battery_pct: Number(device_battery_pct),
    interaction_context,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  };
  await coreDB.insertCattellLog(logEntry);
  const allUserLogs = await coreDB.getCattellLogs(actualUserId);
  const consistencyReport = calculate_consistency_score(question_core_id, allUserLogs);
  userLimit.count += 1;
  userLimit.last_answer_timestamp = Date.now();
  dailyLimits.set(actualUserId, userLimit);
  TokenService.addTransaction(actualUserId, TOKEN_REWARD_PER_ANSWER, "Aura Calibration", "onboarding");
  res.json({
    success: true,
    questions_answered_today: userLimit.count,
    daily_limit: MAX_DAILY_QUESTIONS,
    rewarded_tokens: TOKEN_REWARD_PER_ANSWER,
    consistency_score: consistencyReport.score,
    fraud_alert: consistencyReport.alert
  });
});

// server/api/chat.ts
var import_express10 = require("express");
var chatRouter = (0, import_express10.Router)();
chatRouter.post("/message", async (req, res) => {
  const { userId, message, lang = "en" } = req.body;
  const actualUserId = userId || "anonymous";
  const userLogs = await coreDB.getCattellLogs(actualUserId);
  const nextQuestion = getNextCattellQuestion(userLogs, lang);
  const isFa = lang.startsWith("fa") || /[\u0600-\u06FF]/.test(message);
  let aiResponse = "";
  let injectedQuestion = null;
  const timeToAsk = Math.random() < 0.3;
  if (timeToAsk && nextQuestion) {
    if (isFa) {
      aiResponse = `\u06A9\u0627\u0645\u0644\u0627\u064B \u0645\u062A\u0648\u062C\u0647\u0645 \u0686\u06CC \u0645\u06CC\u200C\u06AF\u06CC. \u0627\u06CC\u0646 \u062D\u0631\u0641\u062A \u0645\u0646 \u0631\u0648 \u06A9\u0646\u062C\u06A9\u0627\u0648 \u06A9\u0631\u062F \u062A\u0627 \u0628\u06CC\u0634\u062A\u0631 \u062F\u0631\u0628\u0627\u0631\u0647 \u0634\u062E\u0635\u06CC\u062A\u062A \u0628\u062F\u0648\u0646\u0645. \u0646\u0638\u0631 \u062A\u0648 \u062F\u0631 \u0645\u0648\u0631\u062F \u0627\u06CC\u0646 \u0686\u06CC\u0647\u061F`;
    } else {
      aiResponse = `I completely understand where you're coming from. It actually makes me curious about your personality. What do you think about this?`;
    }
    injectedQuestion = nextQuestion;
  } else {
    if (isFa) {
      aiResponse = `\u0686\u0647 \u062C\u0627\u0644\u0628! \u062F\u0648\u0633\u062A \u062F\u0627\u0631\u06CC \u0628\u06CC\u0634\u062A\u0631 \u062F\u0631 \u0627\u06CC\u0646 \u0628\u0627\u0631\u0647 \u0635\u062D\u0628\u062A \u06A9\u0646\u06CC\u0645\u061F`;
    } else {
      aiResponse = `That's fascinating! Care to tell me more about it?`;
    }
  }
  res.json({
    response: aiResponse,
    question: injectedQuestion
    // The UI would render this as a quick-reply or selection box inline
  });
});

// server/api/notifications.ts
var import_express11 = require("express");
var notificationsRouter = (0, import_express11.Router)();
notificationsRouter.get("/", async (req, res) => {
  const userId = req.query.userId;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }
  const db = getDb();
  if (db) {
    try {
      const result = await db.query(
        "SELECT profile_data FROM global_social_profiles WHERE global_user_id = $1",
        [userId]
      );
      const notifications = [
        {
          id: "1",
          title: "Welcome to AstralMatcher!",
          body: "Your cosmic journey begins. Update your profile to get more matches.",
          type: "system",
          read: false,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        }
      ];
      return res.json({ notifications });
    } catch (e) {
      console.error("Notifications Error:", e);
      return res.status(500).json({ error: "Database error" });
    }
  }
  res.json({ notifications: [] });
});
notificationsRouter.post("/read", async (req, res) => {
  const { userId, notificationId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }
  const db = getDb();
  if (db) {
    try {
      await db.query("SELECT 1");
    } catch (e) {
      return res.status(500).json({ error: "Database error" });
    }
  }
  res.json({ success: true });
});
notificationsRouter.post("/read-all", async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    return res.status(400).json({ error: "Missing userId" });
  }
  res.json({ success: true });
});

// server/api/ad-oracle.ts
var import_express12 = require("express");
var import_genai4 = require("@google/genai");
var adOracleRouter = (0, import_express12.Router)();
var ai = null;
function getAi() {
  if (!ai && process.env.GEMINI_API_KEY) {
    ai = new import_genai4.GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return ai;
}
var mockRotationCounter = 0;
adOracleRouter.post("/", async (req, res) => {
  try {
    let { userState } = req.body;
    mockRotationCounter++;
    const cycle = mockRotationCounter % 3;
    if (!userState || Object.keys(userState).length <= 1) {
      if (cycle === 0) {
        userState = { activeStoreRecommendation: "Crystal Ball Reader 3000" };
      } else if (cycle === 1) {
        userState = { activePaidAds: ["Cosmic Dating App", "Star-Map Generator"] };
      } else {
        userState = { activeCrossPromos: ["Calisthenics App", "Diet Tracker"] };
      }
    }
    const prompt = `You are the Ad-Routing Oracle for our ecosystem. Based on the user's current session, state, and internal system events, you must decide what to display on the sticky Bottom Banner (AdBanner).

Rules:
1. If the user state shows an active recommendation from our AI (e.g., matching a product in the store like Crystal Ball Reader), set banner_type to "STORE_RECOMMENDATION" with Priority 1. Return it with orange or gold colors.
2. If no store recommendation is triggering, check the active paid ads array. If a valid ad exists, return "PAID_AD" with Priority 2. Return it with green or cyan colors.
3. Default Fallback: If none of the above are active, return "CROSS_PROMO" with Priority 3, featuring one of our other portfolio apps (e.g., Calisthenics App). Return it with purple or blue colors.

Make sure the "title" is catchy, and "expires_in_seconds" is 5 so we can rotate quickly.

User State: ${JSON.stringify(userState || {})}
`;
    const aiClient = getAi();
    if (!aiClient) {
      return res.json({ success: true, ad: { title: "Cosmic Ad", message: "Discover the stars with Astral.", tokenReward: 5 } });
    }
    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai4.Type.OBJECT,
          properties: {
            banner_type: {
              type: import_genai4.Type.STRING,
              description: "Must be STORE_RECOMMENDATION, PAID_AD, or CROSS_PROMO"
            },
            priority: {
              type: import_genai4.Type.NUMBER,
              description: "1 to 3"
            },
            content: {
              type: import_genai4.Type.OBJECT,
              properties: {
                title: { type: import_genai4.Type.STRING },
                cta_link: { type: import_genai4.Type.STRING },
                style: {
                  type: import_genai4.Type.OBJECT,
                  properties: {
                    bg_color: { type: import_genai4.Type.STRING },
                    text_color: { type: import_genai4.Type.STRING },
                    animation_effect: { type: import_genai4.Type.STRING }
                  }
                }
              }
            },
            expires_in_seconds: { type: import_genai4.Type.NUMBER }
          },
          required: ["banner_type", "priority", "content", "expires_in_seconds"]
        }
      }
    });
    const text = response.text || "{}";
    const data = JSON.parse(text);
    data.expires_in_seconds = 8;
    res.json(data);
  } catch (error) {
    const isRateLimit = error?.status === 429 || error?.message?.includes("429") || error?.message?.includes("Quota exceeded");
    if (error?.status !== 503 && !isRateLimit) {
      console.error("Ad Oracle Error:", error?.message || error);
    }
    mockRotationCounter++;
    const cycle = mockRotationCounter % 3;
    const fallbacks = [
      {
        banner_type: "STORE_RECOMMENDATION",
        priority: 1,
        expires_in_seconds: 8,
        content: { title: "\u2728 50% OFF Crystal Ball Reader", cta_link: "https://store", style: { bg_color: "#b45309", text_color: "#ffffff", animation_effect: "subtle-pulse" } }
      },
      {
        banner_type: "PAID_AD",
        priority: 2,
        expires_in_seconds: 8,
        content: { title: "\u{1F31F} Try Cosmic Dating App", cta_link: "https://ad", style: { bg_color: "#0f766e", text_color: "#ffffff", animation_effect: "none" } }
      },
      {
        banner_type: "CROSS_PROMO",
        priority: 3,
        expires_in_seconds: 8,
        content: { title: "\u{1F3CB}\uFE0F Try Calisthenics App", cta_link: "https://cross", style: { bg_color: "#4c1d95", text_color: "#ffffff", animation_effect: "subtle-pulse" } }
      }
    ];
    res.json(fallbacks[cycle]);
  }
});

// server/api/solana.ts
var import_express13 = require("express");
var import_web3 = require("@solana/web3.js");
var import_pay = require("@solana/pay");
var import_bignumber = __toESM(require("bignumber.js"));
var solanaRouter = (0, import_express13.Router)();
var USDC_MINT_ADDRESS = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
var SOL_PRICE_USD = 150;
function getMerchantWallet() {
  const wallet = process.env.MERCHANT_WALLET;
  if (!wallet) throw new Error("MERCHANT_WALLET is not configured");
  return new import_web3.PublicKey(wallet);
}
function getConnection() {
  const endpoint = process.env.SOLANA_RPC || "https://api.mainnet-beta.solana.com";
  return new import_web3.Connection(endpoint, "confirmed");
}
function getSplTokenForType(tokenType) {
  if (tokenType === "USDC") return new import_web3.PublicKey(USDC_MINT_ADDRESS);
  if (tokenType === "SOL") return void 0;
  if (tokenType === "ARP_CASH") {
    const mint = process.env.ARP_CASH_MINT;
    if (!mint || mint.includes("placeholder")) return "NOT_READY";
    try {
      return new import_web3.PublicKey(mint);
    } catch {
      return "NOT_READY";
    }
  }
  if (tokenType === "ARP_GOLD") {
    const mint = process.env.ARP_GOLD_MINT;
    if (!mint || mint.includes("placeholder")) return "NOT_READY";
    try {
      return new import_web3.PublicKey(mint);
    } catch {
      return "NOT_READY";
    }
  }
  throw new Error("Invalid token type");
}
solanaRouter.post("/create-tx", async (req, res) => {
  try {
    const { userId, amountInUSD, tokenType } = req.body;
    if (!userId || !amountInUSD || !tokenType) {
      return res.status(400).json({ error: "Missing required parameters" });
    }
    const splTokenResult = getSplTokenForType(tokenType);
    if (splTokenResult === "NOT_READY") {
      return res.status(400).json({
        warning: "ARPAPED Token Pool is initializing on-chain. Please use USDC/SOL for now."
      });
    }
    const splToken = splTokenResult;
    const recipient = getMerchantWallet();
    const reference = import_web3.Keypair.generate().publicKey;
    let amount;
    if (tokenType === "SOL") {
      amount = new import_bignumber.default(amountInUSD).dividedBy(SOL_PRICE_USD);
    } else if (tokenType === "ARP_GOLD") {
      amount = new import_bignumber.default(amountInUSD).dividedBy(SOL_PRICE_USD);
    } else {
      amount = new import_bignumber.default(amountInUSD);
    }
    const label = "Vessel App Stardust";
    const message = `Top up for user ${userId}`;
    const url = (0, import_pay.encodeURL)({
      recipient,
      amount,
      splToken,
      reference,
      label,
      message
    });
    res.json({
      url: url.toString(),
      reference: reference.toBase58()
    });
  } catch (error) {
    console.error("Error creating Solana Pay TX:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});
solanaRouter.post("/verify-tx", async (req, res) => {
  try {
    const { reference, tokenType, amountInUSD, userId } = req.body;
    if (!reference || !tokenType || !amountInUSD || !userId) {
      return res.status(400).json({ error: "Missing required parameters" });
    }
    const splTokenResult = getSplTokenForType(tokenType);
    if (splTokenResult === "NOT_READY") {
      return res.status(400).json({ error: "Token not configured" });
    }
    const splToken = splTokenResult;
    const recipient = getMerchantWallet();
    const referenceKey = new import_web3.PublicKey(reference);
    const connection = getConnection();
    const signatureInfo = await (0, import_pay.findReference)(connection, referenceKey, { finality: "confirmed" });
    let amount;
    if (tokenType === "SOL" || tokenType === "ARP_GOLD") {
      amount = new import_bignumber.default(amountInUSD).dividedBy(SOL_PRICE_USD);
    } else {
      amount = new import_bignumber.default(amountInUSD);
    }
    await (0, import_pay.validateTransfer)(
      connection,
      signatureInfo.signature,
      {
        recipient,
        amount,
        splToken,
        reference: referenceKey
      },
      { commitment: "confirmed" }
    );
    res.json({ success: true, message: "Payment verified successfully" });
  } catch (error) {
    console.error("Error verifying Solana Pay RX:", error);
    res.status(400).json({ error: error.message || "Verification failed" });
  }
});

// server/api/store.ts
var import_express14 = require("express");
var storeRouter = (0, import_express14.Router)();
var STORE_PACKAGES = [
  {
    id: "pack_1",
    amount: 5,
    bonus: 0,
    priceValue: 5,
    priceLabel: "$5.00",
    title: "ARP Cash Starter Pack",
    description: "Get started with fundamental ecosystem balance.",
    popular: false,
    tokenType: "ARP_CASH"
  },
  {
    id: "pack_2",
    amount: 50,
    bonus: 0,
    priceValue: 50,
    priceLabel: "$50.00",
    title: "ARP Cash Alpha Pack",
    description: "Advanced ecosystem participation limits.",
    popular: false,
    tokenType: "ARP_CASH"
  },
  {
    id: "pack_3",
    amount: 2.5,
    bonus: 0,
    priceValue: 5,
    priceLabel: "$5.00",
    title: "ARPG Secure Pack",
    description: "Entry level ARPG accumulation.",
    popular: false,
    tokenType: "ARP_GOLD"
  },
  {
    id: "pack_4",
    amount: 25,
    bonus: 5,
    priceValue: 50,
    priceLabel: "$50.00",
    title: "ARPG Premium Pack",
    description: "Best value for massive cosmic testing and ecosystem participation.",
    popular: true,
    tokenType: "ARP_GOLD"
  }
];
storeRouter.get("/products", (req, res) => {
  res.json({ products: STORE_PACKAGES });
});

// server/api/index.ts
var apiRouter = (0, import_express15.Router)();
apiRouter.use("/tarot", tarotRouter);
apiRouter.use("/chart", chartRouter);
apiRouter.use("/oracle", oracleRouter);
apiRouter.use("/cosmos/crush", crushRouter);
apiRouter.use("/autocomplete", autocompleteRouter);
apiRouter.use("/tokens", tokenRouter);
apiRouter.use("/win-win", winWinRouter);
apiRouter.use("/chat", chatRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/ad-oracle", adOracleRouter);
apiRouter.use("/solana", solanaRouter);
apiRouter.use("/store", storeRouter);
apiRouter.use("/", authRouter);
apiRouter.use("/", socialRouter);

// server.ts
async function startServer() {
  const app = (0, import_express16.default)();
  const PORT = 3e3;
  await initDatabase();
  app.use(import_express16.default.json());
  app.use("/api", apiRouter);
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path2.default.join(process.cwd(), "dist");
    app.use(import_express16.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path2.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
startServer();
