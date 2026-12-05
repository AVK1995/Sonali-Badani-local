import Link from 'next/link';

import Logo from '@/components/ui/Logo';
import { VSL } from '@/lib/coaching-content';

/** The funnel's header: the logo, nothing to click away to. */
export function VslHeader() {
  return (
    <header className="border-b border-[#203F5C]/10 bg-white">
      <div className="container-page flex h-14 items-center justify-center sm:h-16">
        <Logo height={30} />
      </div>
    </header>
  );
}

/**
 * The footer: the helplines, the coach-not-therapist line, the three legal
 * links and the copyright. Leaves room for the sticky bar (--sticky-h).
 */
export function VslFooter() {
  return (
    <footer
      className="bg-[#203F5C] px-5 pt-10 text-center text-white/70"
      style={{ paddingBottom: 'calc(2.5rem + var(--sticky-h, 0px))' }}
    >
      <p className="mx-auto max-w-[560px] text-[13px] italic leading-relaxed text-white/85">{VSL.footer.helplines}</p>
      <p className="mx-auto mt-4 max-w-[560px] text-[13px] leading-relaxed">{VSL.footer.disclaimer}</p>
      <nav aria-label="Legal" className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] text-white">
        <Link href="/privacy-policy" className="hover:text-[#D9806A]">
          Privacy Policy
        </Link>
        <span aria-hidden="true" className="text-white/30">
          ·
        </span>
        <Link href="/terms-and-conditions" className="hover:text-[#D9806A]">
          Terms &amp; Conditions
        </Link>
        <span aria-hidden="true" className="text-white/30">
          ·
        </span>
        <Link href="/refund-policy" className="hover:text-[#D9806A]">
          Refund Policy
        </Link>
      </nav>
      <p className="mt-5 text-[12px] text-white/45">© {new Date().getFullYear()} Sonali Badani · The Soul Space</p>
    </footer>
  );
}
