'use client';

import { useEffect, useRef, useState } from 'react';
import { Ban, BadgeCheck, MessagesSquare } from 'lucide-react';

import ApplyButton from '@/components/coaching/ApplyButton';
import VslVideo from '@/components/coaching/VslVideo';
import { COACHING_CONFIG } from '@/lib/coaching-config';
import { CTA, VSL } from '@/lib/coaching-content';
import { captureAttribution, coachingEvent, saveVideoPct } from '@/lib/coaching';
const MILESTONES = [25, 50, 75, 95];
const TRUST_ICONS = [MessagesSquare, Ban];

/**
 * The hero's video, apply button and trust row.
 *
 * ViewContent fires once on load. VideoProgress fires once at each of 25, 50,
 * 75 and 95 percent, with `pct`. The highest share watched is kept for the
 * form's vsl_max_watch_pct. With NEXT_PUBLIC_VSL_CTA_DELAY_SECONDS above 0 the
 * button under the video waits for that much video.
 */
export default function VslTop() {
  const delay = COACHING_CONFIG.ctaDelaySeconds;
  const [ctaReady, setCtaReady] = useState(delay === 0);
  const fired = useRef(new Set<number>());
  const visit = useRef('');

  useEffect(() => {
    captureAttribution();
    visit.current = `vsl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    coachingEvent('ViewContent', `${visit.current}_view`, { custom: { content_name: 'Coaching VSL' } });
  }, []);

  const onProgress = (seconds: number, pct: number) => {
    saveVideoPct(pct);
    if (!ctaReady && seconds >= delay) setCtaReady(true);
    for (const m of MILESTONES) {
      if (pct >= m && !fired.current.has(m)) {
        fired.current.add(m);
        coachingEvent('VideoProgress', `${visit.current}_video_${m}`, { custom: { pct: m } });
      }
    }
  };

  return (
    <>
      <p className="vsl-eyebrow mt-8 text-center">{VSL.hero.videoLabel}</p>
      <div className="mt-3">
        <VslVideo onProgress={onProgress} />
      </div>

      <div
        className={`mx-auto mt-7 max-w-[480px] text-center transition-opacity duration-500 ${
          ctaReady ? 'opacity-100' : 'pointer-events-none h-0 overflow-hidden opacity-0'
        }`}
      >
        <ApplyButton label={CTA.label} className="w-full" />
        <p className="vsl-micro mt-3">{CTA.micro}</p>
      </div>

      {/* Her credentials first: one per line from 640px up; on a phone they
          run on as one paragraph so every line uses the full width. Then the
          two trust points side by side. */}
      <ul className="mx-auto mt-6 flex max-w-[560px] flex-wrap items-center justify-center gap-x-3 gap-y-2.5 text-[13px] text-[#3E4C5E] min-[380px]:gap-x-4 min-[380px]:text-[14px] sm:gap-x-5">
        <li className="w-full text-center leading-snug">
          {VSL.hero.credentials.map((line, i) => (
            <span key={line} className="sm:block">
              {i === 0 ? (
                <BadgeCheck className="mr-1.5 inline h-4 w-4 align-[-3px] text-[#203F5C]" strokeWidth={1.75} />
              ) : (
                ' '
              )}
              {line}
            </span>
          ))}
        </li>
        {VSL.hero.trust.map((t, i) => {
          const Icon = TRUST_ICONS[i];
          return (
            <li key={t} className="whitespace-nowrap text-center leading-snug">
              <Icon className="mr-1.5 inline h-4 w-4 align-[-3px] text-[#203F5C]" strokeWidth={1.75} />
              {t}
            </li>
          );
        })}
      </ul>
    </>
  );
}
