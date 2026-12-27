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
  /** For account deletion, privacy and terms. */
  accountEmail: "info@vision2realityglobe.com",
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

export type LegalDoc = {
  updated?: string;
  intro: string;
  sections: { title: string; body?: string[]; steps?: string[]; list?: string[]; after?: string[] }[];
};

/** Privacy, terms and account deletion, linked at the foot of every page. */
export const legalNav = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Delete account", href: "/delete-account" },
];

/** The address on the three legal pages. In their copy, [label](address) becomes a link. */
const mail = `[${site.accountEmail}](mailto:${site.accountEmail})`;

/**
 * The privacy policy. It describes what the site and V2R accounts really do, so change it whenever
 * either starts collecting something new, uses a new supplier or adds analytics.
 */
export const privacy: LegalDoc = {
  updated: "27 December 2026",
  intro: "We collect as little as we can, use it only to run V2R and tell you about early access, and delete it when you ask.",
  sections: [
    {
      title: "Who we are",
      body: [
        `${site.name} (“Vision2Reality”, “V2R”, “we”) runs this website and V2R accounts, and decides how the details you give us are used. This policy covers both. For anything about your privacy, email ${mail}.`,
      ],
    },
    {
      title: "What we collect on this website",
      body: ["When you join the waitlist, we keep:"],
      list: [
        "your full name",
        "your email address",
        "your phone number and the country it belongs to",
        "the date you joined, and notes we make when we’re in touch with you",
      ],
      after: [
        "To stop automated sign-ups, we also keep a scrambled version of your IP address for a short time. It can’t be read back, and it isn’t linked to your details.",
        "Anything you type into the “vision” box on the home page stays in your browser. We never see it.",
      ],
    },
    {
      title: "What we collect with an account",
      body: ["When you have a V2R account, we keep:"],
      list: ["your profile: your name and email address", "your saved sessions", "the experiences you create, including the words you describe them with"],
      after: ["A goal or a dream can be personal. Share only what you’re comfortable with us keeping."],
    },
    {
      title: "What we use it for",
      body: [
        "We use your waitlist details only to contact you about early access to V2R, by email, phone or message. You asked to hear from us by joining, and that’s our reason for holding them.",
        "We use your account details to give you the service you signed up for: to run your account, create the experiences you ask for, keep your sessions for you and reply when you write to us. We also use them to keep V2R secure and prevent fraud.",
        "V2R uses AI to turn what you describe into an experience and to personalise your coaching, so the words you give it are processed by AI systems.",
        "We don’t sell your details, share them with advertisers, or use them to make automated decisions that have a legal or similarly serious effect on you.",
      ],
    },
    {
      title: "Who can see it",
      body: ["Only the people on our team who need your details to do their work can see them. Two companies store or carry the website’s details for us, and may do so outside your country:"],
      list: ["Vercel, which hosts this website, counts visits to it and keeps short-term technical logs such as IP addresses", "Neon, which hosts the database the waitlist is kept in"],
      after: [
        "Other companies may host V2R accounts or supply the AI behind them. They may use your details only to do that work for us.",
        "We may also have to share details when the law requires it.",
      ],
    },
    {
      title: "How we protect it",
      body: [
        "Your details travel to this website and on to our database over encrypted connections, and only signed-in members of our team can open the waitlist.",
        "No system is perfectly secure. If something goes wrong that puts you at risk, we’ll tell you, and the authorities where the law requires it.",
      ],
    },
    {
      title: "How long we keep it",
      body: [
        "We keep your waitlist details while the waitlist is running. When early access ends we delete them, unless you’ve started using V2R by then. You can ask us to delete them sooner at any time.",
        "We keep your account details for as long as you have an account. When you ask us to delete it, we do so within 30 days, along with your profile, saved sessions and created experiences. See [how to delete your account](/delete-account).",
        "We may keep limited records required for legal, security or fraud-prevention purposes, only for the minimum period required by law. After that, we delete them too.",
      ],
    },
    {
      title: "Cookies and counting visits",
      body: [
        "We count visits to this website with Vercel Web Analytics, to learn which pages people find useful. It notes the page, the site you came from, your rough location (such as your city), and your type of device and browser. It uses no cookies, forgets who’s who within a day, and is never linked to your name, your IP address or your place on the waitlist.",
        "This website sets no advertising or tracking cookies. While you visit, your browser remembers that you’ve seen the opening animation, so it doesn’t play twice. That’s forgotten when you close the tab.",
        "Our own team’s sign-in page uses one cookie to keep them signed in.",
      ],
    },
    {
      title: "Children",
      body: [
        `If you’re under 18, ask a parent or guardian to agree before you give us any details. If you think a child has given us details without that, email ${mail} and we’ll delete them.`,
      ],
    },
    {
      title: "Your choices",
      body: [`Email ${mail} and we’ll do any of these for you, free of charge:`],
      list: [
        "send you a copy of the details we hold",
        "correct anything that’s wrong",
        "delete your details and take you off the waitlist",
        "[delete your V2R account](/delete-account) and the data that goes with it",
        "stop contacting you",
      ],
      after: ["We’ll reply within one month. If you’re unhappy with how we handle it, you can complain to the data protection authority in your country."],
    },
    {
      title: "Changes to this policy",
      body: ["If we change how we use your details, we’ll update this page and the date at the top. If the change is a big one, we’ll first tell everyone it affects, on the waitlist or with an account."],
    },
  ],
};

