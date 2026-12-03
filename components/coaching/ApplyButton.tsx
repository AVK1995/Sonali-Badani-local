'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { coachingEvent } from '@/lib/coaching';

/**
 * Every "Apply" button on the VSL page. A tap fires Meta AddToCart, then
 * opens the application. Each tap gets its own event id, so two taps are two
 * events and a retry of the same tap is never counted twice.
 */
export default function ApplyButton({
  label,
  className = '',
  tabIndex,
}: {
  label: string;
  className?: string;
  tabIndex?: number;
}) {
  return (
    <Link
      href="/vsl/apply"
      tabIndex={tabIndex}
      onClick={() =>
        coachingEvent(
          'AddToCart',
          `vsl_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}_atc`,
          { custom: { content_name: 'Coaching VSL' } }
        )
      }
      className={`vsl-btn ${className}`}
    >
      {label}
      <ArrowRight className="h-[18px] w-[18px] shrink-0" />
    </Link>
  );
}
