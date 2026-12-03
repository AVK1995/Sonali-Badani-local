import type { Metadata } from 'next';

import Testimonials from '@/components/webinar/Testimonials';
import { VslFooter, VslHeader } from '@/components/coaching/VslChrome';
import { VSL } from '@/lib/coaching-content';
import { PROOF } from '@/lib/webinar-content';

export const metadata: Metadata = {
  title: 'In their words | Sonali Badani',
  robots: { index: false, follow: false },
};

/**
 * The client messages from the masterclass page and the VSL page, on their
 * own, so the team can send a link instead of an image.
 */
export default function StoriesPage() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />
      <main className="mx-auto w-full max-w-[820px] flex-1 px-4 pb-16 pt-8 sm:pt-12">
        <h1 className="vsl-serif text-center text-[28px] font-bold sm:text-[36px]">{VSL.proof.heading}</h1>
        <p className="mx-auto mt-3 max-w-[520px] text-center text-[14px] leading-relaxed text-[#1E3A5F]/65 sm:text-[15px]">
          {PROOF.sub}
        </p>
        <div className="mt-8">
          <Testimonials />
        </div>
      </main>
      <VslFooter />
    </div>
  );
}
