/**
 * Personal coaching funnel (/vsl): routing, tiers, the sheet webhook, the
 * session hand-off to the result pages, and the Meta events.
 *
 * Privacy rules from the spec, enforced here:
 *  - Answers are never remembered between visits (phones are often shared).
 *    The form holds them in memory only. The one thing kept is a small,
 *    tab-only record of where she was routed, so the result page can open.
 *  - Situation text, safety, tier and budget go to the sheet webhook only,
 *    never to Meta or any analytics tool.
 *  - A woman routed to the support page is reported to Meta server side only,
 *    with a neutral URL and no parameters.
 */
import { isProductionBrowser } from './production-gate';
import { resolveFbIdentifiers } from './tracking';
import { COACHING_CONFIG } from './coaching-config';
import { GATES, INVEST_LABELS } from './coaching-content';

const WEBHOOK_URL = process.env.NEXT_PUBLIC_PABBLY_COACHING_WEBHOOK_URL;
/** Lets the coaching webhook fire on localhost and previews, for testing only. */
const ANY_HOST = process.env.NEXT_PUBLIC_COACHING_WEBHOOK_TEST === 'true';

const RESULT_KEY = 'COACHING_RESULT';
const ATTR_KEY = 'COACHING_ATTR';
const VIDEO_KEY = 'COACHING_VIDEO_PCT';

/* ── Answers ────────────────────────────────────────────────────────────── */

export type InvestChoice = 'TIER_A' | 'TIER_B' | 'CUSTOM' | 'NONE' | '';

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
  customAmount: string;
  decider: string;
  timing: string;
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
  customAmount: '',
  decider: '',
  timing: '',
  notes: '',
};

/** Her city: the one she typed when she chose "Other", otherwise her pick. */
export function cityOf(a: Answers): string {
  return a.city === 'Other' ? a.cityOther.trim() : a.city.trim();
}

/** Her investment answer as one line of text, the way she saw it. */
export function investmentText(a: Answers): string {
  if (a.invest === 'TIER_A') return INVEST_LABELS.TIER_A;
  if (a.invest === 'TIER_B') return INVEST_LABELS.TIER_B;
  if (a.invest === 'NONE') return INVEST_LABELS.NONE;
  if (a.invest === 'CUSTOM') return INVEST_LABELS.custom(formatInr(String(customAmountNumber(a))));
  return '';
}

/* ── Routing ────────────────────────────────────────────────────────────── */

export type Route = 'support' | 'not_fit' | 'qualified';
export type Tier = 'A' | 'B' | 'C' | '';

export function customAmountNumber(a: Answers): number {
  const n = Number(a.customAmount.replace(/\D/g, ''));
  return Number.isFinite(n) ? n : 0;
}

export function tierOf(a: Answers): Tier {
  if (a.invest === 'TIER_A') return 'A';
  if (a.invest === 'TIER_B') return 'B';
  if (a.invest === 'CUSTOM') {
    const n = customAmountNumber(a);
    if (n >= 150_000) return 'A';
    if (n >= 50_000) return 'B';
    if (n >= COACHING_CONFIG.minCustomAmount) return 'C';
  }
  return '';
}

/** The spec's routing order, section 6. The first rule that matches wins. */
export function routeOf(a: Answers): { route: Route; reason: '' | 'budget' | 'not_married'; tier: Tier } {
  if (a.safety === GATES.safetyYes) return { route: 'support', reason: '', tier: '' };
  if (a.marital === GATES.notMarried) return { route: 'not_fit', reason: 'not_married', tier: '' };
  const tier = tierOf(a);
  if (a.invest === 'NONE' || !tier) return { route: 'not_fit', reason: 'budget', tier: '' };
  return { route: 'qualified', reason: '', tier };
}

export function flagsOf(a: Answers): string[] {
  const f: string[] = [];
  if (a.safety === GATES.safetyUnsure) f.push('SAFETY_CHECK');
  if (a.marital === GATES.divorce) f.push('DIVORCE_FLAG');
  if (a.belief === GATES.beliefHim) f.push('BELIEF_FLAG');
  return f;
}

export const ROUTE_PATH: Record<Route, string> = {
  qualified: '/vsl/next-step',
  not_fit: '/vsl/webinar',
  support: '/vsl/info',
};

/* ── Ids ────────────────────────────────────────────────────────────────── */

/** "SB-48213". Short and readable, so the team can find the row in the sheet. */
export function newAppId(): string {
  const n = Math.floor(10000 + Math.random() * 90000);
  return `SB-${n}`;
}

