'use client';

import { useEffect, useState } from 'react';

import { ROUTE_B_BANNER } from '@/lib/coaching-content';

/**
 * /masterclass, Route B of the coaching funnel (handover v2, section 7).
 * Shows only when the URL carries src=vsl, personalised with ?name=. Nothing
 * else on the page changes.
 */
export default function RouteBBanner() {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get('src') !== 'vsl') return;
    // Plain text only, trimmed: it is rendered as text, never as HTML.
    const name = (p.get('name') || '').replace(/[^\p{L}\p{M}' .]/gu, '').trim().slice(0, 40);
    setText(ROUTE_B_BANNER(name));
  }, []);

  if (!text) return null;
  return (
    <div className="bg-[#F4EFEA] px-4 py-4 text-center">
      <p className="mx-auto max-w-[680px] font-body text-[15px] font-semibold leading-relaxed text-[#203F5C] sm:text-[16px]">
        {text}
      </p>
    </div>
  );
}
