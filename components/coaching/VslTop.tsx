'use client';

import { useEffect, useRef, useState } from 'react';
import ApplyButton from '@/components/coaching/ApplyButton';

import VslVideo from '@/components/coaching/VslVideo';
import { useStickyOffset } from '@/components/webinar/useStickyOffset';
import { COACHING_CONFIG } from '@/lib/coaching-config';
import { VSL } from '@/lib/coaching-content';
import { captureAttribution, coachingEvent, saveVideoPct } from '@/lib/coaching';

const MILESTONES = [25, 50, 75, 95];

/**
 * The video, the apply button under it, and the mobile sticky bar.
 *
 * ViewContent fires once on load. VideoProgress fires once at each of 25, 50,
 * 75 and 95 percent. With NEXT_PUBLIC_VSL_CTA_DELAY_SECONDS above 0 the apply
 * button under the video, and the sticky bar, appear only after that many
 * seconds of video (the repeat button further down is always there).
 */
export default function VslTop() {
  const delay = COACHING_CONFIG.ctaDelaySeconds;
  const [ctaReady, setCtaReady] = useState(delay === 0);
  const [pastVideo, setPastVideo] = useState(false);
  const fired = useRef(new Set<number>());
  const visit = useRef('');
  const videoWrap = useRef<HTMLDivElement | null>(null);
  const stickyRef = useStickyOffset<HTMLDivElement>();

  useEffect(() => {
    captureAttribution();
    visit.current = `vsl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    coachingEvent('ViewContent', `${visit.current}_view`, { custom: { content_name: 'Coaching VSL' } });
  }, []);

  // The sticky bar shows once the video has scrolled up out of view.
  useEffect(() => {
    const el = videoWrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setPastVideo(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onProgress = (seconds: number, pct: number) => {
    saveVideoPct(pct);
    if (!ctaReady && seconds >= delay) setCtaReady(true);
    for (const m of MILESTONES) {
      if (pct >= m && !fired.current.has(m)) {
        fired.current.add(m);
        coachingEvent('VideoProgress', `${visit.current}_video_${m}`, { custom: { value: m } });
      }
    }
  };

  return (
    <>
      <div ref={videoWrap} className="mt-6 sm:mt-8">
        <VslVideo onProgress={onProgress} />
      </div>

      <div
        className={`mx-auto mt-6 max-w-[480px] text-center transition-opacity duration-500 ${
          ctaReady ? 'opacity-100' : 'pointer-events-none h-0 overflow-hidden opacity-0'
        }`}
      >
        <ApplyButton label={VSL.apply} className="w-full" />
        <p className="mt-3 font-body text-[13px] italic leading-relaxed text-[#1E3A5F]/65">{VSL.applyNote}</p>
      </div>

      {/* Mobile only: the sticky apply bar, after the video has scrolled by. */}
      <div
        ref={ctaReady && pastVideo ? stickyRef : undefined}
        aria-hidden={!(ctaReady && pastVideo)}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-[#1E3A5F]/10 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-18px_rgba(30,58,95,0.5)] backdrop-blur transition-transform duration-300 lg:hidden ${
          ctaReady && pastVideo ? 'translate-y-0' : 'pointer-events-none translate-y-full'
        }`}
      >
        <ApplyButton label={VSL.applyShort} tabIndex={ctaReady && pastVideo ? undefined : -1} className="w-full" />
      </div>
    </>
  );
}
