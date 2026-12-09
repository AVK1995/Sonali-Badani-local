import type { Metadata } from 'next';
import Image from 'next/image';
import {
  Check,
  DoorOpen,
  Heart,
  ListChecks,
  Lock,
  MessageCircleX,
  VolumeX,
  X,
} from 'lucide-react';

import Reveal from '@/components/ui/Reveal';
import ApplyButton from '@/components/coaching/ApplyButton';
import StickyApply from '@/components/coaching/StickyApply';
import TestimonialCards from '@/components/coaching/TestimonialCards';
import VslFaq from '@/components/coaching/VslFaq';
import VslTop from '@/components/coaching/VslTop';
import { VslFooter, VslHeader } from '@/components/coaching/VslChrome';
import { CTA, VSL } from '@/lib/coaching-content';

export const metadata: Metadata = {
  title: 'Personal coaching with Sonali Badani',
  description: VSL.hero.sub,
  robots: { index: true, follow: true },
};

const PAIN_ICONS = [MessageCircleX, VolumeX, ListChecks, DoorOpen, Heart];


function Cta({ dark = false }: { dark?: boolean }) {
  return (
    <div className="mx-auto mt-10 max-w-[480px] text-center">
      <ApplyButton label={CTA.label} className="w-full" />
      <p className={`vsl-micro mt-3 ${dark ? '!text-white/70' : ''}`}>{CTA.micro}</p>
    </div>
  );
}

