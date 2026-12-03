import type { Metadata } from 'next';

import { QualifiedResult } from '@/components/coaching/ResultPages';
import { VslFooter, VslHeader } from '@/components/coaching/VslChrome';

export const metadata: Metadata = {
  title: 'Your next step | Sonali Badani',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />
      <main className="flex-1">
        <QualifiedResult />
      </main>
      <VslFooter />
    </div>
  );
}
