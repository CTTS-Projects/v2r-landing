/**
 * The hero "vision prompt" maps a user's sentence to a mood.
 * A mood recolours the hero orb and the portal world, and supplies the
 * scene details shown on the preview card. This runs on the client as a
 * keyword matcher; swap matchMood() for a real model call when one exists.
 */

export type Mood = {
  id: string;
  name: string;
  environment: string;
  soundscape: string;
  light: string;
  /** highlight, mid, deep */
  colors: [string, string, string];
  keywords: string[];
};

export const MOODS: Mood[] = [
  {
    id: "dawn",
    name: "First Light",
    environment: "Open horizon at sunrise",
    soundscape: "Low drone, distant birdsong",
    light: "Warm amber, long shadows",
    colors: ["#F0A46E", "#7B5FA0", "#1C1320"],
    keywords: [],
  },
  {
    id: "tide",
    name: "Tidal Horizon",
    environment: "A shoreline that goes on forever",
    soundscape: "Slow surf, breath-paced swells",
    light: "Cool aqua, silver haze",
    colors: ["#86D4C8", "#2D5E8C", "#0A1622"],
    keywords: ["ocean", "sea", "beach", "water", "wave", "surf", "swim", "lake", "river", "island", "shore", "coast", "boat", "sail"],
  },
  {
    id: "summit",
    name: "Summit Air",
    environment: "High ridge above the treeline",
    soundscape: "Wind, pine, open space",
    light: "Clear green-gold daylight",
    colors: ["#C2D19A", "#4C6E55", "#0D1610"],
    keywords: ["forest", "mountain", "hike", "climb", "summit", "tree", "nature", "garden", "trail", "peak", "green", "walk", "park", "valley"],
  },
  {
    id: "stage",
    name: "The Big Room",
    environment: "A full auditorium, lights up",
    soundscape: "Crowd hush, then applause",
    light: "Gold spotlight, deep plum",
    colors: ["#F2C47A", "#7E3A5F", "#160C15"],
    keywords: ["stage", "speak", "speech", "keynote", "lead", "leader", "team", "launch", "company", "business", "award", "pitch", "investor", "present", "ceo", "career", "promotion", "boardroom", "thousands", "audience", "confidence", "confident"],
  },
  {
    id: "home",
    name: "Golden Hour Home",
    environment: "Your own home, late afternoon",
    soundscape: "Kettle, soft laughter, rain on glass",
    light: "Rose-gold, window light",
    colors: ["#F4B59C", "#A3566B", "#1A0F13"],
    keywords: ["home", "house", "family", "kids", "children", "love", "partner", "wedding", "morning", "kitchen", "garden", "built", "parents", "baby", "friends"],
  },
  {
    id: "night",
    name: "Night Signal",
    environment: "A skyline under clear stars",
    soundscape: "City hum, synth pads",
    light: "Indigo, electric violet",
    colors: ["#A3AEFF", "#4B3C93", "#0A0A1B"],
    keywords: ["city", "night", "star", "stars", "space", "future", "tech", "technology", "build", "code", "startup", "dream", "skyline", "galaxy", "moon"],
  },
  {
    id: "stride",
    name: "Final Stretch",
    environment: "The last hundred metres",
    soundscape: "Heartbeat, footsteps, roar",
    light: "Hot ember, late sun",
    colors: ["#FF8E5E", "#8E3030", "#150A08"],
    keywords: ["run", "race", "marathon", "finish", "athlete", "gym", "fit", "fitness", "strong", "strength", "win", "medal", "sport", "match", "train", "weight", "health", "healthy"],
  },
  {
    id: "still",
    name: "Still Mind",
    environment: "A quiet room made of light",
    soundscape: "Singing bowl, slow breath",
    light: "Soft lavender, no edges",
    colors: ["#D8D0F2", "#6B6AA2", "#0E0D19"],
    keywords: ["calm", "peace", "peaceful", "meditate", "meditation", "breathe", "breath", "stillness", "still", "quiet", "relax", "anxiety", "sleep", "mindful", "gratitude", "clarity", "clear-headed", "unhurried", "rest"],
  },
];

export const DEFAULT_MOOD = MOODS[0];

export function matchMood(text: string): Mood {
  const words = text.toLowerCase().replace(/[^a-z\s-]/g, " ").split(/\s+/).filter(Boolean);
  if (!words.length) return DEFAULT_MOOD;
  let best = DEFAULT_MOOD;
  let bestScore = 0;
  for (const mood of MOODS) {
    let score = 0;
    for (const w of words) {
      for (const k of mood.keywords) {
        if (w === k) score += 2;
        else if (w.length > 3 && (w.startsWith(k) || k.startsWith(w))) score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = mood;
    }
  }
  return best;
}

export function hexToRgb01(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Deterministic PRNG so server and client render identical "random" geometry. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
