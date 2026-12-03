import type { Metadata } from 'next';

import ApplicationForm from '@/components/coaching/ApplicationForm';
import { VslHeader } from '@/components/coaching/VslChrome';

export const metadata: Metadata = {
  title: 'Apply | Personal coaching with Sonali Badani',
  robots: { index: false, follow: false },
};

/** Personal coaching funnel, step 2: the six step application. */
export default function ApplyPage() {
  return (
    <div className="vsl-theme flex min-h-screen flex-col font-body">
      <VslHeader />
      <main className="flex-1">
        <ApplicationForm />
      </main>
    </div>
  );
}
