/**
 * Personal coaching funnel (/vsl): every word on its pages, in one place.
 *
 * Copy rules from the spec, non negotiable:
 *  - No em dashes or en dashes anywhere.
 *  - Never: toxic, narcissist, trauma bond, emotional abuse, manifestation,
 *    universe, quantum. Never the word "free" (say "there is no charge").
 *  - No exclamation marks. No invented statistic, result or testimonial.
 *
 * Plan names are working names until Sonali confirms them.
 */

export const PLANS = {
  rebuild: {
    name: '3-Month Rebuild',
    price: '₹1,50,000',
    /** Fills the spec's [extras] placeholder once Sonali confirms it. */
    extras: '',
  },
  reset: { name: '4-Session Reset', price: '₹50,000' },
} as const;

/**
 * The investment answers, worded exactly as she sees them. The sheet gets the
 * same text in one column, with a typed amount written into the sentence.
 */
export const INVEST_LABELS = {
  TIER_A: `${PLANS.rebuild.price} for the ${PLANS.rebuild.name}: 12 sessions with Sonali${
    PLANS.rebuild.extras ? `, ${PLANS.rebuild.extras}` : ''
  }, payable in 3 parts of ₹50,000`,
  TIER_B: `${PLANS.reset.price} for the ${PLANS.reset.name}: 4 sessions with Sonali`,
  custom: (amount: string) => `I can invest up to ₹${amount} to rebuild my marriage`,
  NONE: "I'm not looking to invest in personal coaching right now",
} as const;

/* ── VSL page ───────────────────────────────────────────────────────────── */

export const VSL = {
  callout: "FOR MARRIED WOMEN WHO DON'T WANT TO GIVE UP ON THEIR MARRIAGE",
  headline: "You're not sure if you want to leave. You're not sure you can stay.",
  sub: 'In this short video, Sonali Badani explains why the same fights keep coming back, and how a marriage can begin to change from your side first, without waiting for him.',
  watchFirst: 'Watch first',
  videoSoon: 'Sonali’s video will appear here.',
  apply: 'Apply for a personal session with Sonali',
  applyShort: 'Apply for a personal session',
  applyNote: "Takes about 3 minutes. Sonali's team will get back to you on WhatsApp.",
  forYou: {
    heading: 'This is for you if',
    // Sonali's locked lines. Word for word.
    lines: [
      "You're doing everything right and it's still not working.",
      "You haven't stopped loving him. You've stopped feeling seen by him.",
      'You keep thinking: if only he would change. But what if you didn’t need him to?',
    ],
  },
  about: {
    eyebrow: 'Who Sonali is',
    name: 'Sonali Badani',
    body: 'Sonali Badani is a Marriage Architect and relationship coach. Over 2,000 one to one sessions with more than 50 women, over two years. She works with women who want to stay, and want it to feel different.',
  },
  proof: {
    heading: 'In their words',
    note: 'Shared with each client’s written permission. Names and details are hidden.',
  },
  how: {
    heading: 'How it works',
    steps: [
      {
        title: 'Apply.',
        body: 'Answer a few honest questions about your marriage. It takes about 3 minutes.',
      },
      {
        title: "A short call with Sonali's team.",
        body: '15 minutes, to understand where you are. There is no charge for this call.',
      },
      {
        title: 'A personal session with Sonali.',
        body: "If it's the right fit, Sonali will show you exactly how she can help, and what it would take.",
      },
    ],
  },
  honest:
    "Personal coaching with Sonali is a real investment, starting at ₹50,000. If that isn't possible for you right now, her live webinar is the best place to begin, and you'll be invited to it after you apply.",
  disclaimer: 'Sonali Badani is a relationship coach, not a therapist or medical professional.',
} as const;

/* ── Application form ───────────────────────────────────────────────────── */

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
    'Someone else in my family would support it',
    'I would need to arrange the money',
  ],
  timing: ['Within 2 weeks', 'Within a month', 'In 2 to 3 months', "I'm just exploring"],
  cities: ['Mumbai', 'Pune', 'Delhi NCR', 'Bengaluru', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Other'],
} as const;