/** Indian digit grouping: 150000 -> "1,50,000". */
export function formatInr(digits: string): string {
  const n = digits.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  if (!n) return '';
  return Number(n).toLocaleString('en-IN');
}

/* ── Attribution and video progress (tab only, never answers) ───────────── */

const ATTR_FIELDS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;

/** Called on the VSL page: keep the ad's UTMs for the sheet and the webinar link. */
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
    return sessionStorage.getItem(VIDEO_KEY) || '';
  } catch {
    return '';
  }
}

/* ── Sheet webhook ──────────────────────────────────────────────────────── */

export type Status = 'PARTIAL' | 'QUALIFIED' | 'NOT_A_FIT' | 'REVIEW';

function rowFor(appId: string, a: Answers, step: number, status: Status, createdAt: string) {
  const r = status === 'PARTIAL' ? null : routeOf(a);
  const digits = a.phone.replace(/\D/g, '');
  return {
    event_name: 'coaching_application',
    app_id: appId,
    created_at: createdAt,
    updated_at: new Date().toISOString(),
    step_reached: String(step),
    status,
    tier: r?.tier || '',
    not_fit_reason: r?.reason || '',
    flags: flagsOf(a).join(', '),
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
    // One column, as she saw it: a typed amount is written into the sentence.
    investment_choice: investmentText(a),
    decider: a.decider,
    start_timing: a.timing,
    notes: a.notes.trim(),
    ...Object.fromEntries(ATTR_FIELDS.map((k) => [k, readAttribution()[k] || ''])),
    video_watch_pct: readVideoPct(),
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

/** Save progress after a step. One row per app_id: the sheet updates it in place. */
export function saveStep(appId: string, a: Answers, step: number, createdAt: string) {
  void postRow(rowFor(appId, a, step, 'PARTIAL', createdAt));
}

export async function saveFinal(appId: string, a: Answers, status: Status, createdAt: string) {
  await postRow(rowFor(appId, a, 6, status, createdAt));
}

/* ── Hand-off to the result page ────────────────────────────────────────── */

export type Result = {
  appId: string;
  firstName: string;
  route: Route;
  reason: '' | 'budget' | 'not_married';
  tier: Tier;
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

/** The webinar link for a not-a-fit applicant, carrying her UTMs and src=coaching_form. */
export function masterclassLink(): string {
  try {
    const url = new URL(COACHING_CONFIG.masterclassUrl, window.location.origin);
    const attr = readAttribution();
    ATTR_FIELDS.forEach((k) => {
      if (attr[k] && !url.searchParams.has(k)) url.searchParams.set(k, attr[k]);
    });
    url.searchParams.set('src', 'coaching_form');
    return url.toString();
  } catch {
    return COACHING_CONFIG.masterclassUrl;
  }
}

/* ── Meta (Conversions API, server side) ────────────────────────────────── */

type Contact = { email?: string; phone?: string; dialCode?: string; firstName?: string; city?: string };

/**
 * One Meta event through /api/capi. Never carries answers: only the event name,
 * a deduplicating id, and (for matching) hashed contact details.
 * `neutralUrl` replaces the page address, for the support route.
 */
export function coachingEvent(
  name: string,
  eventId: string,
  opts: { contact?: Contact; custom?: Record<string, unknown>; neutralUrl?: boolean } = {}
) {
  if (typeof window === 'undefined' || !isProductionBrowser()) return;
  const c = opts.contact || {};
  const { fbc, fbp } = opts.neutralUrl ? { fbc: '', fbp: '' } : resolveFbIdentifiers(readAttribution().fbclid);
  const email = (c.email || '').trim();
  void fetch('/api/capi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      event_name: name,
      event_id: eventId,
      event_source_url: opts.neutralUrl
        ? `${window.location.origin}/vsl/thank-you`
        : window.location.origin + window.location.pathname,
      user_data: {
        email,
        phone: (c.phone || '').replace(/\D/g, ''),
        country_code: c.dialCode || '',
        first_name: (c.firstName || '').trim(),
        city: opts.neutralUrl ? '' : (c.city || '').trim(),
        country: c.dialCode === '+91' ? 'in' : '',
        external_id: email.toLowerCase(),
        fbc,
        fbp,
      },
      custom_data: opts.neutralUrl ? {} : opts.custom || {},
    }),
  }).catch(() => undefined);
}
