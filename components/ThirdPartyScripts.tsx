'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';

import MetaPixel from '@/components/MetaPixel';

/**
 * Every third-party script on the site: the Meta Pixel, Google Analytics 4 and
 * Microsoft Clarity. In one place so a page can be kept completely free of them.
 *
 * The coaching funnel's support page (/vsl/info) is for a woman who said she is
 * hurt or afraid at home. Nothing may record or report her visit, so on that
 * page none of these load at all. The form sends her there with a full page
 * load (not a client-side hop), so scripts from the page before never carry
 * over either.
 */
const NO_THIRD_PARTY = ['/vsl/info'];

export default function ThirdPartyScripts() {
  const pathname = usePathname() || '';
  if (NO_THIRD_PARTY.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <>
      <MetaPixel />

      {/* Google Analytics 4 (gtag.js) */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=G-TZDBVYV1RL" strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-TZDBVYV1RL');`}
      </Script>

      {/* Microsoft Clarity */}
      <Script id="ms-clarity" strategy="afterInteractive">
        {`(function(c,l,a,r,i,t,y){
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "x9tpa5d1pf");`}
      </Script>
    </>
  );
}
