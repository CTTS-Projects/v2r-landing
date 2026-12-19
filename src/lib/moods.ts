/**
 * The hero "vision prompt" maps a user's sentence to a mood.
 * A mood recolours the hero headline, the portal world, and supplies the
 * scene details shown on the preview card. This runs on the client as a
 * keyword matcher; swap matchMood() for a real model call when one exists.
 */

import { BLUES } from "./brand";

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
    light: "Pale blue sky, white sun",
    colors: [BLUES.sky, BLUES.cornflower, BLUES.sapphire],
    keywords: [],
  },
  {
    id: "tide",
    name: "Tidal Horizon",
    environment: "A shoreline that goes on forever",
    soundscape: "Slow surf, breath-paced swells",
    light: "Ocean blue, white surf",
    colors: [BLUES.powder, BLUES.azure, BLUES.royal],
    keywords: ["ocean", "sea", "beach", "water", "wave", "surf", "swim", "lake", "river", "island", "shore", "coast", "boat", "sail"],
  },
  {
    id: "summit",
    name: "Summit Air",
    environment: "High ridge above the treeline",
    soundscape: "Wind, pine, open space",
    light: "Cold blue air, snow-white peaks",
    colors: [BLUES.ice, BLUES.cornflower, BLUES.navy],
    keywords: ["forest", "mountain", "hike", "climb", "summit", "tree", "nature", "garden", "trail", "peak", "green", "walk", "park", "valley"],
  },
  {
    id: "stage",
    name: "The Big Room",
    environment: "A full auditorium, lights up",
    soundscape: "Crowd hush, then applause",
    light: "White spotlight, deep blue hall",
    colors: [BLUES.ice, BLUES.cobalt, BLUES.midnight],
    keywords: ["stage", "speak", "speech", "keynote", "lead", "leader", "team", "launch", "company", "business", "award", "pitch", "investor", "present", "ceo", "career", "promotion", "boardroom", "thousands", "audience", "confidence", "confident"],
  },
  {
    id: "home",
    name: "Golden Hour Home",
    environment: "Your own home, late afternoon",
    soundscape: "Kettle, soft laughter, rain on glass",
    light: "Soft white light, dusk blue",
    colors: [BLUES.powder, BLUES.cornflower, BLUES.royal],
    keywords: ["home", "house", "family", "kids", "children", "love", "partner", "wedding", "morning", "kitchen", "garden", "built", "parents", "baby", "friends"],
  },
  {
    id: "night",
    name: "Night Signal",
    environment: "A skyline under clear stars",
    soundscape: "City hum, synth pads",
    light: "Deep cobalt, starlight",
    colors: [BLUES.azure, BLUES.cobalt, BLUES.midnight],
    keywords: ["city", "night", "star", "stars", "space", "future", "tech", "technology", "build", "code", "startup", "dream", "skyline", "galaxy", "moon"],
  },
  {
    id: "stride",
    name: "Final Stretch",
    environment: "The last hundred metres",
    soundscape: "Heartbeat, footsteps, roar",
    light: "Bright cobalt, white streaks",
    colors: [BLUES.sky, BLUES.cobalt, BLUES.royal],
    keywords: ["run", "race", "marathon", "finish", "athlete", "gym", "fit", "fitness", "strong", "strength", "win", "medal", "sport", "match", "train", "weight", "health", "healthy"],
  },
  {
    id: "still",
    name: "Still Mind",
    environment: "A quiet room made of light",
    soundscape: "Singing bowl, slow breath",
    light: "Pale ice, no edges",
    colors: [BLUES.ice, BLUES.azure, BLUES.sapphire],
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