/** Personal coaching funnel: the VSL page (handover v2, section 3). */
export default function VslPage() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />

      <main className="flex-1">
        {/* S1 Hero: cream, centred */}
        <section id="vsl-hero" className="px-4 pb-16 pt-8 lg:pb-24 lg:pt-14">
          <div className="mx-auto max-w-[760px] text-center">
            <span className="inline-block rounded-full bg-[#F3D9D0] px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#203F5C] sm:text-[13px]">
              {VSL.hero.eyebrow}
            </span>
            {/* Each line is its own balanced block. On a phone the size follows
                the screen width (the coral line is about 10.2 times its font
                size wide, plus 32px of side padding), so "You don't need him
                to." always fits on one line; capped at 36px. */}
            <h1 className="vsl-serif mt-5 text-[length:min(36px,calc((100vw_-_32px)/10.5))] font-semibold leading-[1.12] text-[#203F5C] lg:text-[56px]">
              <span className="block" style={{ textWrap: 'balance' }}>
                {VSL.hero.h1[0]}
              </span>
              <em className="block text-[#D9806A]" style={{ textWrap: 'balance' }}>
                {VSL.hero.h1[1]}
              </em>
            </h1>
            <p className="vsl-body mx-auto mt-5 max-w-[340px] sm:max-w-[560px]">{VSL.hero.sub}</p>
            <div className="mx-auto max-w-[680px]">
              <VslTop />
            </div>
          </div>
        </section>

        {/* S2 Pain recognition: white */}
        <section className="vsl-section bg-white px-4">
          <div className="mx-auto max-w-[720px]">
            <Reveal>
              <h2 className="vsl-h2">{VSL.pain.heading}</h2>
            </Reveal>
            <ul className="mt-8 space-y-3.5">
              {VSL.pain.cards.map((line, i) => {
                const Icon = PAIN_ICONS[i];
                return (
                  <Reveal key={line} as="li" delay={i * 60} className="vsl-card flex items-start gap-4">
                    <Icon className="mt-0.5 h-7 w-7 shrink-0 text-[#203F5C]" strokeWidth={1.5} />
                    <span className="vsl-body">{line}</span>
                  </Reveal>
                );
              })}
            </ul>
            <p className="mt-8 text-[18px] font-bold leading-snug text-[#203F5C]">{VSL.pain.closing}</p>
          </div>
        </section>

        {/* S3 Why it keeps happening: cream */}
        <section className="vsl-section px-4">
          <div className="mx-auto max-w-[720px]">
            <p className="vsl-eyebrow">{VSL.why.eyebrow}</p>
            <h2 className="vsl-h2 mt-3">{VSL.why.heading}</h2>
            <LoopDiagram />
            <div className="mt-8 space-y-5">
              {VSL.why.body.map((p) => (
                <p key={p} className="vsl-body">
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* S4 The method: white */}
        <section className="vsl-section bg-white px-4">
          <div className="mx-auto max-w-[1000px]">
            <div className="max-w-[720px]">
              <p className="vsl-eyebrow">{VSL.method.eyebrow}</p>
              <h2 className="vsl-h2 mt-3">{VSL.method.heading}</h2>
            </div>
            {/* The method artwork carries its own text, so it is shown whole
                (16:9, never cropped), full width above the cards. */}
            <div className="mt-8 grid gap-6 lg:gap-8">
              <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[20px] shadow-[0_10px_30px_rgba(32,63,92,0.12)]">
                <Image
                  src="/vsl-images/img-2-method-rewired.webp"
                  alt="The Rewired Love Method by Sonali Badani, Marriage Architect. Rewire your mind. Reprogram your love. Redesign your marriage."
                  fill
                  sizes="(max-width: 1032px) 100vw, 1000px"
                  className="object-cover"
                />
              </div>
              <div className="grid gap-4 lg:grid-cols-3 lg:gap-6">
                {VSL.method.cards.map((c, i) => (
                  <Reveal key={c.n} delay={i * 80} className="vsl-card flex gap-5 lg:flex-col lg:gap-3">
                    <span className="vsl-serif block w-[64px] shrink-0 text-[48px] font-semibold leading-none text-[#D9806A]">
                      {c.n}
                    </span>
                    <div>
                      <h3 className="text-[20px] font-bold leading-[1.3] text-[#203F5C] lg:text-[22px]">{c.title}</h3>
                      <p className="vsl-body mt-2">{c.body}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
            <p className="vsl-body mt-8 italic">{VSL.method.footnote}</p>
            <Cta />
          </div>
        </section>

        {/* S5 Quote band: navy */}
        <section className="bg-[#203F5C] px-4 py-16 text-center lg:py-20">
          <blockquote className="vsl-serif mx-auto max-w-[760px] text-[26px] italic leading-snug text-white">
            {VSL.quote.text}
          </blockquote>
          <p className="mt-5 text-[12px] font-bold uppercase tracking-[0.14em] text-white/70">{VSL.quote.by}</p>
        </section>

        {/* S6 Testimonials: cream */}
        <section className="vsl-section px-4">
          <div className="mx-auto max-w-[1080px]">
            <p className="vsl-eyebrow">{VSL.testimonials.eyebrow}</p>
            <h2 className="vsl-h2 mt-3">{VSL.testimonials.heading}</h2>
            <div className="mt-8">
              <TestimonialCards />
            </div>
          </div>
        </section>

        {/* S7 Proof strip: white */}
        <section className="vsl-section bg-white px-4">
          <div className="mx-auto grid max-w-[960px] gap-8 text-center sm:grid-cols-3">
            {VSL.proof.map((p) => (
              <div key={p.label}>
                <p className="vsl-serif text-[44px] font-semibold leading-none text-[#203F5C]">{p.value}</p>
                <p className="vsl-body mt-2">{p.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* S8 About Sonali: cream */}
        <section className="vsl-section px-4">
          <div className="mx-auto grid max-w-[1000px] items-center gap-10 lg:grid-cols-[400px_1fr] lg:gap-14">
            <div className="mx-auto w-full max-w-[400px]">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px]">
                <Image
                  src="/vsl-images/img-3-about.webp"
                  alt="Sonali Badani, Marriage Architect & Relationship Transformational Coach"
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover"
                />
                {/* Credentials inside the photo, over a soft navy fade at the
                    bottom: a coral accent line, her two titles in the serif,
                    then the certifications separated by coral dots. */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#15293C]/95 via-[#15293C]/70 to-transparent px-5 pb-5 pt-24 sm:px-6 sm:pb-6">
                  <span aria-hidden className="block h-[3px] w-10 rounded-full bg-[#D9806A]" />
                  <p className="vsl-serif mt-3 text-[19px] font-semibold leading-[1.25] text-white">
                    <span className="block">
                      {VSL.about.titles[0]} <em className="text-[#D9806A]">&amp;</em>
                    </span>
                    <span className="block" style={{ textWrap: 'balance' }}>
                      {VSL.about.titles[1]}
                    </span>
                  </p>
                  {/* Each certification leads with its own coral dot, so a dot
                      never hangs at the end of a line. */}
                  <ul className="mt-3 space-y-1 text-[13px] font-semibold leading-snug text-white/90 sm:text-[14px]">
                    {VSL.about.certifications.map((c) => (
                      <li key={c} className="flex items-center gap-2 whitespace-nowrap">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9806A]" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <div>
              <p className="vsl-eyebrow">{VSL.about.eyebrow}</p>
              <h2 className="vsl-h2 mt-3">{VSL.about.heading}</h2>
              <div className="mt-6 space-y-5">
                {VSL.about.body.map((p) => (
                  <p key={p} className="vsl-body">
                    {p}
                  </p>
                ))}
                <p className="vsl-body italic text-[#3E4C5E]/80">{VSL.about.note}</p>
              </div>
            </div>
          </div>
        </section>

        {/* S9 For you / Not for you: white */}
        <section className="vsl-section bg-white px-4">
          <div className="mx-auto grid max-w-[1000px] gap-5 lg:grid-cols-2">
            <div className="vsl-card border border-[#203F5C]/8">
              <h2 className="vsl-serif text-[24px] font-semibold text-[#203F5C]">{VSL.fit.yesHeading}</h2>
              <ul className="mt-5 space-y-4">
                {VSL.fit.yes.map((l) => (
                  <li key={l} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#5FCF73]/20">
                      <Check className="h-4 w-4 text-[#2E8A43]" strokeWidth={2.5} />
                    </span>
                    <span className="vsl-body">{l}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="vsl-card border border-[#203F5C]/8">
              <h2 className="vsl-serif text-[24px] font-semibold text-[#203F5C]">{VSL.fit.noHeading}</h2>
              <ul className="mt-5 space-y-4">
                {VSL.fit.no.map((l) => (
                  <li key={l} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#203F5C]/8">
                      <X className="h-4 w-4 text-[#3E4C5E]/60" strokeWidth={2.5} />
                    </span>
                    <span className="vsl-body">{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* S10 Privacy: cream */}
        <section className="vsl-section px-4">
          <div className="mx-auto max-w-[720px]">
            <Lock className="h-7 w-7 text-[#203F5C]" strokeWidth={1.5} />
            <h2 className="vsl-h2 mt-4">{VSL.privacy.heading}</h2>
            <ul className="mt-6 space-y-3.5">
              {VSL.privacy.points.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <Check className="mt-1 h-5 w-5 shrink-0 text-[#D9806A]" strokeWidth={2.5} />
                  <span className="vsl-body">{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* S11 How it works: white */}
        <section className="vsl-section bg-white px-4">
          <div className="mx-auto max-w-[720px]">
            <h2 className="vsl-h2">{VSL.next.heading}</h2>
            <ol className="relative mt-8 space-y-6">
              <span aria-hidden="true" className="absolute bottom-5 left-[19px] top-5 w-px bg-[#203F5C]/15" />
              {VSL.next.steps.map((s, i) => (
                <li key={s.bold} className="relative flex items-start gap-4">
                  <span className="vsl-serif relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#203F5C] text-[18px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <p className="vsl-body pt-1.5">
                    <strong className="text-[#203F5C]">{s.bold}</strong>
                    {s.rest}
                  </p>
                </li>
              ))}
            </ol>
            <p className="vsl-body mt-8 rounded-[20px] bg-[#F3D9D0] p-6 text-[#203F5C]">{VSL.next.price}</p>
            <Cta />
          </div>
        </section>

        {/* S12 FAQ: cream */}
        <section className="vsl-section px-4">
          <div className="mx-auto max-w-[760px]">
            <h2 className="vsl-h2">{VSL.faq.heading}</h2>
            <div className="mt-8">
              <VslFaq />
            </div>
          </div>
        </section>

        {/* S13 Final CTA: navy, centred */}
        <section id="vsl-final" className="vsl-section bg-[#203F5C] px-4 text-center">
          <div className="mx-auto max-w-[680px]">
            <div className="relative mx-auto h-40 w-40 overflow-hidden rounded-full ring-4 ring-white/15">
              <Image
                src="/vsl-images/img-4-cta.webp"
                alt="Sonali Badani, Marriage Architect & Relationship Transformational Coach"
                fill
                sizes="160px"
                className="object-cover"
              />
            </div>
            <h2 className="vsl-serif mt-8 text-[28px] font-semibold leading-[1.2] text-white lg:text-[40px]">
              {VSL.final.heading}
              <br />
              <em className="text-[#D9806A]">{VSL.final.emphasis}</em>
            </h2>
            <Cta dark />
          </div>
        </section>
      </main>

      <VslFooter />
      <StickyApply />
    </div>
  );
}

/** He pulls away, you push harder, he pulls away more, and round again. */
function LoopDiagram() {
  const [a, b, c] = VSL.why.loop;
  // Three nodes on a circle (top, bottom right, bottom left).
  const nodes = [
    { x: 140, y: 46, label: a },
    { x: 236, y: 212, label: b },
    { x: 44, y: 212, label: c },
  ];
  return (
    <figure className="mx-auto mt-8 w-[280px] sm:w-[340px]">
      <svg viewBox="0 0 280 260" role="img" aria-label={`${a}, then ${b}, then ${c}, and back to the start.`} className="h-auto w-full">
        <defs>
          <marker id="vsl-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#D9806A" />
          </marker>
        </defs>
        {/* Arrows between the nodes, clockwise */}
        <path d="M184 70 Q232 110 232 168" fill="none" stroke="#D9806A" strokeWidth="2.5" markerEnd="url(#vsl-arrow)" />
        <path d="M190 228 Q140 252 92 228" fill="none" stroke="#D9806A" strokeWidth="2.5" markerEnd="url(#vsl-arrow)" />
        <path d="M48 168 Q48 110 96 70" fill="none" stroke="#D9806A" strokeWidth="2.5" markerEnd="url(#vsl-arrow)" />
        {nodes.map((n) => (
          <g key={n.label}>
            <rect x={n.x - 44} y={n.y - 24} width="88" height="48" rx="24" fill="#203F5C" />
            <foreignObject x={n.x - 44} y={n.y - 24} width="88" height="48">
              <div
                style={{
                  display: 'flex',
                  height: '100%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  color: '#fff',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  lineHeight: 1.15,
                  padding: '0 8px',
                }}
              >
                {n.label}
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>
    </figure>
  );
}
