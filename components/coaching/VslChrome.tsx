import Link from 'next/link';


import Logo from '@/components/ui/Logo';
import { VSL } from '@/lib/coaching-content';

/** The funnel's header: the logo, nothing to click away to. */
export function VslHeader() {
  return (
    <header className="border-b border-[#1E3A5F]/10 bg-white">
      <div className="container-page flex h-14 items-center justify-center sm:h-16">
        <Logo height={30} />
      </div>
    </header>
  );
}

/** Privacy, terms, and the line that she is a coach, not a therapist. */
export function VslFooter() {
  return (
    <footer
      className="bg-[#1E3A5F] px-5 pt-10 text-center text-white/70"
      style={{ paddingBottom: 'calc(2.5rem + var(--sticky-h, 0px))' }}
    >
      <p className="mx-auto max-w-[520px] font-body text-[13px] leading-relaxed">{VSL.disclaimer}</p>
      <nav aria-label="Legal" className="mt-5 flex items-center justify-center gap-4 font-body text-[13px] text-white">
        <Link href="/privacy-policy" className="hover:text-[#F59075]">
          Privacy Policy
        </Link>
        <span aria-hidden="true" className="text-white/30">
          ·
        </span>
        <Link href="/terms-and-conditions" className="hover:text-[#F59075]">
          Terms &amp; Conditions
        </Link>
      </nav>
      <p className="mt-5 font-body text-[12px] text-white/45">
        © {new Date().getFullYear()} Sonali Badani · The Soul Space
      </p>
    </footer>
  );
}
