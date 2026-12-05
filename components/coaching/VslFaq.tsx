'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

import { VSL } from '@/lib/coaching-content';

/** The FAQ: an accordion, all collapsed to start. */
export default function VslFaq() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      {VSL.faq.items.map((item, i) => {
        const on = open === i;
        return (
          <div key={item.q} className="overflow-hidden rounded-[20px] bg-white shadow-[0_6px_24px_rgba(32,63,92,0.06)]">
            <button
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(on ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
            >
              <span className="text-[17px] font-bold leading-snug text-[#203F5C] lg:text-[18px]">{item.q}</span>
              <Plus
                className={`h-5 w-5 shrink-0 text-[#D9806A] transition-transform duration-300 ${on ? 'rotate-45' : ''}`}
                strokeWidth={2}
              />
            </button>
            <div
              className={`grid transition-[grid-template-rows] duration-300 ease-out ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
            >
              <div className="overflow-hidden">
                <p className="vsl-body px-6 pb-5">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
