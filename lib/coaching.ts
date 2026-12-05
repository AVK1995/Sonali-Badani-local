/**
 * Personal coaching funnel (/vsl): routing, the CRM fields, the sheet webhook,
 * the hand-off to the thank-you page, and the Meta events.
 *
 * Two routes only (handover v2, section 5):
 *   Route A  /vsl/thank-you             everyone who qualifies
 *   Route B  /masterclass?name=&src=vsl  not married, under ₹15,000, or not investing
 *
 * Privacy: answers are never remembered between visits (phones are often
 * shared). The form holds them in memory; the only thing kept is a small,
 * tab-only record the thank-you page reads. Answers go to the sheet webhook
 * only, never to Meta.
 */
import { isProductionBrowser } from './production-gate';
import { resolveFbIdentifiers } from './tracking';
import { COACHING_CONFIG } from './coaching-config';
import { CONTACT, GATES, INVEST_LABELS } from './coaching-content';

const WEBHOOK_URL = process.env.NEXT_PUBLIC_PABBLY_COACHING_WEBHOOK_URL;
/** Lets the coaching webhook fire on localhost and previews, for testing only. */
const ANY_HOST = process.env.NEXT_PUBLIC_COACHING_WEBHOOK_TEST === 'true';

const RESULT_KEY = 'COACHING_RESULT';
const ATTR_KEY = 'COACHING_ATTR';
const VIDEO_KEY = 'COACHING_VIDEO_PCT';

/* ── Answers ────────────────────────────────────────────────────────────── */

export type InvestChoice = 'TIER_A' | 'TIER_B' | 'RANGE' | 'LOW' | 'NONE' | '';
export type ContactPref = 'anytime' | 'times' | 'message_first' | '';

export type Answers = {
  firstName: string;
  dialCode: string;
  countryIso: string;
  phone: string;
  email: string;
  city: string;
  /** Typed in when City is "Other". */
  cityOther: string;
  age: string;
  consent: boolean;
  marital: string;
  years: string;
  children: string;
  safety: string;
  situation: string;
  duration: string;
  tried: string[];
  oneYear: string;
  belief: string;
  wantMost: string;
  invest: InvestChoice;
  decider: string;
  timing: string;
  contact: ContactPref;
  contactTimes: string[];
  notes: string;
};

export const EMPTY_ANSWERS: Answers = {
  firstName: '',
  dialCode: '+91',
  countryIso: 'IN',
  phone: '',
  email: '',
  city: '',
  cityOther: '',
  age: '',
  consent: false,
  marital: '',
  years: '',
  children: '',
  safety: '',
  situation: '',
  duration: '',
  tried: [],
  oneYear: '',
  belief: '',
  wantMost: '',
  invest: '',
  decider: '',
  timing: '',
  contact: '',
  contactTimes: [],
  notes: '',
};

/** Her city: the one she typed when she chose "Other", otherwise her pick. */
export function cityOf(a: Answers): string {
  return a.city === 'Other' ? a.cityOther.trim() : a.city.trim();
}

/** Her investment answer as one line of text, the way she saw it. */
export function investmentText(a: Answers): string {
  return a.invest ? INVEST_LABELS[a.invest] : '';
}

/* ── Routing and CRM fields (section 5) ─────────────────────────────────── */

export type Route = 'A' | 'B';

export function routeOf(a: Answers): Route {
  if (a.marital === GATES.notMarried) return 'B';
  if (a.invest === 'LOW' || a.invest === 'NONE') return 'B';
  return 'A';
}

/** SONALI for the two coaching plans, COURSE for the ₹15,000 to ₹50,000 range. */
export function tierOf(a: Answers): '' | 'SONALI' | 'COURSE' {
  if (a.invest === 'TIER_A' || a.invest === 'TIER_B') return 'SONALI';
  if (a.invest === 'RANGE') return 'COURSE';
  return '';
}

export function flagSafety(a: Answers): boolean {
  return a.safety === GATES.safetyYes || a.safety === GATES.safetyUnsure;
}

