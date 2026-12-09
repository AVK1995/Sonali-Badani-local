/**
 * Personal coaching funnel (/vsl): every word on its pages, in one place.
 * Source: "VSL Funnel Changes (Dev Handover v2)". The copy is final, so it is
 * shipped word for word.
 *
 * Copy rules: no em dashes or en dashes anywhere. Testimonials are quoted
 * exactly as the client wrote them, never rewritten.
 */

export const PLANS = {
  rebuild: { name: '3-Month Rebuild', price: '₹1,50,000' },
  reset: { name: '4-Session Reset', price: '₹50,000' },
} as const;

/** Under every apply button on /vsl. */
export const CTA = {
  label: 'Apply for a personal session with Sonali',
  short: 'Apply for a personal session',
  micro: 'Takes 3 minutes. Completely private.',
} as const;

/* ── /vsl ───────────────────────────────────────────────────────────────── */

export const VSL = {
  hero: {
    eyebrow: "FOR MARRIED WOMEN WHO AREN'T READY TO GIVE UP",
    /**
     * H1, the spec's Variant A (its default): [plain line, coral italic line].
     * Variant B ("You're not sure if you want to leave. You're not sure you
     * can stay.") was an optional A/B test and is not running.
     */
    h1: ["He won't go to counselling.", "You don't need him to."],
    sub: 'How married women are ending the same old fights and feeling close again, by changing what happens on their side first. He never joins a single call.',
    videoLabel: 'WATCH THIS FIRST',
    thumbnailText: 'Why the same fight keeps coming back',
    /** Under the hero CTA: her credentials, one per line, then `trust` side by side. */
    credentials: [
      'NLP Practitioner, Certified Life & Manifestation Coach, & Healer,',
      'Marriage Architect & Relationship Transformational Coach',
    ],
    trust: ['2,000+ private sessions', 'He never joins a call'],
  },
  pain: {
    heading: 'Does any of this sound like home?',
    cards: [
      "You've said the same thing calmly, then angrily, then stopped saying it at all.",
      "He goes quiet for days, and somehow you're the one who ends up apologising.",
      'You plan, remember, adjust, hold everything together. And still feel invisible in your own house.',
      "You've thought about leaving. Then you think about the kids, your parents, what people will say.",
      "You still love him. You just don't like how this feels anymore.",
    ],
    closing: 'If you nodded at two or more of these, keep reading.',
  },
  why: {
    eyebrow: 'THE REAL REASON',
    heading: 'Why the same fight keeps coming back',
    loop: ['He pulls away', 'You push harder', 'He pulls away more'],
    body: [
      "It isn't because you haven't tried hard enough. And it may not be because he doesn't care.",
      'Most marriages get stuck in a loop. He does something, you react, he reacts to your reaction. Same fight, different words.',
      "Counselling asks both of you to change at the same time. That's why it stalls when he won't come, or comes twice and stops.",
      "Sonali works the other way round. When you change how you respond, the loop can't keep running the way it used to. That's the one part of your marriage fully in your hands, and it's where the work starts.",
    ],
  },
  method: {
    eyebrow: 'HOW IT WORKS FROM YOUR SIDE',
    heading: 'The Rewired Love Method™',
    cards: [
      {
        n: '01',
        title: 'Reset',
        body: "Step out of the loop. See what actually sets off the fights you keep having, and the part you've been playing without realising it.",
      },
      {
        n: '02',
        title: 'Rewire',
        body: 'Change your side of it. What you say, when you say it, and what you stop doing. Small shifts he feels before you explain anything.',
      },
      {
        n: '03',
        title: 'Redesign',
        body: 'Build the marriage you actually want. As he starts responding differently, you rebuild the warmth and respect that went missing.',
      },
    ],
    footnote: "Every session is one-on-one with you. He never has to join, and he doesn't have to know.",
  },
  quote: {
    text: '"None of the women I work with started with their husband in the room."',
    by: 'SONALI BADANI, FOUNDER, THE SOUL SPACE',
  },
  testimonials: {
    eyebrow: 'IN THEIR WORDS',
    heading: 'What changed for them',
    label: 'Client, name withheld for privacy',
    readFull: 'Read full',
    readLess: 'Show less',
    seeOriginal: 'See original',
  },
  proof: [
    { value: '2,000+', label: 'private sessions with married women' },
    { value: 'Since 2023', label: 'doing only this work' },
    { value: '0', label: 'husbands needed on any call' },
  ],
  about: {
    eyebrow: "WHO YOU'LL WORK WITH",
    heading: 'Meet Sonali',
    /** The card over the bottom of her photo: her titles, then her certifications. */
    titles: ['Marriage Architect', 'Relationship Transformational Coach'],
    certifications: ['NLP Practitioner', 'Certified Life & Manifestation Coach', 'Healer'],
    body: [
      'Sonali Badani is a Marriage Architect & Relationship Transformational Coach, and the founder of The Soul Space. She is an NLP Practitioner, Certified Life & Manifestation Coach, and Healer.',
      "Her own interest in marriage started at home, watching her grandparents' long love marriage, and grew after losing them during Covid.",
      'Since 2023 she has worked only with married women: more than 2,000 private sessions with women who wanted to stay, but wanted the marriage to feel different.',
    ],
    note: "Sonali is a Relationship Transformational Coach, not a therapist or medical professional. If what you're going through needs clinical support, her team will tell you honestly.",
  },
  fit: {
    yesHeading: 'This is for you if:',
    yes: [
      "You're married and want to give it a real try before deciding anything",
      "He won't go to counselling, or you tried and it didn't last",
      "You're ready to work on your side, even if it feels unfair right now that it's you",
    ],
    noHeading: 'This is not for you if:',
    no: [
      "You're looking for a way to make him change",
      "You aren't open to looking at your own patterns",
      "You're unsafe at home. Please use the helplines at the bottom of this page first.",
    ],
  },
  privacy: {
    heading: 'Private, start to finish',
    points: [
      "He doesn't need to know you applied.",
      'Our WhatsApp messages come from "The Soul Space", not Sonali\'s name.',
      "You tell us when it's safe to call, and we stick to it.",
      'Your answers are seen only by Sonali and her small team.',
    ],
  },
  next: {
    heading: 'What happens next',
    steps: [
      { bold: 'Apply.', rest: ' A few questions, about 3 minutes.' },
      { bold: "A free 15-minute call with Sonali's team,", rest: " at a time that's safe for you." },
      { bold: "If it's the right fit, a personal session with Sonali.", rest: '' },
    ],
    price: 'Personal coaching with Sonali starts at ₹50,000. The 3-Month Rebuild can be paid in 3 parts.',
  },
  faq: {
    heading: 'Questions women usually ask',
    items: [
      {
        q: 'Does my husband need to join any session?',
        a: 'No. Never. Every session is just you and Sonali.',
      },
      {
        q: 'Will he find out?',
        a: 'Only if you tell him. Messages come from "The Soul Space", and we call only at the times you choose.',
      },
      {
        q: 'Is this therapy or counselling?',
        a: "No. Sonali is a Relationship Transformational Coach. If what you're going through needs a therapist, we'll tell you.",
      },
      {
        q: "What if he's the problem?",
        a: "You can't control what he does. You can change what he's reacting to. That's where most women Sonali works with begin.",
      },
      {
        q: "He's stopped trying. Can this still help?",
        a: "That's often when women come to Sonali. The 15-minute call is there so you get an honest answer for your situation before you spend anything.",
      },
      {
        q: 'What happens on the 15-minute call?',
        a: "Someone from Sonali's team asks what's going on at home, explains your options and, if it's a fit, books you with Sonali. No pressure.",
      },
      {
        q: 'How are sessions held?',
        a: 'Live, one-on-one on Zoom, from wherever you feel private.',
      },
      {
        q: 'How much does it cost?',
        a: 'Personal coaching starts at ₹50,000. The 3-Month Rebuild can be paid in 3 parts.',
      },
    ],
  },
  final: {
    heading: "You've waited for him to change.",
    emphasis: 'Start with the side you can change.',
  },
  footer: {
    helplines:
      "If you're in danger right now, call 112. Women Helpline: 181. National Commission for Women helpline: 7827170170.",
    disclaimer: 'Sonali Badani is a Relationship Transformational Coach, not a therapist or medical professional.',
  },
} as const;

