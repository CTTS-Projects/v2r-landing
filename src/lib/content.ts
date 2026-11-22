/**
 * All site copy lives here so it can be edited without touching components.
 * Spelling: British English (visualise, personalised, organisations).
 */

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
  { label: "Journey", href: "#journey" },
  { label: "Platform", href: "#platform" },
  { label: "Who it’s for", href: "#audiences" },
  { label: "Why us", href: "#difference" },
  { label: "Vision", href: "#vision" },
];

export const hero = {
  eyebrow: "AI-powered human transformation",
  body: "Describe a goal, a dream or a meditative intention in one sentence. We turn it into an immersive world you can step inside, so the future stops feeling abstract and starts feeling familiar.",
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
  vague: { lead: "A dream that only exists as a vague thought", end: "is easy to postpone." },
  vivid: { lead: "A dream you can see, step into and feel", end: "is much harder to walk away from." },
};

export const journey = [
  {
    n: "01",
    title: "Imagine",
    headline: "Say what you want to see.",
    body: "Type a goal, a dream or a meditative intention. One honest sentence is enough to begin. No design skills, no headset required.",
  },
  {
    n: "02",
    title: "Visualise",
    headline: "AI builds your world.",
    body: "Your words become an immersive scene: the place, the light and the sound of the moment you’re working toward.",
  },
  {
    n: "03",
    title: "Step inside",
    headline: "See it. Feel it.",
    body: "Enter your vision in virtual reality. Guided visualisation and future-self conditioning make the outcome feel familiar instead of far away.",
  },
  {
    n: "04",
    title: "Align",
    headline: "Become who it requires.",
    body: "Personalised AI coaching challenges limiting patterns and closes the distance between how you act today and who you’re becoming.",
  },
  {
    n: "05",
    title: "Reinforce",
    headline: "Repeat until it’s real.",
    body: "Short daily sessions, habit tracking and focus rituals turn one powerful moment into a way of living.",
  },
];

export const pillars = [
  {
    title: "Personalised AI coaching",
    tag: "Coaching",
    body: "A coach that knows the vision you’re building, and checks in on the habits that get you there.",
    hue: "ember",
  },
  {
    title: "Immersive visualisation",
    tag: "VR & audio",
    body: "Prompt-to-VR scenes, guided sessions and immersive audio that let you rehearse the future in the first person.",
    hue: "dusk",
  },
  {
    title: "Habit transformation",
    tag: "Behaviour",
    body: "Behavioural systems built on repetition and focus: tracked, nudged and reinforced every day.",
    hue: "sage",
  },
  {
    title: "Leadership development",
    tag: "Leaders",
    body: "Rehearse the conversations, decisions and presence leadership asks of you before the moment arrives.",
    hue: "gold",
  },
  {
    title: "Enterprise learning",
    tag: "Organisations",
    body: "Experiential programmes for teams, schools and institutions, delivered at scale with progress you can see.",
    hue: "tide",
  },
] as const;

export const audiences = [
  {
    id: "individuals",
    label: "Individuals",
    headline: "Your goals, made visible.",
    body: "For anyone seeking transformation from the inside out: entrepreneurs, creators, athletes, students and high performers who are done keeping their ambitions abstract.",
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

export const personas = [
  "Entrepreneurs",
  "Professionals",
  "Executives",
  "Creators",
  "Students",
  "Athletes",
  "Innovators",
  "Visionaries",
  "Leaders",
  "Wellness communities",
  "Faith-based communities",
  "High performers",
  "Purpose-driven people",
];

export const difference = {
  rows: [
    { info: "You read about the life you want.", trans: "You step inside it." },
    { info: "Generic advice written for everyone.", trans: "Experiences built from your own words." },
    { info: "Motivation that fades by Monday.", trans: "Habits reinforced every single day." },
    { info: "Progress you hope for.", trans: "A future you can already see yourself living." },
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
  serving: ["Individuals", "Educational institutions", "Corporations", "Governments", "Communities"],
  purpose: [
    "Vision to Reality exists to close the gap between intention and action.",
    "We give people and organisations a way to make the future feel real before it happens, so transformation isn’t something you hope for, but something you can already see yourself living.",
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