export function timingOf(a: Answers): '' | 'HOT' | 'WARM' | 'COLD' {
  if (a.timing === 'Within 2 weeks') return 'HOT';
  if (a.timing === 'Within a month' || a.timing === 'In 2 to 3 months') return 'WARM';
  if (a.timing) return 'COLD';
  return '';
}

/**
 * Her Q4 answer, with the time chips, in plain words. Used as `contact_rule`
 * in the sheet and on the thank-you page ("You told us: ...").
 */
export function contactRuleOf(a: Answers): string {
  if (a.contact === 'anytime') return CONTACT.anytime;
  if (a.contact === 'message_first') return CONTACT.messageFirst;
  if (a.contact === 'times') {
    const times = a.contactTimes.join(', ');
    return times ? `${CONTACT.times}: ${times}` : CONTACT.times;
  }
  return '';
}

/* ── Ids ────────────────────────────────────────────────────────────────── */

/** "SB-48213". Short and readable, so the team can find the row in the sheet. */
export function newAppId(): string {
  return `SB-${Math.floor(10000 + Math.random() * 90000)}`;
}

/* ── Attribution, A/B variant and video progress (tab only, never answers) ── */

const ATTR_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;

/** Called on /vsl: keep the ad's UTMs for the sheet and the Route B link. */
export function captureAttribution() {
  try {
    const params = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    ATTR_FIELDS.forEach((k) => {
      const v = params.get(k);
      if (v) found[k] = v.slice(0, 200);
    });
    if (Object.keys(found).length > 0) sessionStorage.setItem(ATTR_KEY, JSON.stringify(found));
  } catch {
    /* noop */
  }
}

export function readAttribution(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(ATTR_KEY) || '{}') as Record<string, string>;
  } catch {
    return {};
  }
}

/**
 * The headline she saw. The H1 A/B test is off and every visitor gets the
 * spec's default, Variant A. Still sent so the sheet's h1_variant column and
 * the Pabbly mapping stay as they are.
 */
const H1_VARIANT = 'A';

/** Keep the highest share of the video she has watched this session. */
export function saveVideoPct(pct: number) {
  try {
    const prev = Number(sessionStorage.getItem(VIDEO_KEY) || '0');
    if (pct > prev) sessionStorage.setItem(VIDEO_KEY, String(Math.round(pct)));
  } catch {
    /* noop */
  }
}

function readVideoPct(): string {
  try {
    return sessionStorage.getItem(VIDEO_KEY) || '0';
  } catch {
    return '0';
  }
}

/* ── Sheet webhook ──────────────────────────────────────────────────────── */

export type Status = 'PARTIAL' | 'QUALIFIED' | 'NOT_QUALIFIED';

/**
 * One row per application_id. Sent twice, by design (handover v2):
 * after step 1 (status PARTIAL, so the setter can follow up) and on submit.
 */
function rowFor(appId: string, a: Answers, step: number, status: Status, createdAt: string) {
  const done = status !== 'PARTIAL';
  const digits = a.phone.replace(/\D/g, '');
  const attr = readAttribution();
  const { fbc, fbp } = resolveFbIdentifiers(attr.fbclid);
  return {
    event_name: 'coaching_application',
    application_id: appId,
    created_at: createdAt,
    submitted_at: done ? new Date().toISOString() : '',
    step_reached: String(step),
    status,
    route: done ? routeOf(a) : '',
    // Only Route A leads carry a tier (handover v2, section 5).
    tier: done && routeOf(a) === 'A' ? tierOf(a) : '',
    flag_safety: done ? String(flagSafety(a)) : '',
    flag_private_pay: done ? String(a.decider === GATES.privatePay) : '',
    timing: done ? timingOf(a) : '',
    contact_rule: done ? contactRuleOf(a) : '',
    first_name: a.firstName.trim(),
    whatsapp: digits ? `${a.dialCode}${digits}` : '',
    email: a.email.trim(),
    city: cityOf(a),
    age_band: a.age,
    marital_status: a.marital,
    years_married: a.years,
    children: a.children,
    safety_answer: a.safety,
    situation_text: a.situation.trim(),
    duration: a.duration,
    tried: a.tried.join(', '),
    one_year_text: a.oneYear.trim(),
    belief: a.belief,
    want_most: a.wantMost,
    investment_choice: investmentText(a),
    decider: a.decider,
    start_timing: a.timing,
    notes: a.notes.trim(),
    utm_source: attr.utm_source || '',
    utm_medium: attr.utm_medium || '',
    utm_campaign: attr.utm_campaign || '',
    utm_content: attr.utm_content || '',
    utm_term: attr.utm_term || '',
    fbclid: attr.fbclid || '',
    fbp,
    fbc,
    h1_variant: H1_VARIANT,
    vsl_max_watch_pct: readVideoPct(),
  };
}

