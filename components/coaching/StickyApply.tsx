'use client';

import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';

import ApplyButton from '@/components/coaching/ApplyButton';
import { useStickyOffset } from '@/components/webinar/useStickyOffset';
import { CTA } from '@/lib/coaching-content';

/**
 * The sticky apply bar, on phones and desktop alike.
 *
 * Appears once the hero (#vsl-hero) has scrolled up out of view, and steps
 * aside while the final CTA (#vsl-final) is on screen, so two apply buttons
 * are never shown at once. A full-width button on a phone; on desktop a
 * centred row with the privacy line beside the button.
 */
export default function StickyApply() {
  const [pastHero, setPastHero] = useState(false);
  const [atFinal, setAtFinal] = useState(false);
  const show = pastHero && !atFinal;
  const stickyRef = useStickyOffset<HTMLDivElement>();

  useEffect(() => {
    const hero = document.getElementById('vsl-hero');
    const final = document.getElementById('vsl-final');
    const ios: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(([e]) => setPastHero(!e.isIntersecting && e.boundingClientRect.top < 0));
      io.observe(hero);
      ios.push(io);
    }
    if (final) {
      const io = new IntersectionObserver(([e]) => setAtFinal(e.isIntersecting), { threshold: 0.15 });
      io.observe(final);
      ios.push(io);
    }
    return () => ios.forEach((io) => io.disconnect());
  }, []);

  return (
    <div
      ref={show ? stickyRef : undefined}
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 bg-white shadow-[0_-10px_30px_-12px_rgba(32,63,92,0.35)] transition-transform duration-300 ${
        show ? 'translate-y-0' : 'pointer-events-none translate-y-full'
      }`}
    >
      <div className="mx-auto flex max-w-[960px] items-center gap-6 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:py-4">
        <p className="hidden flex-1 items-center gap-2 text-[15px] text-[#3E4C5E] lg:flex">
          <Lock className="h-4 w-4 shrink-0 text-[#203F5C]" strokeWidth={1.75} />
          {CTA.micro}
        </p>
        <ApplyButton
          label={CTA.short}
          tabIndex={show ? undefined : -1}
          className="w-full lg:w-auto lg:min-w-[380px]"
        />
      </div>
    </div>
  );
}