/** The terms of use. They don't name a governing law yet: add it once the company's country is confirmed. */
export const terms: LegalDoc = {
  updated: "27 December 2026",
  intro: "These terms apply when you use this website or a V2R account. By using either, you agree to them.",
  sections: [
    {
      title: "Who we are",
      body: [`${site.name} (“Vision2Reality”, “V2R”, “we”) runs this website and V2R accounts. If you have a question about these terms, email ${mail}.`],
    },
    {
      title: "What V2R does",
      body: [
        "You describe a goal, a dream or a moment of calm. V2R uses AI to turn it into an experience you can step inside, with coaching and habit tracking to support it.",
        "V2R is opening through early access. Features may change, and some described on this website may not be ready yet. Joining the waitlist doesn’t guarantee you a place or a date.",
      ],
    },
    {
      title: "Who can use it",
      body: [
        "You need to be old enough to agree to these terms where you live. If you’re under 18, a parent or guardian needs to agree to them for you.",
        "If you use V2R for a school, company or other organisation, you confirm that you’re allowed to agree to these terms on its behalf.",
      ],
    },
    {
      title: "Your account",
      body: [
        `Give us accurate details, keep your sign-in details to yourself, and email ${mail} straight away if you think someone else has used your account.`,
        "You can ask us to [delete your account](/delete-account) at any time.",
      ],
    },
    {
      title: "Using V2R fairly",
      body: ["Please don’t use this website or V2R to:"],
      list: [
        "break the law, or harm, threaten or harass anyone",
        "create content that is hateful, sexually exploitative or encourages violence or self-harm",
        "copy someone’s likeness, or use their work or private details, without their permission",
        "get into parts of the service that aren’t open to you, or disrupt it for others",
        "copy, resell or take apart the service, unless we’ve agreed to it or the law allows it",
      ],
    },
    {
      title: "What you create",
      body: [
        "The words you give V2R stay yours. As far as the law allows, so do the experiences it makes from them for you.",
        "You let us store and process both so that we can run V2R for you. That permission ends when they’re deleted, apart from the limited records described in our [privacy policy](/privacy).",
        "AI can get things wrong, and may make something similar for someone else. Check anything important before you rely on it.",
      ],
    },
    {
      title: "Your wellbeing",
      body: [
        "V2R supports personal growth. It isn’t medical, psychological, legal or financial advice, and it doesn’t replace a professional. Results differ from person to person, and we can’t promise any particular one. If you’re in crisis or danger, contact your local emergency services.",
        "When you use a VR headset:",
      ],
      list: [
        "follow the headset maker’s safety and age guidance",
        "clear the space around you, and never use it while driving or moving about",
        "take breaks, and stop if you feel dizzy, sick or distressed",
        "speak to a doctor first if you’re pregnant, or have epilepsy, a heart condition or another condition it could affect",
      ],
    },
    {
      title: "What belongs to us",
      body: ["The V2R name, logo, design and software, and the content we provide, belong to us or to the people who license them to us. You’re welcome to use V2R as these terms allow, but that doesn’t give you ownership of any of it."],
    },
    {
      title: "Paying for V2R",
      body: ["This website and the waitlist are free. If we offer something you pay for, we’ll show you the price and any extra terms before you buy."],
    },
    {
      title: "Ending your use",
      body: [
        "You can stop using V2R whenever you like. We may pause or close an account that seriously or repeatedly breaks these terms, puts others at risk, or that the law requires us to close. Where we can, we’ll tell you why and give you a chance to put it right first.",
      ],
    },
    {
      title: "Our responsibility to you",
      body: [
        "We work to keep V2R running well, but we can’t promise it will always be available or free of errors.",
        "As far as the law allows, we aren’t responsible for losses that neither of us could reasonably have expected, or that come from using V2R in a way these terms don’t allow.",
        "Nothing here limits any responsibility that the law doesn’t let us limit, or takes away the rights you have as a consumer where you live.",
      ],
    },
    {
      title: "If something goes wrong",
      body: [`Email ${mail} first, and we’ll try to put it right with you. This doesn’t affect your right to go to court or to a consumer body where you live.`],
    },
    {
      title: "Changes to these terms",
      body: ["If we change these terms, we’ll update this page and the date at the top. If the change is a big one, we’ll tell everyone with an account before it applies."],
    },
  ],
};

/** The account deletion page. App stores link to it, so keep the address and the steps up to date. */
export const deleteAccount: LegalDoc = {
  intro: "You can request deletion of your Vision2Reality (V2R) account and its associated data at any time.",
  sections: [
    {
      title: "How to request deletion",
      steps: [
        `Email us at [${site.accountEmail}](mailto:${site.accountEmail}?subject=Delete%20My%20Account) from the email address linked to your V2R account.`,
        "Use the subject line “Delete My Account”.",
        "We will verify your request and delete your account within 30 days.",
      ],
    },
    {
      title: "What data is deleted",
      body: ["Your account and profile (name, email address), and your saved sessions and created experiences."],
    },
    {
      title: "What may be retained",
      body: ["Limited records required for legal, security, or fraud-prevention purposes, only for the minimum period required by law, after which they are deleted."],
    },
    {
      title: "Questions?",
      body: [`Contact ${mail}.`],
    },
  ],
};