async function postRow(row: Record<string, string>): Promise<void> {
  if (!WEBHOOK_URL || !(ANY_HOST || isProductionBrowser())) return;
  try {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(row),
      keepalive: true,
    });
  } catch {
    /* the applicant is never held up by the sheet */
  }
}

/** After step 1: the partial lead, for the setter's follow-up list. */
export function savePartial(appId: string, a: Answers, createdAt: string) {
  void postRow(rowFor(appId, a, 1, 'PARTIAL', createdAt));
}

export async function saveFinal(appId: string, a: Answers, status: Status, createdAt: string) {
  await postRow(rowFor(appId, a, 5, status, createdAt));
}

/* ── Hand-off to the thank-you page ─────────────────────────────────────── */

export type Result = {
  appId: string;
  firstName: string;
  contactRule: string;
  flagSafety: boolean;
};

export function storeResult(r: Result) {
  try {
    sessionStorage.setItem(RESULT_KEY, JSON.stringify(r));
  } catch {
    /* noop */
  }
}

export function readResult(): Result | null {
  try {
    const raw = sessionStorage.getItem(RESULT_KEY);
    return raw ? (JSON.parse(raw) as Result) : null;
  } catch {
    return null;
  }
}

export function whatsappLink(message: string): string {
  return `https://wa.me/${COACHING_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/** Route B: /masterclass?name={first_name}&src=vsl, carrying her UTMs. */
export function routeBLink(firstName: string): string {
  try {
    const url = new URL(COACHING_CONFIG.masterclassUrl, window.location.origin);
    if (firstName.trim()) url.searchParams.set('name', firstName.trim().slice(0, 40));
    url.searchParams.set('src', 'vsl');
    const attr = readAttribution();
    ATTR_FIELDS.forEach((k) => {
      if (attr[k] && !url.searchParams.has(k)) url.searchParams.set(k, attr[k]);
    });
    return url.toString();
  } catch {
    return COACHING_CONFIG.masterclassUrl;
  }
}

/* ── Meta (Conversions API, server side) ────────────────────────────────── */

type ContactDetails = { email?: string; phone?: string; dialCode?: string; firstName?: string; city?: string };

/**
 * One Meta event through /api/capi, with fbp, fbc and (when known) her hashed
 * email and phone for matching. Never carries her answers.
 */
export function coachingEvent(
  name: string,
  eventId: string,
  opts: { contact?: ContactDetails; custom?: Record<string, unknown> } = {}
) {
  if (typeof window === 'undefined' || !isProductionBrowser()) return;
  const c = opts.contact || {};
  const { fbc, fbp } = resolveFbIdentifiers(readAttribution().fbclid);
  const email = (c.email || '').trim();
  void fetch('/api/capi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      event_name: name,
      event_id: eventId,
      event_source_url: window.location.origin + window.location.pathname,
      user_data: {
        email,
        phone: (c.phone || '').replace(/\D/g, ''),
        country_code: c.dialCode || '',
        first_name: (c.firstName || '').trim(),
        city: (c.city || '').trim(),
        country: c.dialCode === '+91' ? 'in' : '',
        external_id: email.toLowerCase(),
        fbc,
        fbp,
      },
      custom_data: opts.custom || {},
    }),
  }).catch(() => undefined);
}
