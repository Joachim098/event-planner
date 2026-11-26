'use client';
import { useState } from 'react';
import { openIn, type Kind } from '@/lib/sync';
import type { CalendarEvent } from '@/lib/types';
import { Icon } from './Icons';

export const KINDS: Kind[] = ['google', 'outlook', 'apple'];
export const LABEL: Record<Kind, string> = {
  google: 'Google Calendar',
  outlook: 'Outlook',
  apple: 'iOS Calendar',
};

export function CalIcon({ kind }: { kind: Kind }) {
  if (kind === 'google')
    return (
      <span className="text-lg font-bold leading-none text-[#4285F4]">G</span>
    );
  if (kind === 'outlook')
    return (
      <span className="grid h-5 w-5 place-items-center rounded bg-[#0F6CBD] text-[11px] font-bold text-white">
        O
      </span>
    );
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden>
      <path d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.2 3.09 3.79 3.04 1.52-.06 2.09-.99 3.94-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.16-1.69 1.64-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.16-3.68 1.09-4.61 1.09zM15.53 3.83c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.66.8-3.53 1.82-.78.9-1.45 2.34-1.27 3.71 1.34.1 2.72-.69 3.55-1.7z" />
    </svg>
  );
}

export function AddToCalendar({ event }: { event: CalendarEvent }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        className="btn-ghost flex items-center gap-1.5"
        onClick={() => setOpen(!open)}
      >
        <Icon n="cal" /> Add to Calendar
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-1 w-48 rounded-xl border border-line bg-card p-1 shadow-lg">
            {KINDS.map((k) => (
              <button
                key={k}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-soft"
                onClick={() => {
                  openIn(k, event);
                  setOpen(false);
                }}
              >
                <CalIcon kind={k} /> {LABEL[k]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
