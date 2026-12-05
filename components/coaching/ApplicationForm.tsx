'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';

import PhoneField from '@/components/checkout/PhoneField';
import CityField from '@/components/coaching/CityField';
import { CONTACT, FORM, INVEST_LABELS, OPTIONS } from '@/lib/coaching-content';
import {
  EMPTY_ANSWERS,
  cityOf,
  coachingEvent,
  contactRuleOf,
  flagSafety,
  newAppId,
  routeBLink,
  routeOf,
  saveFinal,
  savePartial,
  storeResult,
  type Answers,
  type ContactPref,
  type InvestChoice,
} from '@/lib/coaching';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOTAL = 5;
const MIN_SITUATION = 15;

type Errors = Record<string, string | undefined>;

/* ── Small pieces ───────────────────────────────────────────────────────── */

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  const cls = 'mb-2 block text-[16px] font-bold leading-snug text-[#203F5C] sm:text-[17px]';
  return htmlFor ? (
    <label htmlFor={htmlFor} className={cls}>
      {children}
    </label>
  ) : (
    <p className={cls}>{children}</p>
  );
}

function Help({ children }: { children: React.ReactNode }) {
  return <p className="-mt-1 mb-2.5 text-[13px] text-[#3E4C5E]/70">{children}</p>;
}

function ErrorLine({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1.5 text-[13px] font-semibold text-[#C8765F]">{msg}</p> : null;
}

/** Selected: coral 2px border, coral-soft background, filled radio or box. */
const optionCls = (on: boolean, error?: boolean) =>
  `flex min-h-[54px] w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-[16px] leading-snug transition-colors ${
    on
      ? 'border-[#D9806A] bg-[#F3D9D0] font-semibold text-[#203F5C]'
      : error
        ? 'border-[#C8765F]/60 bg-white text-[#3E4C5E]'
        : 'border-[#203F5C]/12 bg-white text-[#3E4C5E] hover:border-[#203F5C]/30'
  }`;

function Radio({ on }: { on: boolean }) {
  return (
    <span
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
        on ? 'border-[#D9806A] bg-[#D9806A]' : 'border-[#203F5C]/30 bg-white'
      }`}
    >
      {on && <span className="h-2 w-2 rounded-full bg-white" />}
    </span>
  );
}

function Box({ on }: { on: boolean }) {
  return (
    <span
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${
        on ? 'border-[#D9806A] bg-[#D9806A] text-white' : 'border-[#203F5C]/30 bg-white'
      }`}
    >
      {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
    </span>
  );
}

/** One answer per tap. Large targets, single column. */
function Choices({
  options,
  value,
  onChange,
  error,
}: {
  options: readonly { value: string; label: string }[] | readonly string[];
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
}) {
  const list = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  return (
    <div role="radiogroup" className="space-y-2.5">
      {list.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={optionCls(on, error)}
          >
            <Radio on={on} />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Any number of answers. */
function MultiChoices({
  options,
  value,
  onChange,
  error,
}: {
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
  error?: boolean;
}) {
  return (
    <div role="group" className="space-y-2.5">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            role="checkbox"
            aria-checked={on}
            onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
            className={optionCls(on, error)}
          >
            <Box on={on} />
            {o}
          </button>
        );
      })}
    </div>
  );
}

const fieldCls = (err?: string) =>
  `w-full rounded-xl border-2 bg-white px-4 py-3.5 text-[16px] text-[#203F5C] outline-none transition-colors placeholder:text-[#3E4C5E]/40 ${
    err ? 'border-[#C8765F]/60' : 'border-[#203F5C]/12 focus:border-[#203F5C]/50'
  }`;

const INVEST_OPTIONS: { value: Exclude<InvestChoice, ''>; label: string }[] = [
  { value: 'TIER_A', label: INVEST_LABELS.TIER_A },
  { value: 'TIER_B', label: INVEST_LABELS.TIER_B },
  { value: 'RANGE', label: INVEST_LABELS.RANGE },
  { value: 'LOW', label: INVEST_LABELS.LOW },
  { value: 'NONE', label: INVEST_LABELS.NONE },
];

