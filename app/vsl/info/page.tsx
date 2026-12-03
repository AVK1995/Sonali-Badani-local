import type { Metadata } from 'next';

import { SupportResult } from '@/components/coaching/ResultPages';

/**
 * Support result. Deliberately neutral: the tab reads only "Thank you", there
 * is no branded header or footer, and no analytics, pixel or session recording
 * of any kind loads here (see components/ThirdPartyScripts.tsx).
 */
export const metadata: Metadata = {
  title: { absolute: 'Thank you' },
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <main className="flex-1">
        <SupportResult />
      </main>
    </div>
  );
}
