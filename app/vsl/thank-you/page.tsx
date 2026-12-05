import type { Metadata } from 'next';

import ThankYou from '@/components/coaching/ThankYou';
import { VslFooter, VslHeader } from '@/components/coaching/VslChrome';

export const metadata: Metadata = {
  title: 'Your application is in | Sonali Badani',
  robots: { index: false, follow: false },
};

/** Personal coaching funnel, Route A: the thank-you page. */
export default function Page() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />
      <main className="flex-1">
        <ThankYou />
      </main>
      <VslFooter />
    </div>
  );
}
