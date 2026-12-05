'use client';

import { useEffect, useState } from 'react';
import { Clock, HeartHandshake, MessageCircle, MessagesSquare, ShieldAlert } from 'lucide-react';

import TestimonialCards from '@/components/coaching/TestimonialCards';
import { displayWhatsapp } from '@/lib/coaching-config';
import { THANK_YOU } from '@/lib/coaching-content';
import { coachingEvent, readResult, whatsappLink, type Result } from '@/lib/coaching';

const EXPECT_ICONS = [Clock, MessagesSquare, HeartHandshake];

/**
 * /vsl/thank-you, Route A (handover v2, section 6).
 *
 * Open to anyone. When she has just applied in this tab, her first name,
 * reference, contact rule and safety flag fill in from the tab session;
 * otherwise the page shows without them.
 */
export default function ThankYou() {
  const [r, setR] = useState<Result | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setR(readResult());
    setReady(true);
  }, []);

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  const name = r?.firstName || '';
  const ref = r?.appId || '';
  const t = THANK_YOU;

  return (
    <div className="mx-auto max-w-[820px] px-4 pb-16 pt-8 sm:pt-14">
      <div className="text-center">
        <h1 className="vsl-serif text-[30px] font-semibold leading-tight text-[#203F5C] sm:text-[40px]">{t.headline(name)}</h1>
        <p className="vsl-body mx-auto mt-4 max-w-[600px]">{t.sub}</p>
      </div>

      {/* Only when she said she is not safe, or would rather not say. */}
      {r?.flagSafety && (
        <div className="vsl-card mt-8 border-l-4 border-[#203F5C]">
          <p className="flex items-center gap-2 text-[18px] font-bold text-[#203F5C]">
            <ShieldAlert className="h-5 w-5 shrink-0" strokeWidth={1.75} />
            {t.safety.heading}
          </p>
          <p className="vsl-body mt-2">{t.safety.lines}</p>
          <p className="vsl-body mt-2">{t.safety.reassure}</p>
        </div>
      )}

      <ol className="mt-8 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {t.steps.map((s, i) => (
          <li key={s} className="vsl-card flex gap-3.5 !p-5 sm:flex-col sm:gap-3">
            <span className="vsl-serif grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#203F5C] text-[16px] font-semibold text-white">
              {i + 1}
            </span>
            <span className="pt-1 text-[16px] leading-relaxed text-[#3E4C5E] sm:pt-0">{s}</span>
          </li>
        ))}
      </ol>

      {r?.contactRule && (
        <p className="mt-4 rounded-[20px] bg-[#F3D9D0] px-6 py-4 text-center text-[16px] font-semibold text-[#203F5C]">
          {t.toldUs(r.contactRule)}
        </p>
      )}

      <div className="mx-auto mt-8 max-w-[560px]">
        <a
          href={whatsappLink(t.waMessage(name, ref))}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            coachingEvent(
              'Contact',
              `${ref || `vsl_${Date.now().toString(36)}`}_contact`
            )
          }
          className="vsl-btn vsl-btn-wa w-full"
        >
          <MessageCircle className="h-5 w-5 shrink-0" />
          {t.button}
        </a>
        <p className="vsl-micro mt-3 text-center">
          {t.savePrefix}
          <span className="whitespace-nowrap">{displayWhatsapp()}</span>
          {t.saveSuffix}
        </p>
      </div>

      <div className="vsl-card mx-auto mt-10 max-w-[560px]">
        <h2 className="vsl-serif text-[22px] font-semibold text-[#203F5C]">{t.expectHeading}</h2>
        <ul className="mt-4 space-y-3">
          {t.expect.map((line, i) => {
            const Icon = EXPECT_ICONS[i];
            return (
              <li key={line} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-6 w-6 shrink-0 text-[#203F5C]" strokeWidth={1.5} />
                <span className="vsl-body">{line}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-14">
        <TestimonialCards />
      </div>
    </div>
  );
}
