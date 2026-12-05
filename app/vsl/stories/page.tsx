import type { Metadata } from 'next';

import TestimonialCards from '@/components/coaching/TestimonialCards';
import { VslFooter, VslHeader } from '@/components/coaching/VslChrome';
import { VSL } from '@/lib/coaching-content';

export const metadata: Metadata = {
  title: 'In their words | Sonali Badani',
  robots: { index: false, follow: false },
};

/**
 * The same three testimonials as /vsl, on their own, so the team can send a
 * link instead of an image.
 */
export default function StoriesPage() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />
      <main className="mx-auto w-full max-w-[1080px] flex-1 px-4 pb-16 pt-8 sm:pt-14">
        <p className="vsl-eyebrow">{VSL.testimonials.eyebrow}</p>
        <h1 className="vsl-h2 mt-3">{VSL.testimonials.heading}</h1>
        <div className="mt-8">
          <TestimonialCards />
        </div>
      </main>
      <VslFooter />
    </div>
  );
}
