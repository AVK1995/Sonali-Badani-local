'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, Quote } from 'lucide-react';

import { VSL, VSL_TESTIMONIALS } from '@/lib/coaching-content';

function Card({ t }: { t: (typeof VSL_TESTIMONIALS)[number] }) {
  const [open, setOpen] = useState(false);
  const full = t.body.join('\n\n');
  return (
    <figure className="vsl-card flex h-full flex-col">
      <Quote className="h-7 w-7 text-[#D9806A]" strokeWidth={1.5} />
      <p className="mt-3 text-[19px] font-bold leading-snug text-[#203F5C] lg:text-[20px]">&ldquo;{t.headline}&rdquo;</p>
      {/* First 2 to 3 lines, then the rest inline on "Read full". */}
      <blockquote
        className={`mt-3 whitespace-pre-line text-[16px] leading-[1.6] text-[#3E4C5E] ${open ? '' : 'line-clamp-3'}`}
      >
        {full}
      </blockquote>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="mt-2 inline-flex items-center gap-1 self-start text-[14px] font-bold text-[#C8765F]"
      >
        {open ? VSL.testimonials.readLess : VSL.testimonials.readFull}
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <figcaption className="mt-auto flex items-center justify-between gap-3 border-t border-[#203F5C]/10 pt-4 text-[13px] text-[#3E4C5E]/75">
        <span>{VSL.testimonials.label}</span>
        <a
          href={t.original}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#203F5C] underline-offset-2 hover:underline"
        >
          {VSL.testimonials.seeOriginal}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </figcaption>
    </figure>
  );
}

/**
 * The three testimonials. On a phone a swipe carousel (the next card peeks in
 * by 16px) with dots; on desktop three columns.
 */
export default function TestimonialCards() {
  const track = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const card = el.firstElementChild as HTMLElement | null;
      if (!card) return;
      setActive(Math.round(el.scrollLeft / (card.offsetWidth + 16)));
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const go = (i: number) => {
    const el = track.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: 'smooth' });
  };

  return (
    <>
      <div
        ref={track}
        data-lenis-prevent
        className="vsl-carousel -mx-4 flex snap-x snap-mandatory scroll-px-4 items-stretch gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0"
      >
        {VSL_TESTIMONIALS.map((t) => (
          <div key={t.headline} className="w-[calc(100%-16px)] shrink-0 snap-start lg:w-auto">
            <Card t={t} />
          </div>
        ))}
      </div>
      <div className="mt-5 flex justify-center gap-2 lg:hidden" role="tablist" aria-label="Testimonials">
        {VSL_TESTIMONIALS.map((t, i) => (
          <button
            key={t.headline}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-label={`Testimonial ${i + 1}`}
            onClick={() => go(i)}
            className={`h-2.5 rounded-full transition-all ${active === i ? 'w-6 bg-[#D9806A]' : 'w-2.5 bg-[#203F5C]/20'}`}
          />
        ))}
      </div>
    </>
  );
}