/**
 * The three testimonials, transcribed word for word from the clients' own
 * messages (the screenshots in /public/testimonials). `headline` is the
 * strongest single line, lifted exactly; `body` is the full message.
 * The fourth ("cord connect") is deliberately left out.
 */
export const VSL_TESTIMONIALS = [
  {
    headline: 'Today, my marriage is stronger than ever',
    body: [
      'Her 12 coaching sessions completely transformed my life. Through her guidance, support, and practical insights, I learned to understand myself better, manage my emotions, and approach my relationship with a new perspective.',
      'Today, my marriage is stronger than ever, and I have rediscovered love and appreciation for both my husband and my life. I have become calmer, more understanding, and emotionally balanced. The negative mindset that once controlled me has been replaced with hope, gratitude, and positivity.',
    ],
    original: '/testimonials/testimonial-1.webp',
  },
  {
    headline: 'My marriage was on the verge of breaking down',
    body: [
      'I am deeply grateful to my life coach Sonali Badani for helping me through one of the most challenging phases of my life. When I started working with her, I was struggling in my relationship and my marriage was on the verge of breaking down. I was overwhelmed with negativity, constantly thinking about divorce, and at times even had very dark thoughts about my future.',
    ],
    original: '/testimonials/testimonial-2.webp',
  },
  {
    headline: 'The transformation I experienced has been life-changing',
    body: [
      'The transformation I experienced has been life-changing. I cannot thank her enough for helping me rebuild my relationship, regain my confidence, and create a happier, healthier life. I wholeheartedly recommend her to anyone seeking positive change and personal growth.',
    ],
    original: '/testimonials/testimonial-3.webp',
  },
] as const;

