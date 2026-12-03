import type { Metadata, Viewport } from 'next';
import { Fraunces, Mulish } from 'next/font/google';

import SmoothScroll from '@/components/SmoothScroll';
import ThirdPartyScripts from '@/components/ThirdPartyScripts';
import './globals.css';
import { MASTERCLASS_NAME } from '@/lib/webinar-config';

/**
 * Two fonts, per brand: a serif for the wordmark + display headlines, and a
 * warm humanist sans for everything else. Mulish stands in for the licensed
 * Gangjiem Regular until its font file is dropped into /public/fonts.
 */
const serif = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-serif',
  display: 'swap',
});

const sans = Mulish({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const DESCRIPTION =
  'A free live masterclass for married women. Stop surviving your marriage and start designing it. Discover the hidden pattern keeping it stuck, and the first shift you can make without waiting for him to change.';

export const metadata: Metadata = {
  metadataBase: new URL('https://sonalibadani.com'),
  title: {
    default: `${MASTERCLASS_NAME} | Sonali Badani`,
    template: '%s',
  },
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    title: `${MASTERCLASS_NAME} | Sonali Badani`,
    description: DESCRIPTION,
    siteName: 'Sonali Badani · The Soul Space',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${MASTERCLASS_NAME} | Sonali Badani`,
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Lets the page paint edge to edge behind the notch on iOS, which matters
  // because the sticky CTA sits in the home-indicator zone.
  viewportFit: 'cover',
  themeColor: '#203F5C',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-body bg-cream text-navy antialiased">
        <SmoothScroll />
        {/* Meta Pixel, GA4 and Clarity. Kept off the coaching support page. */}
        <ThirdPartyScripts />

        {children}
      </body>
    </html>
  );
}
