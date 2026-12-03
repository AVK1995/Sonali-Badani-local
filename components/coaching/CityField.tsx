'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, MapPin } from 'lucide-react';

/**
 * A text field with themed city suggestions, in place of the browser's own
 * <datalist> popup (black, unstyled, different on every phone). Matches the
 * country picker: white panel, soft shadow, coral highlight and check.
 *
 * She can still type any city: the list only suggests. Arrow keys move,
 * Enter picks, Escape closes.
 */
export default function CityField({
  id,
  value,
  onChange,
  options,
  placeholder,
  error,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  placeholder?: string;
  error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const q = value.trim().toLowerCase();
  // Typed text narrows the list; an exact pick shows the full list again.
  const exact = options.some((o) => o.toLowerCase() === q);
  const items = q && !exact ? options.filter((o) => o.toLowerCase().includes(q)) : [...options];

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const pick = (c: string) => {
    onChange(c);
    setOpen(false);
    setActive(-1);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(items.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open && active >= 0 && items[active]) {
      e.preventDefault();
      pick(items[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <div
        className={`flex items-center rounded-xl border-2 bg-white transition-colors ${
          error ? 'border-[#E5795C]/60' : open ? 'border-[#1E3A5F]/50' : 'border-[#1E3A5F]/12'
        }`}
      >
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onKeyDown={onKey}
          className="w-full rounded-xl bg-transparent px-4 py-3.5 text-[16px] text-[#1E3A5F] outline-none placeholder:text-[#1E3A5F]/35"
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Show cities"
          onClick={() => setOpen((o) => !o)}
          className="grid h-12 w-12 shrink-0 place-items-center text-[#1E3A5F]/50"
        >
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {open && items.length > 0 && (
        <ul
          id={`${id}-list`}
          role="listbox"
          data-lenis-prevent
          className="themed-scroll absolute inset-x-0 z-30 mt-2 max-h-64 overflow-y-auto overscroll-contain rounded-xl border border-[#1E3A5F]/12 bg-white py-1 shadow-[0_18px_50px_-12px_rgba(30,58,95,0.4)]"
        >
          {items.map((c, i) => {
            const sel = c === value;
            return (
              <li key={c} role="option" aria-selected={sel}>
                <button
                  type="button"
                  // mousedown, so the pick lands before the input loses focus
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pick(c);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-[15px] transition-colors ${
                    i === active ? 'bg-[#F59075]/[0.1]' : ''
                  } ${sel ? 'font-semibold text-[#E5795C]' : 'text-[#1E3A5F]'}`}
                >
                  <MapPin className="h-4 w-4 shrink-0 text-[#1E3A5F]/35" />
                  <span className="flex-1">{c}</span>
                  {sel && <Check className="h-4 w-4 shrink-0 text-[#E5795C]" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
