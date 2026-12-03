'use client';

import { useEffect, useState } from 'react';

import { ArrowRight, CalendarDays, MessageCircle, Phone } from 'lucide-react';

import Testimonials from '@/components/webinar/Testimonials';
import { COACHING_CONFIG } from '@/lib/coaching-config';
import { RESULT } from '@/lib/coaching-content';
import {
  coachingEvent,
  masterclassLink,
  readResult,
  whatsappLink,
  type Result,
  type Route,
} from '@/lib/coaching';

/**
 * The result pages are open to anyone, with no redirect. When she has just
 * applied in this tab, her first name and reference fill in from the tab
 * session; otherwise the page shows without them.
 */
function useResult(route: Route): Result | null {
  const [r, setR] = useState<Result | null>(null);
  useEffect(() => {
    const found = readResult();
    setR(
      found && found.route === route
        ? found
        : { appId: '', firstName: '', route, reason: 'budget', tier: '' }
    );
  }, [route]);
  return r;
}

/** "Hi, my reference is SB-12345." or, with no application, just "Hi". */
const waText = (appId: string) => (appId ? RESULT.waMessage(appId) : 'Hi');
/** A fresh id for an event that has no application to tie it to. */
const evId = (appId: string, suffix: string) =>
  `${appId || `vsl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`}_${suffix}`;

const Blank = () => <div className="min-h-[60vh]" aria-busy="true" />;

/* ── A. Qualified ───────────────────────────────────────────────────────── */

export function QualifiedResult() {
  const r = useResult('qualified');
  if (!r) return <Blank />;
  const t = RESULT.qualified;

  // One boxed column for the whole page: heading, steps, button and the
  // client messages all share the same width.
  return (
    <div className="mx-auto max-w-[820px] px-4 pb-16 pt-8 sm:pt-14">
      <div className="text-center">
        <h1 className="vsl-serif text-[26px] font-bold leading-tight sm:text-[36px]">{t.headline(r.firstName)}</h1>
        <p className="mx-auto mt-4 max-w-[600px] text-[15.5px] leading-relaxed text-[#1E3A5F]/80 sm:text-[17px]">
          {t.lead}
        </p>
      </div>

      <ol className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {t.steps.map((s, i) => (
          <li
            key={s}
            className="flex gap-3.5 rounded-2xl bg-white p-4 shadow-[0_10px_30px_-22px_rgba(30,58,95,0.5)] sm:flex-col sm:gap-3 sm:p-5"
          >
            <span className="vsl-serif grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1E3A5F] text-[15px] font-bold text-white">
              {i + 1}
            </span>
            <span className="pt-1 text-[15px] leading-relaxed sm:pt-0">{s}</span>
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-8 max-w-[560px]">
        <a
          href={whatsappLink(waText(r.appId))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            coachingEvent('Contact', evId(r.appId, 'contact'));
          }}
          className="vsl-btn vsl-btn-wa w-full !py-4 text-[16px]"
        >
          <MessageCircle className="h-5 w-5 shrink-0" />
          {t.button}
        </a>
        <p className="mt-3 text-center text-[13px] italic text-[#1E3A5F]/60">{t.save}</p>
      </div>

      <p className="mt-14 text-center text-[14px] text-[#1E3A5F]/70">{t.reviewIntro}</p>
      <div className="mt-5">
        <Testimonials />
      </div>
    </div>
  );
}

/* ── B. Not a fit ───────────────────────────────────────────────────────── */

export function NotFitResult() {
  const r = useResult('not_fit');
  const [link, setLink] = useState(COACHING_CONFIG.masterclassUrl);
  useEffect(() => setLink(masterclassLink()), []);
  if (!r) return <Blank />;
  const t = RESULT.notFit;

  return (
    <div className="mx-auto max-w-[560px] px-4 pb-16 pt-8 sm:pt-12">
      <h1 className="vsl-serif text-[26px] font-bold leading-tight sm:text-[34px]">{t.headline(r.firstName)}</h1>
      <p className="mt-4 text-[15.5px] leading-relaxed text-[#1E3A5F]/80 sm:text-[17px]">
        {r.reason === 'not_married' ? t.notMarried : t.budget}
      </p>

      <div className="mt-7 rounded-3xl bg-[#1E3A5F] p-6 text-white sm:p-7">
        <p className="vsl-serif text-[22px] font-bold sm:text-[26px]">{COACHING_CONFIG.masterclassTitle}</p>
        <p className="mt-1 text-[14.5px] text-white/75">{t.live}</p>
        {COACHING_CONFIG.masterclassDateText && (
          <p className="mt-3 flex items-center gap-2 text-[14.5px] font-semibold text-[#F59075]">
            <CalendarDays className="h-4 w-4 shrink-0" />
            {COACHING_CONFIG.masterclassDateText}
          </p>
        )}
        <a
          href={link}
          onClick={() => coachingEvent('NotFitWebinar', evId(r.appId, 'webinar'))}
          className="vsl-btn mt-6 w-full"
        >
          {t.button}
          <ArrowRight className="h-[18px] w-[18px] shrink-0" />
        </a>
      </div>

      {r.reason === 'budget' && COACHING_CONFIG.rlmUrl && (
        <p className="mt-6 text-[14px] leading-relaxed text-[#1E3A5F]/75">
          {t.rlm}{' '}
          <a href={COACHING_CONFIG.rlmUrl} className="font-semibold text-[#E5795C] underline">
            {t.rlmLink}
          </a>
        </p>
      )}

      <p className="mt-8 text-center text-[13px] italic text-[#1E3A5F]/55">{t.again}</p>
    </div>
  );
}

/* ── C. Support ─────────────────────────────────────────────────────────── */

/**
 * For a woman who said she is hurt or afraid at home. No analytics of any kind
 * load on this page (see ThirdPartyScripts). Never offers paid coaching. The
 * Leave button replaces the page, so Back does not return to it.
 */
export function SupportResult() {
  const r = useResult('support');
  const t = RESULT.support;

  const leave = (
    <button
      type="button"
      onClick={() => window.location.replace('https://www.google.com')}
      className="fixed right-3 top-3 z-50 rounded-full bg-[#1E3A5F] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-lg"
    >
      {t.leave}
    </button>
  );

  if (!r) return leave;

  return (
    <>
      {leave}
      <div className="mx-auto max-w-[560px] px-4 pb-16 pt-16 sm:pt-20">
        <h1 className="vsl-serif text-[26px] font-bold leading-tight sm:text-[34px]">{t.headline(r.firstName)}</h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-[#1E3A5F]/80 sm:text-[17px]">{t.lead}</p>

        <ul className="mt-6 space-y-3">
          {t.lines.map((l) => (
            <li key={l.number}>
              <a
                href={`tel:${l.number}`}
                className="flex items-center gap-4 rounded-2xl border-2 border-[#1E3A5F]/12 bg-white p-4 transition-colors hover:border-[#1E3A5F]/30"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1E3A5F] text-white">
                  <Phone className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] leading-snug text-[#1E3A5F]/75">{l.label}</span>
                  <span className="vsl-serif block text-[24px] font-bold leading-tight">{l.number}</span>
                  {l.note && <span className="block text-[12.5px] text-[#1E3A5F]/60">{l.note}</span>}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-7 text-[15px] leading-relaxed text-[#1E3A5F]/80">{t.later}</p>
        <a
          href={whatsappLink(waText(r.appId))}
          target="_blank"
          rel="noopener noreferrer"
          className="vsl-btn mt-5 w-full"
        >
          <MessageCircle className="h-5 w-5 shrink-0" />
          {t.button}
        </a>
      </div>
    </>
  );
}
