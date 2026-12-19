/**
 * All site copy lives here so it can be edited without touching components.
 * The home page carries one idea per section; detail belongs on /platform and /about.
 * Spelling: British English (visualise, personalised, organisations).
 */

import type { StaticImageData } from "next/image";
import vrRedShirt from "@/assets/future/vr-red-shirt.jpg";
import vrAndroid from "@/assets/future/vr-android.jpg";
import vrWarmLight from "@/assets/future/vr-warm-light.jpg";
import vrYoungLearner from "@/assets/future/vr-young-learner.jpg";
import vrReachingOut from "@/assets/future/vr-reaching-out.jpg";
import vrStudio from "@/assets/future/vr-studio.jpg";

export const site = {
  name: "Vision to Reality",
  short: "V2R",
  tagline: "Turn imagination into experience.",
  description:
    "Vision to Reality is an AI-powered personal transformation platform. Describe a goal, a dream or a meditative intention, step inside it in immersive virtual reality, and let personalised AI coaching move you toward it.",
  url: "https://vision2realityglobe.com",
  // Taken from the previous site. Confirm this is the inbox you want public.
  contactEmail: "support@vision2reality.com",
  poweredBy: "GO Global Ecosystem",
};

export const nav = [
  { label: "How it works", href: "/#journey" },
  { label: "Platform", href: "/platform" },
  { label: "Who it’s for", href: "/platform#audiences" },
  { label: "About", href: "/about" },
];

export const hero = {
  /** The headline rolls through these: "Turn … into experience." The first is the one search engines and screen readers get. */
  words: ["imagination", "ambition", "intention", "a thought"],
  body: "Describe a goal in one sentence. We turn it into an immersive world you can step inside.",
  suggestions: [
    "Leading my team with calm confidence",
    "Crossing the finish line of my first marathon",
    "A quiet morning in the home I built",
    "Ten minutes of stillness by the ocean",
    "Launching my company on a stage in front of thousands",
    "Walking through a forest, clear-headed and unhurried",
  ],
};

export const problem = {
  kicker: "The gap",
  statement: [
    "Most",
    "people",
    "don’t",
    "fail",
    "to",
    "change",
    "their",
    "lives",
    "because",
    "they",
    "lack",
    "ambition.",
    "They",
    "fail",
    "because",
    "their",
    "goals",
    "stay",
    "*abstract.*",
  ],
};

export const journey = [
  {
    n: "01",
    title: "Imagine",
    headline: "Say what you want to see.",
    body: "Describe a goal, a dream or a moment of calm in one sentence. No headset needed to start.",
  },
  {
    n: "02",
    title: "Visualise",
    headline: "AI builds your world.",
    body: "AI turns your words into a scene with its own place, light and sound.",
  },
  {
    n: "03",
    title: "Step inside",
    headline: "See it. Feel it.",
    body: "Enter it in virtual reality, until the outcome starts to feel familiar.",
  },
  {
    n: "04",
    title: "Align",
    headline: "Become who it requires.",
    body: "Personalised AI coaching works on the patterns that hold you back.",
  },
  {
    n: "05",
    title: "Reinforce",
    headline: "Repeat until it’s real.",
    body: "Short daily sessions and habit tracking make the change last.",
  },
];

export type FutureShot = {
  image: StaticImageData;
  alt: string;
  caption: string;
  /** object-position for the 4:5 crop every card uses */
  focus: string;
  credit: { name: string; url: string };
};

/**
 * Photos are from Unsplash, free under the Unsplash License (no attribution required,
 * credited anyway). They show people and an android using VR, not V2R customers,
 * so captions describe what V2R enables rather than quoting anyone.
 */
export const future = {
  eyebrow: "Already here",
  body: "Virtual reality has reached homes, classrooms and boardrooms. We use it to build your future.",
  shots: [
    {
      image: vrRedShirt,
      alt: "A man in a red shirt wearing a VR headset, standing barefoot on a wooden platform against a misty sky",
      caption: "Rehearse the moment before it arrives.",
      focus: "50% 30%",
      credit: { name: "Godfred Kwakye", url: "https://unsplash.com/photos/a-man-wearing-a-vr-headset-stands-on-a-platform--6aWXUlX7h0" },
    },
    {
      image: vrAndroid,
      alt: "An android-style head wearing a virtual reality headset",
      caption: "Human intention, machine intelligence.",
      focus: "34% 50%",
      credit: { name: "Liam Charmer", url: "https://unsplash.com/photos/black-and-gray-robot-with-goggles-UzsTbtEZh0U" },
    },
    {
      image: vrYoungLearner,
      alt: "A boy wearing a glowing VR headset at home",
      caption: "The next generation learns by stepping inside.",
      focus: "74% 50%",
      credit: { name: "Jessica Lewis", url: "https://unsplash.com/photos/boy-wearing-black-and-white-vr-headset-DeyfdybVQhA" },
    },
    {
      image: vrStudio,
      alt: "A woman in a creative studio using a VR headset at her desk, sticky notes in the foreground",
      caption: "Teams rehearse tomorrow’s decisions today.",
      focus: "92% 50%",
      credit: { name: "Vitaly Gariev", url: "https://unsplash.com/photos/woman-explores-virtual-reality-with-hands-outstretched-XijVhfWmLz0" },
    },
  ] satisfies FutureShot[],
};