const CONTACT_OPTIONS: { value: Exclude<ContactPref, ''>; label: string }[] = [
  { value: 'anytime', label: CONTACT.anytime },
  { value: 'times', label: CONTACT.times },
  { value: 'message_first', label: CONTACT.messageFirst },
];

/* ── The form ───────────────────────────────────────────────────────────── */

/**
 * The application, five steps, one block per screen (handover v2, section 4).
 *
 * Answers live in memory only: nothing is pre-filled or remembered between
 * visits, and everything is cleared on submit. Step 1 saves a partial lead.
 * The whole form is masked from Clarity.
 */
export default function ApplicationForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(EMPTY_ANSWERS);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const appId = useRef('');
  const createdAt = useRef('');
  const partialSent = useRef(false);
  const topRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    appId.current = newAppId();
    createdAt.current = new Date().toISOString();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  // Choosing "Other" puts her straight into the box that opens beneath it.
  useEffect(() => {
    if (a.city !== 'Other') return;
    const t = window.setTimeout(() => document.getElementById('c-city-other')?.focus({ preventScroll: true }), 120);
    return () => window.clearTimeout(t);
  }, [a.city]);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setA((prev) => ({ ...prev, [k]: v }));
    if (errors[k as string]) setErrors((e) => ({ ...e, [k as string]: undefined }));
  };

  const contact = () => ({
    email: a.email,
    phone: a.phone,
    dialCode: a.dialCode,
    firstName: a.firstName,
    city: cityOf(a),
  });

  /* ── Validation per step ── */

  const validate = (n: number): Errors => {
    const e: Errors = {};
    const req = (k: keyof Answers) => {
      const v = a[k];
      if (Array.isArray(v) ? v.length === 0 : !v) e[k] = FORM.errors.required;
    };
    if (n === 1) {
      if (!a.firstName.trim()) e.firstName = FORM.errors.firstName;
      const digits = a.phone.replace(/\D/g, '');
      if (a.dialCode === '+91' ? digits.length !== 10 : digits.length < 7) {
        e.phone = a.dialCode === '+91' ? FORM.errors.phone : FORM.errors.phoneIntl;
      }
      if (!EMAIL_RE.test(a.email.trim())) e.email = FORM.errors.email;
      if (!a.city.trim()) e.city = FORM.errors.city;
      else if (a.city === 'Other' && !a.cityOther.trim()) e.cityOther = FORM.errors.cityOther;
      req('age');
      if (!a.consent) e.consent = FORM.errors.consent;
    }
    if (n === 2) ['marital', 'years', 'children', 'safety'].forEach((k) => req(k as keyof Answers));
    if (n === 3) {
      if (a.situation.trim().length < MIN_SITUATION) e.situation = FORM.errors.situation(MIN_SITUATION);
      req('duration');
      if (a.tried.length === 0) e.tried = FORM.errors.tried;
    }
    if (n === 4) ['belief', 'wantMost'].forEach((k) => req(k as keyof Answers));
    if (n === 5) {
      ['invest', 'decider', 'timing', 'contact'].forEach((k) => req(k as keyof Answers));
      if (a.contact === 'times' && a.contactTimes.length === 0) e.contactTimes = FORM.errors.contactTimes;
    }
    return e;
  };

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    if (step === 1 && !partialSent.current) {
      // The partial lead, for the setter's follow-up list, plus StartApplication.
      // Once only: going back to step 1 and on again never sends it twice.
      partialSent.current = true;
      savePartial(appId.current, a, createdAt.current);
      coachingEvent('StartApplication', `${appId.current}_start`, { contact: contact() });
    }
    setStep((s) => s + 1);
  };

  const submit = async () => {
    if (submitting) return;
    const e = validate(5);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    setSubmitting(true);

    const route = routeOf(a);
    const id = appId.current;

    // The sheet first (briefly awaited), so the row exists before she leaves.
    await Promise.race([
      saveFinal(id, a, route === 'A' ? 'QUALIFIED' : 'NOT_QUALIFIED', createdAt.current),
      new Promise((r) => setTimeout(r, 2500)),
    ]);

    // Meta: VslLead for every completed form; then VslQualified (Route A) or
    // CourseRoute (Route B). Never her answers.
    coachingEvent('VslLead', `${id}_lead`, { contact: contact() });
    coachingEvent(route === 'A' ? 'VslQualified' : 'CourseRoute', `${id}_route`, { contact: contact() });

    const firstName = a.firstName.trim();
    if (route === 'A') {
      storeResult({ appId: id, firstName, contactRule: contactRuleOf(a), flagSafety: flagSafety(a) });
      setA(EMPTY_ANSWERS);
      router.push('/vsl/thank-you');
    } else {
      const link = routeBLink(firstName);
      setA(EMPTY_ANSWERS);
      window.location.assign(link);
    }
  };

  /* ── Steps ── */

  const step1 = (
    <div className="space-y-5">
      <div>
        <Label htmlFor="c-first">{FORM.fields.firstName}</Label>
        <input
          id="c-first"
          type="text"
          autoComplete="off"
          value={a.firstName}
          onChange={(e) => set('firstName', e.target.value)}
          className={fieldCls(errors.firstName)}
        />
        <ErrorLine msg={errors.firstName} />
      </div>
      <div>
        <Label>{FORM.fields.whatsapp}</Label>
        <PhoneField
          error={!!errors.phone}
          onParts={(p) => {
            setA((prev) => ({ ...prev, dialCode: p.dialCode, countryIso: p.country, phone: p.national }));
            if (errors.phone) setErrors((x) => ({ ...x, phone: undefined }));
          }}
        />
        <ErrorLine msg={errors.phone} />
      </div>
      <div>
        <Label htmlFor="c-email">{FORM.fields.email}</Label>
        <input
          id="c-email"
          type="email"
          inputMode="email"
          autoComplete="off"
          value={a.email}
          onChange={(e) => set('email', e.target.value)}
          className={fieldCls(errors.email)}
        />
        <ErrorLine msg={errors.email} />
      </div>
      <div>
        <Label htmlFor="c-city">{FORM.fields.city}</Label>
        <CityField
          id="c-city"
          value={a.city}
          onChange={(v) => set('city', v)}
          options={OPTIONS.cities}
          placeholder={FORM.fields.cityPlaceholder}
          error={!!errors.city}
        />
        <ErrorLine msg={errors.city} />
        {/* "Other": a box slides open beneath to type her city. */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            a.city === 'Other' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-3 rounded-xl border-l-[3px] border-[#D9806A] bg-white/60 py-3 pl-4 pr-3">
              <label htmlFor="c-city-other" className="mb-1.5 block text-[13px] font-semibold text-[#3E4C5E]">
                {FORM.fields.cityOther}
              </label>
              <input
                id="c-city-other"
                type="text"
                autoComplete="off"
                tabIndex={a.city === 'Other' ? undefined : -1}
                placeholder={FORM.fields.cityOtherPlaceholder}
                value={a.cityOther}
                onChange={(e) => set('cityOther', e.target.value)}
                className={fieldCls(errors.cityOther)}
              />
              <ErrorLine msg={errors.cityOther} />
            </div>
          </div>
        </div>
      </div>
      <div>
        <Label>{FORM.fields.age}</Label>
        <Choices options={OPTIONS.age} value={a.age} onChange={(v) => set('age', v)} error={!!errors.age} />
        <ErrorLine msg={errors.age} />
      </div>
      <div>
        <label
          className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 bg-white p-4 ${
            errors.consent ? 'border-[#C8765F]/60' : a.consent ? 'border-[#D9806A]' : 'border-[#203F5C]/12'
          }`}
        >
          <input
            type="checkbox"
            checked={a.consent}
            onChange={(e) => set('consent', e.target.checked)}
            className="sr-only"
          />
          <span aria-hidden="true" className="mt-0.5">
            <Box on={a.consent} />
          </span>
          <span className="text-[14px] leading-relaxed text-[#3E4C5E]">
            {FORM.fields.consent}{' '}
            <Link href="/privacy-policy" target="_blank" className="font-semibold text-[#C8765F] underline">
              {FORM.fields.consentLink}
            </Link>
          </span>
        </label>
        <ErrorLine msg={errors.consent} />
      </div>
    </div>
  );

  const step2 = (
    <div className="space-y-6">
      <div>
        <Label>{FORM.fields.marital}</Label>
        <Choices options={OPTIONS.marital} value={a.marital} onChange={(v) => set('marital', v)} error={!!errors.marital} />
        <ErrorLine msg={errors.marital} />
      </div>
      <div>
        <Label>{FORM.fields.years}</Label>
        <Choices options={OPTIONS.years} value={a.years} onChange={(v) => set('years', v)} error={!!errors.years} />
        <ErrorLine msg={errors.years} />
      </div>
      <div>
        <Label>{FORM.fields.children}</Label>
        <Choices options={OPTIONS.children} value={a.children} onChange={(v) => set('children', v)} error={!!errors.children} />
        <ErrorLine msg={errors.children} />
      </div>
      <div>
        <Label>{FORM.fields.safety}</Label>
        <p className="-mt-1 mb-2.5 flex items-center gap-1.5 text-[13px] text-[#3E4C5E]/70">
          <Lock className="h-3.5 w-3.5 shrink-0" />
          {FORM.fields.safetyHelp}
        </p>
        <Choices options={OPTIONS.safety} value={a.safety} onChange={(v) => set('safety', v)} error={!!errors.safety} />
        <ErrorLine msg={errors.safety} />
      </div>
    </div>
  );

  const step3 = (
    <div className="space-y-6">
      <div>
        <Label htmlFor="c-situation">{FORM.fields.situation}</Label>
        <textarea
          id="c-situation"
          rows={4}
          placeholder={FORM.fields.situationPlaceholder}
          value={a.situation}
          onChange={(e) => set('situation', e.target.value)}
          className={`${fieldCls(errors.situation)} resize-y`}
        />
        <ErrorLine msg={errors.situation} />
      </div>
      <div>
        <Label>{FORM.fields.duration}</Label>
        <Choices options={OPTIONS.duration} value={a.duration} onChange={(v) => set('duration', v)} error={!!errors.duration} />
        <ErrorLine msg={errors.duration} />
      </div>
      <div>
        <Label>{FORM.fields.tried}</Label>
        <Help>{FORM.fields.triedHelp}</Help>
        <MultiChoices options={OPTIONS.tried} value={a.tried} onChange={(v) => set('tried', v)} error={!!errors.tried} />
        <ErrorLine msg={errors.tried} />
      </div>
      <div>
        <Label htmlFor="c-oneyear">{FORM.fields.oneYear}</Label>
        <Help>{FORM.fields.optional}</Help>
        <textarea
          id="c-oneyear"
          rows={3}
          value={a.oneYear}
          onChange={(e) => set('oneYear', e.target.value)}
          className={`${fieldCls()} resize-y`}
        />
      </div>
    </div>
  );

  const step4 = (
    <div className="space-y-6">
      <div>
        <Label>{FORM.fields.belief}</Label>
        <Choices options={OPTIONS.belief} value={a.belief} onChange={(v) => set('belief', v)} error={!!errors.belief} />
        <ErrorLine msg={errors.belief} />
      </div>
      <div>
        <Label>{FORM.fields.wantMost}</Label>
        <Choices options={OPTIONS.wantMost} value={a.wantMost} onChange={(v) => set('wantMost', v)} error={!!errors.wantMost} />
        <ErrorLine msg={errors.wantMost} />
      </div>
    </div>
  );

  const step5 = (
    <div className="space-y-7">
      <p className="rounded-2xl bg-white p-4 text-[15px] leading-relaxed text-[#3E4C5E] sm:p-5">{FORM.fields.investIntro}</p>
      <div>
        <Label>{FORM.fields.invest}</Label>
        <Choices
          options={INVEST_OPTIONS}
          value={a.invest}
          onChange={(v) => set('invest', v as InvestChoice)}
          error={!!errors.invest}
        />
        <ErrorLine msg={errors.invest} />
        <p className="mt-2.5 text-[13px] text-[#3E4C5E]/70">{FORM.fields.investGst}</p>
      </div>
      <div>
        <Label>{FORM.fields.decider}</Label>
        <Choices options={OPTIONS.decider} value={a.decider} onChange={(v) => set('decider', v)} error={!!errors.decider} />
        <ErrorLine msg={errors.decider} />
      </div>
      <div>
        <Label>{FORM.fields.timing}</Label>
        <Choices options={OPTIONS.timing} value={a.timing} onChange={(v) => set('timing', v)} error={!!errors.timing} />
        <ErrorLine msg={errors.timing} />
      </div>
      <div>
        <Label>{FORM.fields.contact}</Label>
        <Choices
          options={CONTACT_OPTIONS}
          value={a.contact}
          onChange={(v) => set('contact', v as ContactPref)}
          error={!!errors.contact}
        />
        <ErrorLine msg={errors.contact} />
        {/* "Only at certain times": the time chips slide open beneath. */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            a.contact === 'times' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="mt-3 rounded-xl border-l-[3px] border-[#D9806A] bg-white/60 py-3 pl-4 pr-3">
              <p className="mb-2.5 text-[13px] font-semibold text-[#3E4C5E]">{FORM.fields.contactTimes}</p>
              <div role="group" className="flex flex-wrap gap-2">
                {OPTIONS.contactTimes.map((t) => {
                  const on = a.contactTimes.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      tabIndex={a.contact === 'times' ? undefined : -1}
                      onClick={() =>
                        set('contactTimes', on ? a.contactTimes.filter((x) => x !== t) : [...a.contactTimes, t])
                      }
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border-2 px-4 text-[14.5px] transition-colors ${
                        on
                          ? 'border-[#D9806A] bg-[#F3D9D0] font-semibold text-[#203F5C]'
                          : 'border-[#203F5C]/15 bg-white text-[#3E4C5E] hover:border-[#203F5C]/35'
                      }`}
                    >
                      {on && <Check className="h-4 w-4" strokeWidth={2.5} />}
                      {t}
                    </button>
                  );
                })}
              </div>
              <ErrorLine msg={errors.contactTimes} />
            </div>
          </div>
        </div>
      </div>
      <div>
        <Label htmlFor="c-notes">{FORM.fields.notes}</Label>
        <Help>{FORM.fields.optional}</Help>
        <textarea
          id="c-notes"
          rows={3}
          value={a.notes}
          onChange={(e) => set('notes', e.target.value)}
          className={`${fieldCls()} resize-y`}
        />
      </div>
    </div>
  );

  const body = [step1, step2, step3, step4, step5][step - 1];

  return (
    <div ref={topRef} data-clarity-mask="true" className="mx-auto w-full max-w-[560px] px-4 pb-16 pt-6 sm:pt-10">
      {/* Progress */}
      <div>
        <div className="flex items-baseline justify-between">
          <p className="vsl-eyebrow">{FORM.stepLabel(step, TOTAL)}</p>
          <p className="text-[13px] text-[#3E4C5E]/70">{FORM.steps[step - 1].title}</p>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#203F5C]/10">
          <div
            className="h-full rounded-full bg-[#D9806A] transition-[width] duration-500"
            style={{ width: `${(step / TOTAL) * 100}%` }}
          />
        </div>
      </div>

      <h1 className="vsl-serif mt-6 text-[26px] font-semibold text-[#203F5C] sm:text-[30px]">{FORM.steps[step - 1].title}</h1>

      <div key={step} className="mt-5 [animation:fade-in_300ms_ease-out_both]">
        {body}
      </div>

      <div className="mt-8 flex items-center gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            disabled={submitting}
            className="flex min-h-[60px] items-center gap-1.5 rounded-full border-2 border-[#203F5C]/20 bg-white px-5 text-[16px] font-semibold text-[#203F5C] transition-colors hover:border-[#203F5C]/45"
          >
            <ArrowLeft className="h-4 w-4" />
            {FORM.back}
          </button>
        )}
        {step < TOTAL ? (
          <button type="button" onClick={next} className="vsl-btn flex-1">
            {FORM.next}
            <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <button type="button" onClick={submit} disabled={submitting} className="vsl-btn flex-1">
            {submitting ? FORM.submitting : FORM.submit}
            {!submitting && <ArrowRight className="h-5 w-5" />}
          </button>
        )}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[13px] text-[#3E4C5E]/60">
        <Lock className="h-3.5 w-3.5 shrink-0" />
        {FORM.private}
      </p>
    </div>
  );
}