/** The answers that change the route or raise a flag. */
export const GATES = {
  notMarried: 'Not married',
  safetyYes: 'Yes',
  safetyUnsure: "I'd rather not say",
  divorce: 'Going through a separation or divorce',
  beliefHim: 'Honestly, I feel he needs to change first',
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
    { title: 'Investment' },
    { title: 'Timing' },
  ],
  fields: {
    firstName: 'Your first name',
    whatsapp: 'WhatsApp number',
    email: 'Email',
    city: 'City',
    cityOther: 'Which city?',
    cityOtherPlaceholder: 'Type your city',
    cityPlaceholder: 'Start typing your city',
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
    belief: 'Which feels closest to where you are right now?',
    wantMost: 'What do you want most from working with Sonali?',
    investIntro:
      "Personal coaching with Sonali is a real investment in yourself and your marriage. Please choose honestly. There's no wrong answer, and it helps us point you to the right next step.",
    invest: 'If Sonali shows you a clear way forward, which of these feels possible for you right now?',
    investGst: 'Prices include GST.',
    customLead: 'I can invest up to',
    customTail: 'to rebuild my marriage',
    noneOption: "I'm not looking to invest in personal coaching right now",
    decider: 'If you decide to go ahead, who decides on an investment like this?',
    timing: 'If this is the right fit, when would you want to start?',
    notes: 'Anything else you’d like Sonali to know?',
    notesHelp: 'Optional.',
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
    custom: 'Please enter an amount.',
    customMax: 'Please enter an amount up to ₹10,00,000.',
  },
} as const;

/* ── Result pages ───────────────────────────────────────────────────────── */

export const RESULT = {
  /** The only text that ever goes into WhatsApp: nothing about coaching or marriage. */
  waMessage: (appId: string) => `Hi, my reference is ${appId}.`,
  qualified: {
    headline: (name: string) => (name ? `Thank you, ${name}. Your application is in.` : 'Thank you. Your application is in.'),
    lead: "From what you've shared, a personal conversation makes sense. Here's what happens next.",
    steps: [
      'Tap the button below and send the short message that opens on WhatsApp.',
      "Someone from Sonali's team will reply within a working hour, usually to call you straight away for about 15 minutes.",
      "If it's the right fit, you'll then have a personal session with Sonali.",
    ],
    button: 'Message us on WhatsApp to schedule my call',
    save: 'Please save this number. Our replies come from it.',
    reviewIntro: "While you wait, here's what women shared after working with Sonali.",
  },
  notFit: {
    headline: (name: string) => (name ? `Thank you for being so honest, ${name}.` : 'Thank you for being so honest.'),
    budget:
      "Personal coaching isn't the right first step for you right now, and that's completely okay. The best place to start is Sonali's live webinar, where she teaches the same method she uses with her one to one clients.",
    notMarried:
      "Sonali's personal coaching is for married women. Her live webinar is open to you and is a good place to understand her work.",
    live: 'live with Sonali.',
    button: 'Join the next upcoming webinar',
    rlm: 'Prefer to start right away at your own pace? Sonali’s recorded programme, the Rewired Love Method, is ₹4,999.',
    rlmLink: 'See the Rewired Love Method',
    again: "If anything changes, you're always welcome to apply again.",
  },
  support: {
    leave: 'Leave this page',
    headline: (name: string) => (name ? `Your safety comes first, ${name}.` : 'Your safety comes first.'),
    lead: 'Thank you for telling us. Before anything else, if you are in danger or afraid at home, please reach out to people who can help you right now.',
    lines: [
      { label: 'Women Helpline (India)', number: '181', note: '' },
      {
        label: 'Tele-MANAS, for anyone who needs someone to talk to',
        number: '14416',
        note: 'No charge, any time.',
      },
      { label: 'In an emergency', number: '112', note: '' },
    ],
    later:
      'When you feel ready, you can message us. Sonali will personally read your application and speak to you herself first.',
    button: 'Message us on WhatsApp',
  },
} as const;