/** The photos that open the Platform and About pages. */
export const pagePhotos = {
  platform: {
    image: vrReachingOut,
    alt: "A young woman in a VR headset reaching out with both hands",
    caption: "Ambition you can reach out and touch.",
    focus: "45% 50%",
    credit: { name: "Vitaly Gariev", url: "https://unsplash.com/photos/young-woman-wearing-vr-headset-and-reaching-out-f0BJ6TXXtuM" },
  },
  about: {
    image: vrWarmLight,
    alt: "A woman wearing a VR headset and headphones, lit in warm orange light",
    caption: "Feel it in the first person.",
    focus: "61% 50%",
    credit: { name: "Nicolas Arnold", url: "https://unsplash.com/photos/a-woman-wearing-a-pair-of-virtual-glasses--hcfzUuQ3uw" },
  },
} satisfies Record<string, FutureShot>;

export const pillars = [
  {
    title: "Personalised AI coaching",
    tag: "Coaching",
    body: "A coach that knows the vision you’re building, and checks in on the habits that get you there.",
  },
  {
    title: "Immersive visualisation",
    tag: "VR & audio",
    body: "Prompt-to-VR scenes, guided sessions and immersive audio that let you rehearse the future in the first person.",
  },
  {
    title: "Habit transformation",
    tag: "Behaviour",
    body: "Behavioural systems built on repetition and focus: tracked, nudged and reinforced every day.",
  },
  {
    title: "Leadership development",
    tag: "Leaders",
    body: "Rehearse the conversations, decisions and presence leadership asks of you before the moment arrives.",
  },
  {
    title: "Enterprise learning",
    tag: "Organisations",
    body: "Experiential programmes for teams, schools and institutions, delivered at scale with progress you can see.",
  },
] as const;

export const audiences = [
  {
    id: "individuals",
    label: "Individuals",
    headline: "Your goals, made visible.",
    body: "For anyone ready to change from the inside out: entrepreneurs, executives, creators, athletes and students.",
    points: [
      "Daily guided visualisation built from your own words",
      "Future-self conditioning and identity alignment",
      "AI coaching and habit tracking that keep you moving",
    ],
  },
  {
    id: "education",
    label: "Educational institutions",
    headline: "Help students see who they could become.",
    body: "Experiential learning that makes futures tangible: careers, confidence and the focus it takes to get there.",
    points: [
      "Future-self and career visualisation journeys",
      "Focus, clarity and emotional resilience sessions",
      "Programmes that fit inside existing curricula",
    ],
  },
  {
    id: "corporations",
    label: "Corporations",
    headline: "Leadership, rehearsed before it’s required.",
    body: "Develop leaders and teams through immersive practice rather than slide decks, and build cultures that perform without burning out.",
    points: [
      "Leadership development and scenario rehearsal",
      "Team performance and wellbeing programmes",
      "Enterprise learning delivered at scale",
    ],
  },
  {
    id: "governments",
    label: "Governments",
    headline: "Future-ready citizens, at scale.",
    body: "Partner on public wellbeing, skills and empowerment initiatives that help communities picture and pursue better futures.",
    points: [
      "Wellbeing and mental-fitness initiatives",
      "Workforce reskilling and future-focused education",
      "Programmes designed for national reach",
    ],
  },
  {
    id: "communities",
    label: "Communities",
    headline: "Shared visions, collective momentum.",
    body: "For wellness, faith-based and purpose-driven communities that grow stronger when people see the same future together.",
    points: [
      "Group visualisation and reflection sessions",
      "Tools for facilitators and community leaders",
      "Intentional-living and growth programmes",
    ],
  },
];

export const difference = {
  rows: [
    { info: "You read about the life you want.", trans: "You step inside it." },
    { info: "Generic advice written for everyone.", trans: "Experiences built from your own words." },
    { info: "Motivation that fades by Monday.", trans: "Habits reinforced every single day." },
  ],
  outcomes: [
    "think differently",
    "grow in confidence",
    "elevate performance",
    "build empowering habits",
    "sharpen your focus",
    "strengthen emotional wellbeing",
  ],
};

export const vision = {
  statement:
    "We’re building the world’s leading human transformation ecosystem, where anyone can turn a thought into a visual reality.",
  purpose: [
    "Vision to Reality exists to close the gap between intention and action.",
    "A dream that stays vague is easy to postpone. One you can see, step into and feel is much harder to walk away from.",
  ],
  quote: "Your reality changes when your mind changes.",
  focus: [
    "Human transformation",
    "Leadership development",
    "Personal growth",
    "Future-focused education",
    "Emotional wellbeing",
    "Empowerment",
    "Wealth creation",
    "Technology innovation",
    "Global opportunities",
  ],
};

export const waitlist = {
  roles: ["Individual", "Organisation", "Educator"],
};
