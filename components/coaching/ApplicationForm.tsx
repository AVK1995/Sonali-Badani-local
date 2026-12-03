'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';

import PhoneField from '@/components/checkout/PhoneField';
import CityField from '@/components/coaching/CityField';
import { FORM, INVEST_LABELS, OPTIONS } from '@/lib/coaching-content';
import { MAX_CUSTOM_AMOUNT } from '@/lib/coaching-config';
import {
  EMPTY_ANSWERS,
  ROUTE_PATH,
  coachingEvent,
  cityOf,
  customAmountNumber,
  formatInr,
  newAppId,
  routeOf,
  saveFinal,
  saveStep,
  storeResult,
  type Answers,
  type InvestChoice,
  type Status,
} from '@/lib/coaching';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOTAL = 6;
const MIN_SITUATION = 40;
const MIN_ONE_YEAR = 20;

type Errors = Record<string, string | undefined>;

/* ── Small pieces ───────────────────────────────────────────────────────── */

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  const cls = 'mb-2 block text-[15px] font-bold leading-snug text-[#1E3A5F] sm:text-[16px]';
  return htmlFor ? (
    <label htmlFor={htmlFor} className={cls}>
      {children}
    </label>
  ) : (
    <p className={cls}>{children}</p>
  );
}

function ErrorLine({ msg }: { msg?: string }) {
  return msg ? <p className="mt-1.5 text-[12.5px] font-semibold text-[#E5795C]">{msg}</p> : null;
}