/* ── /vsl/apply ─────────────────────────────────────────────────────────── */

export const OPTIONS = {
  age: ['Under 28', '28 to 35', '36 to 45', 'Over 45'],
  marital: [
    'Married and living together',
    'Married, but living apart right now',
    'Going through a separation or divorce',
    'Not married',
  ],
  years: ['Less than 2', '2 to 5', '5 to 10', '10 to 20', 'More than 20'],
  children: ['No', 'Yes, under 10', 'Yes, 10 and older', 'Yes, both'],
  safety: ['No', 'Yes', "I'd rather not say"],
  duration: ['Less than a year', '1 to 3 years', '3 to 5 years', 'More than 5 years'],
  tried: [
    'Talking to him',
    'Counselling or therapy',
    'Couples counselling',
    'Books, courses or videos',
    'Talking to family or friends',
    'Spiritual or astrology guidance',
    'Waiting for it to get better',
    'Nothing yet',
  ],
  belief: [
    'I want to work on this from my side',
    "I'm open to it, but not sure how",
    'Honestly, I feel he needs to change first',
  ],
  wantMost: [
    'To stay and feel close again',
    'To stop the same fights',
    'To feel like myself again',
    'To decide whether to stay or leave',
  ],
  decider: [
    'I decide myself',
    'My husband and I decide together',
    'Someone else in the family helps decide',
    "I'd prefer to handle this privately",
  ],
  timing: ['Within 2 weeks', 'Within a month', 'In 2 to 3 months', "I'm just exploring"],
  contactTimes: ['Morning 9 to 12', 'Afternoon 12 to 4', 'Evening 4 to 8'],
  cities: ['Mumbai', 'Pune', 'Delhi NCR', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Other'],
} as const;

/** The answers that change the route or set a flag. */
export const GATES = {
  notMarried: 'Not married',
  safetyYes: 'Yes',
  safetyUnsure: "I'd rather not say",
  privatePay: "I'd prefer to handle this privately",
} as const;

/** Q1 of step 5, worded exactly as she sees it. The sheet gets the same text. */
export const INVEST_LABELS = {
  TIER_A: `${PLANS.rebuild.price} for the ${PLANS.rebuild.name}: 12 sessions with Sonali, payable in 3 parts of ₹50,000`,
  TIER_B: `${PLANS.reset.price} for the ${PLANS.reset.name}: 4 sessions with Sonali`,
  RANGE: 'I can invest between ₹15,000 and ₹50,000 right now',
  LOW: 'Less than ₹15,000 right now',
  NONE: "I'm not looking to invest in personal coaching right now",
} as const;

/** Q4 of step 5. */
export const CONTACT = {
  anytime: 'Yes, anytime',
  times: 'Yes, but only at certain times',
  messageFirst: 'Please message first and wait for my reply before calling',
} as const;

export const FORM = {
  stepLabel: (n: number, of: number) => `Step ${n} of ${of}`,
  next: 'Next',
  back: 'Back',
  submit: 'Send my application',
  submitting: 'Sending your application...',
  private: 'Your answers are private. Only Sonali and her small team see them.',
  steps: [
    { title: 'About you' },
    { title: 'Your marriage' },
    { title: "What's happening" },
    { title: 'How you see it' },
    { title: 'Investment and timing' },
  ],
  fields: {
    firstName: 'Your first name',
    whatsapp: 'WhatsApp number',
    email: 'Email',
    city: 'City',
    cityPlaceholder: 'Start typing your city',
    cityOther: 'Which city?',
    cityOtherPlaceholder: 'Type your city',
    age: 'Your age',
    consent:
      "I agree to Sonali's team storing my answers to assess my application, and contacting me on WhatsApp. I can ask for my data to be deleted at any time.",
    consentLink: 'Privacy policy',
    marital: 'Which best describes you?',
    years: 'How many years have you been married?',
    children: 'Do you have children?',
    safety: 'Is anyone at home hurting you physically, or are you ever afraid for your safety?',
    safetyHelp: 'Your answer is private. Only Sonali and her small team see it.',
    situation: "In two or three lines, what's happening at home right now?",
    situationPlaceholder: 'For example: we fight about the same things, he goes quiet for days, I feel invisible...',
    duration: 'How long has it felt like this?',
    tried: 'What have you already tried?',
    triedHelp: 'Choose all that apply.',
    oneYear: 'If nothing changes, where do you see yourself a year from now?',
    optional: 'Optional.',
    belief: 'Which feels closest to where you are right now?',
    wantMost: 'What do you want most from working with Sonali?',
    investIntro:
      "Personal coaching with Sonali is a real investment in yourself and your marriage. Please choose honestly. There's no wrong answer, and it helps us point you to the right next step.",
    invest: 'If Sonali shows you a clear way forward, which of these feels possible for you right now?',
    investGst: 'Prices include GST.',
    decider: 'If you decide to go ahead, who decides on an investment like this?',
    timing: 'If this is the right fit, when would you want to start?',
    contact: 'Is it safe for us to call and message you on this number?',
    contactTimes: 'Which times work for you?',
    notes: 'Anything else you’d like Sonali to know?',
  },
  errors: {
    required: 'Please answer this to continue.',
    firstName: 'Please enter your first name.',
    phone: 'Please enter a 10 digit WhatsApp number.',
    phoneIntl: 'Please enter your WhatsApp number.',
    email: 'Please enter a valid email address.',
    city: 'Please enter your city.',
    cityOther: 'Please type your city.',
    consent: 'Please tick this to continue.',
    situation: (min: number) => `Please write a little more, at least ${min} characters.`,
    tried: 'Please choose at least one.',
    contactTimes: 'Please choose at least one time.',
  },
} as const;

/* ── /vsl/thank-you (Route A) ───────────────────────────────────────────── */

export const THANK_YOU = {
  headline: (name: string) =>
    name ? `Thank you, ${name}. Your application is in.` : 'Thank you. Your application is in.',
  sub: "From what you've shared, a short private conversation is the right next step.",
  steps: [
    'Tap the button below and send the short message that opens on WhatsApp. It confirms your number so we can reach you.',
    "Someone from Sonali's team will reply within a working hour (10 AM to 7 PM, Monday to Saturday) to set up a 15-minute call at a time that's safe for you.",
    "If it's the right fit, you'll then have a personal session with Sonali.",
  ],
  toldUs: (rule: string) => `You told us: "${rule}". We'll stick to that.`,
  button: 'Message us on WhatsApp to schedule my call',
  waMessage: (name: string, ref: string) =>
    name && ref
      ? `Hi, I'm ${name}. I just applied for a session with Sonali. Ref: ${ref}`
      : 'Hi, I just applied for a session with Sonali.',
  savePrefix: 'Messages come from "The Soul Space" on ',
  saveSuffix: '. Please save it so you know it\'s us.',
  expectHeading: 'What to expect on your call',
  expect: [
    '15 minutes, by phone or WhatsApp call',
    "We'll ask what's going on at home and what you want to change",
    "No pressure. If it's not the right fit, we'll tell you honestly",
  ],
  safety: {
    heading: 'Your safety comes first.',
    lines:
      "If you're in danger right now, call 112. Women Helpline: 181. National Commission for Women helpline: 7827170170.",
    reassure: 'Someone from our team will reach out carefully, and only in the way you told us is safe.',
  },
} as const;

/* ── /masterclass banner (Route B) ──────────────────────────────────────── */

export const ROUTE_B_BANNER = (name: string) =>
  `${name ? `Thank you, ${name}.` : 'Thank you.'} From what you've shared, personal coaching isn't the right first step for you right now. This free masterclass is where most women start.`;
