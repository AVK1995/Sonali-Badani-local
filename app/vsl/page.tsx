import type { Metadata } from 'next';
import Image from 'next/image';
import ApplyButton from '@/components/coaching/ApplyButton';
import { Heart } from 'lucide-react';

import Reveal from '@/components/ui/Reveal';
import VslTop from '@/components/coaching/VslTop';
import Testimonials from '@/components/webinar/Testimonials';
import { VslFooter, VslHeader } from '@/components/coaching/VslChrome';
import { VSL } from '@/lib/coaching-content';
import { PROOF } from '@/lib/webinar-content';

export const metadata: Metadata = {
  title: 'Personal coaching with Sonali Badani',
  description: VSL.sub,
  robots: { index: true, follow: true },
};

/**
 * Personal coaching funnel, step 1: the VSL page.
 *
 * Built mobile first for the Instagram in-app browser: the video sits above
 * the fold on a phone, and loads only when tapped so the page stays fast.
 * Sections follow the spec in order (section 4).
 */
export default function VslPage() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />

      <main className="flex-1">
        {/* 1 to 5: callout, headline, sub, video, apply */}
        <section className="px-4 pb-12 pt-6 sm:pb-16 sm:pt-10">
          <div className="mx-auto max-w-[760px]">
            <p className="text-center font-body text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#E5795C] sm:text-[12px]">
              {VSL.callout}
            </p>
            <h1 className="vsl-serif mx-auto mt-3 max-w-[640px] text-center text-[26px] font-bold leading-[1.18] sm:mt-4 sm:text-[38px] lg:text-[42px]">
              {VSL.headline}
            </h1>
            <p className="mx-auto mt-3 max-w-[580px] text-center text-[15px] leading-relaxed text-[#1E3A5F]/75 sm:mt-4 sm:text-[17px]">
              {VSL.sub}
            </p>

            <div className="mx-auto max-w-[680px]">
              <VslTop />
            </div>
          </div>
        </section>

        {/* 6: this is for you if */}
        <section className="bg-white px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-[640px]">
            <Reveal>
              <h2 className="vsl-serif text-center text-[24px] font-bold sm:text-[32px]">{VSL.forYou.heading}</h2>
            </Reveal>
            <ul className="mt-7 space-y-3.5">
              {VSL.forYou.lines.map((line, i) => (
                <Reveal
                  key={line}
                  as="li"
                  delay={i * 80}
                  className="flex items-start gap-3.5 rounded-2xl bg-[#F5EFE8] p-4 sm:p-5"
                >
                  <Heart className="mt-1 h-4 w-4 shrink-0 fill-[#F59075] text-[#F59075]" />
                  <span className="text-[15.5px] leading-relaxed sm:text-[17px]">{line}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>

        {/* 7: who Sonali is */}
        <section className="px-4 py-12 sm:py-16">
          <Reveal className="mx-auto flex max-w-[720px] flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
            <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-full ring-4 ring-white shadow-[0_16px_40px_-18px_rgba(30,58,95,0.6)] sm:h-44 sm:w-44">
              <Image
                src="/Hero-Image/sonali-main-hero-image.JPG"
                alt="Sonali Badani"
                fill
                sizes="176px"
                className="object-cover object-[50%_18%]"
              />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#E5795C]">{VSL.about.eyebrow}</p>
              <h2 className="vsl-serif mt-1.5 text-[26px] font-bold sm:text-[30px]">{VSL.about.name}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#1E3A5F]/80 sm:text-[16px]">{VSL.about.body}</p>
            </div>
          </Reveal>
        </section>

        {/* 8: proof. The same client messages as the masterclass page. */}
        <section className="bg-white px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-[820px]">
            <h2 className="vsl-serif text-center text-[24px] font-bold sm:text-[32px]">{VSL.proof.heading}</h2>
            <p className="mx-auto mt-3 max-w-[520px] text-center text-[14px] leading-relaxed text-[#1E3A5F]/65 sm:text-[15px]">
              {PROOF.sub}
            </p>
            <div className="mt-8">
              <Testimonials />
            </div>
          </div>
        </section>

        {/* 9: how it works */}
        <section className="px-4 py-12 sm:py-16">
          <div className="mx-auto max-w-[720px]">
            <Reveal>
              <h2 className="vsl-serif text-center text-[24px] font-bold sm:text-[32px]">{VSL.how.heading}</h2>
            </Reveal>
            <ol className="mt-8 space-y-4">
              {VSL.how.steps.map((s, i) => (
                <Reveal
                  key={s.title}
                  as="li"
                  delay={i * 80}
                  className="flex gap-4 rounded-2xl bg-white p-5 shadow-[0_10px_30px_-22px_rgba(30,58,95,0.5)] sm:p-6"
                >
                  <span className="vsl-serif grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#1E3A5F] text-[18px] font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-[16px] font-bold sm:text-[17px]">{s.title}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#1E3A5F]/75 sm:text-[15.5px]">
                      {s.body}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* 10 and 11: the honest line, then the apply button again */}
        <section className="px-4 pb-16 sm:pb-20">
          <Reveal className="mx-auto max-w-[640px] rounded-3xl border border-[#F59075]/40 bg-white p-6 text-center sm:p-8">
            <p className="text-[15px] leading-relaxed text-[#1E3A5F]/85 sm:text-[16.5px]">{VSL.honest}</p>
            <ApplyButton label={VSL.apply} className="mt-6 w-full sm:w-auto sm:px-10" />
            <p className="mt-3 text-[13px] italic text-[#1E3A5F]/60">{VSL.applyNote}</p>
          </Reveal>
        </section>
      </main>

      <VslFooter />
    </div>
  );
}