/** One answer per tap. Large targets, single column. */
function Choices({
  options,
  value,
  onChange,
  error,
}: {
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
}) {
  return (
    <div role="radiogroup" className="space-y-2.5">
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border-2 bg-white px-4 py-3 text-left text-[15px] leading-snug transition-colors ${
              on
                ? 'border-[#F59075] bg-[#F59075]/[0.08] font-semibold'
                : error
                  ? 'border-[#E5795C]/50'
                  : 'border-[#1E3A5F]/12 hover:border-[#1E3A5F]/30'
            }`}
          >
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                on ? 'border-[#F59075] bg-[#F59075]' : 'border-[#1E3A5F]/30'
              }`}
            >
              {on && <span className="h-2 w-2 rounded-full bg-white" />}
            </span>
            {o}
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
            className={`flex min-h-[52px] w-full items-center gap-3 rounded-xl border-2 bg-white px-4 py-3 text-left text-[15px] leading-snug transition-colors ${
              on
                ? 'border-[#F59075] bg-[#F59075]/[0.08] font-semibold'
                : error
                  ? 'border-[#E5795C]/50'
                  : 'border-[#1E3A5F]/12 hover:border-[#1E3A5F]/30'
            }`}
          >
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${
                on ? 'border-[#F59075] bg-[#F59075] text-white' : 'border-[#1E3A5F]/30'
              }`}
            >
              {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
            </span>
            {o}
          </button>
        );
      })}
    </div>
  );
}

const fieldCls = (err?: string) =>
  `w-full rounded-xl border-2 bg-white px-4 py-3.5 text-[16px] text-[#1E3A5F] outline-none transition-colors placeholder:text-[#1E3A5F]/35 ${
    err ? 'border-[#E5795C]/60' : 'border-[#1E3A5F]/12 focus:border-[#1E3A5F]/50'
  }`;

/* ── The form ───────────────────────────────────────────────────────────── */

/**
 * The application, six steps, one block per screen.
 *
 * Answers live in memory only: nothing is pre-filled or remembered between
 * visits (phones are often shared), and everything is cleared on submit. Each
 * finished step is sent to the sheet so partial leads are kept. The whole form
 * is masked from Clarity.
 */
export default function ApplicationForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(EMPTY_ANSWERS);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const appId = useRef('');
  const createdAt = useRef('');
  const topRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    appId.current = newAppId();
    createdAt.current = new Date().toISOString();
  }, []);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: 'start' });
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
      if (a.oneYear.trim().length < MIN_ONE_YEAR) e.oneYear = FORM.errors.situation(MIN_ONE_YEAR);
    }
    if (n === 4) ['belief', 'wantMost'].forEach((k) => req(k as keyof Answers));
    if (n === 5) {
      req('invest');
      if (a.invest === 'CUSTOM') {
        const amt = customAmountNumber(a);
        if (!amt) e.customAmount = FORM.errors.custom;
        else if (amt > MAX_CUSTOM_AMOUNT) e.customAmount = FORM.errors.customMax;
      }
      req('decider');
    }
    if (n === 6) req('timing');
    return e;
  };

  const next = () => {
    const e = validate(step);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    saveStep(appId.current, a, step, createdAt.current);
    if (step === 1) {
      coachingEvent('StartApplication', `${appId.current}_start`, { contact: contact() });
    }
    setStep((s) => s + 1);
  };

  const submit = async () => {
    if (submitting) return;
    const e = validate(6);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    setSubmitting(true);

    const { route, reason, tier } = routeOf(a);
    const status: Status = route === 'support' ? 'REVIEW' : route === 'not_fit' ? 'NOT_A_FIT' : 'QUALIFIED';
    const id = appId.current;

    // The sheet first (briefly awaited), so the row exists before she leaves.
    await Promise.race([saveFinal(id, a, status, createdAt.current), new Promise((r) => setTimeout(r, 2500))]);

    // Meta: VslLead for every submission. For the support route it goes with a
    // neutral URL and no parameters. VslQualified on top for every qualified
    // application (tiers A, B and C alike). Never tier, budget or answers.
    coachingEvent('VslLead', `${id}_lead`, { contact: contact(), neutralUrl: route === 'support' });
    if (route === 'qualified') {
      coachingEvent('VslQualified', `${id}_qualified`, { contact: contact() });
    }

    storeResult({ appId: id, firstName: a.firstName.trim(), route, reason, tier });
    setA(EMPTY_ANSWERS);

    // The support page loads fresh, so no analytics script from this page
    // carries over to it.
    if (route === 'support') window.location.replace(ROUTE_PATH.support);
    else router.push(ROUTE_PATH[route]);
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
            <div className="mt-3 rounded-xl border-l-[3px] border-[#F59075] bg-white/60 py-3 pl-4 pr-3">
              <label htmlFor="c-city-other" className="mb-1.5 block text-[13px] font-semibold text-[#1E3A5F]/75">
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
            errors.consent ? 'border-[#E5795C]/60' : 'border-[#1E3A5F]/12'
          }`}
        >
          <input
            type="checkbox"
            checked={a.consent}
            onChange={(e) => set('consent', e.target.checked)}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${
              a.consent ? 'border-[#F59075] bg-[#F59075] text-white' : 'border-[#1E3A5F]/30'
            }`}
          >
            {a.consent && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
          <span className="text-[13.5px] leading-relaxed text-[#1E3A5F]/80">
            {FORM.fields.consent}{' '}
            <Link href="/privacy-policy" target="_blank" className="font-semibold text-[#E5795C] underline">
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
        <p className="-mt-1 mb-2.5 flex items-center gap-1.5 text-[12.5px] text-[#1E3A5F]/60">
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
        <p className="-mt-1 mb-2.5 text-[12.5px] text-[#1E3A5F]/60">{FORM.fields.triedHelp}</p>
        <MultiChoices options={OPTIONS.tried} value={a.tried} onChange={(v) => set('tried', v)} error={!!errors.tried} />
        <ErrorLine msg={errors.tried} />
      </div>
      <div>
        <Label htmlFor="c-oneyear">{FORM.fields.oneYear}</Label>
        <textarea
          id="c-oneyear"
          rows={3}
          value={a.oneYear}
          onChange={(e) => set('oneYear', e.target.value)}
          className={`${fieldCls(errors.oneYear)} resize-y`}
        />
        <ErrorLine msg={errors.oneYear} />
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

  const investOptions: { value: InvestChoice; label: string }[] = [
    { value: 'TIER_A', label: INVEST_LABELS.TIER_A },
    { value: 'TIER_B', label: INVEST_LABELS.TIER_B },
    { value: 'CUSTOM', label: '' },
    { value: 'NONE', label: INVEST_LABELS.NONE },
  ];

  const step5 = (
    <div className="space-y-6">
      <p className="rounded-2xl bg-white p-4 text-[14.5px] leading-relaxed text-[#1E3A5F]/85 sm:p-5">
        {FORM.fields.investIntro}
      </p>
      <div>
        <Label>{FORM.fields.invest}</Label>
        <div role="radiogroup" className="space-y-2.5">
          {investOptions.map((o) => {
            const on = a.invest === o.value;
            const radio = (
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                  on ? 'border-[#F59075] bg-[#F59075]' : 'border-[#1E3A5F]/30'
                }`}
              >
                {on && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>
            );
            const box = `flex w-full items-start gap-3 rounded-xl border-2 bg-white px-4 py-3.5 text-left text-[15px] leading-snug transition-colors ${
              on ? 'border-[#F59075] bg-[#F59075]/[0.08] font-semibold' : errors.invest ? 'border-[#E5795C]/50' : 'border-[#1E3A5F]/12'
            }`;
            if (o.value === 'CUSTOM') {
              return (
                <div key="custom" role="radio" aria-checked={on} onClick={() => set('invest', 'CUSTOM')} className={`${box} cursor-pointer !items-start sm:!items-center [&>span:first-child]:mt-[10px] sm:[&>span:first-child]:mt-0`}>
                  {radio}
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-2">
                    <span>{FORM.fields.customLead}</span>
                    <span className="inline-flex items-center rounded-lg border-2 border-[#1E3A5F]/15 bg-white px-2.5 py-1.5 font-normal focus-within:border-[#1E3A5F]/50">
                      <span className="mr-1 font-semibold">₹</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        aria-label="Amount in rupees"
                        value={a.customAmount}
                        onFocus={() => set('invest', 'CUSTOM')}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, '').slice(0, 7);
                          set('customAmount', formatInr(digits));
                          if (a.invest !== 'CUSTOM') set('invest', 'CUSTOM');
                        }}
                        className="w-[110px] bg-transparent text-[16px] outline-none"
                      />
                    </span>
                    <span>{FORM.fields.customTail}</span>
                  </span>
                </div>
              );
            }
            return (
              <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => set('invest', o.value)} className={box}>
                {radio}
                {o.label}
              </button>
            );
          })}
        </div>
        <ErrorLine msg={errors.invest || errors.customAmount} />
        <p className="mt-2.5 text-[12.5px] text-[#1E3A5F]/60">{FORM.fields.investGst}</p>
      </div>
      <div>
        <Label>{FORM.fields.decider}</Label>
        <Choices options={OPTIONS.decider} value={a.decider} onChange={(v) => set('decider', v)} error={!!errors.decider} />
        <ErrorLine msg={errors.decider} />
      </div>
    </div>
  );

  const step6 = (
    <div className="space-y-6">
      <div>
        <Label>{FORM.fields.timing}</Label>
        <Choices options={OPTIONS.timing} value={a.timing} onChange={(v) => set('timing', v)} error={!!errors.timing} />
        <ErrorLine msg={errors.timing} />
      </div>
      <div>
        <Label htmlFor="c-notes">{FORM.fields.notes}</Label>
        <p className="-mt-1 mb-2.5 text-[12.5px] text-[#1E3A5F]/60">{FORM.fields.notesHelp}</p>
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

  const body = [step1, step2, step3, step4, step5, step6][step - 1];

  return (
    <div ref={topRef} data-clarity-mask="true" className="mx-auto w-full max-w-[560px] px-4 pb-16 pt-6 sm:pt-10">
      {/* Progress */}
      <div>
        <div className="flex items-baseline justify-between">
          <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#E5795C]">
            {FORM.stepLabel(step, TOTAL)}
          </p>
          <p className="text-[12px] text-[#1E3A5F]/55">{FORM.steps[step - 1].title}</p>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1E3A5F]/10">
          <div
            className="h-full rounded-full bg-[#F59075] transition-[width] duration-500"
            style={{ width: `${(step / TOTAL) * 100}%` }}
          />
        </div>
      </div>

      <h1 className="vsl-serif mt-6 text-[24px] font-bold sm:text-[28px]">{FORM.steps[step - 1].title}</h1>

      <div key={step} className="mt-5 [animation:fade-in_300ms_ease-out_both]">
        {body}
      </div>

      <div className="mt-8 flex items-center gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            disabled={submitting}
            className="flex min-h-[56px] items-center gap-1.5 rounded-full border-2 border-[#1E3A5F]/20 bg-white px-5 text-[15px] font-semibold text-[#1E3A5F] transition-colors hover:border-[#1E3A5F]/45"
          >
            <ArrowLeft className="h-4 w-4" />
            {FORM.back}
          </button>
        )}
        {step < TOTAL ? (
          <button type="button" onClick={next} className="vsl-btn flex-1">
            {FORM.next}
            <ArrowRight className="h-[18px] w-[18px]" />
          </button>
        ) : (
          <button type="button" onClick={submit} disabled={submitting} className="vsl-btn flex-1">
            {submitting ? FORM.submitting : FORM.submit}
            {!submitting && <ArrowRight className="h-[18px] w-[18px]" />}
          </button>
        )}
      </div>

      <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#1E3A5F]/50">
        <Lock className="h-3 w-3 shrink-0" />
        {FORM.private}
      </p>
    </div>
  );
}
