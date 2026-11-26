'use client';
import { useState } from 'react';
import { todayKey } from '@/lib/dates';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { Icon } from './Icons';

export default function Header() {
  const { theme, toggleTheme, query, setQuery, editEvent, editTask } = useUI();
  const { events, tasks } = useStore();
  const [bell, setBell] = useState(false);
  const q = query.trim().toLowerCase();
  const hits = q
    ? [
        ...events
          .filter((e) => e.title.toLowerCase().includes(q))
          .map((e) => ({
            key: `e${e.id}`,
            label: e.title,
            sub: `Event · ${e.start.slice(0, 10)}`,
            open: () => editEvent(e),
          })),
        ...tasks
          .filter((t) => t.title.toLowerCase().includes(q))
          .map((t) => ({
            key: `t${t.id}`,
            label: t.title,
            sub: `Task · ${t.due}`,
            open: () => editTask(t),
          })),
      ].slice(0, 6)
    : [];
  const due = tasks.filter((t) => !t.done && t.due <= todayKey());

  return (
    <header className="flex flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4">
      <div className="mr-auto flex items-center gap-2 text-base font-bold sm:gap-3 sm:text-xl">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">
          <Icon n="cal" className="h-6 w-6" />
        </span>
        <span>Event Planner</span>
      </div>
      <div className="relative order-last w-full sm:order-none sm:max-w-sm sm:flex-1">
        <Icon
          n="search"
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute"
        />
        <input
          className="!rounded-full !pl-9"
          placeholder="Search events or tasks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {q && (
          <div className="absolute z-30 mt-1 w-full rounded-xl border border-line bg-card p-1 shadow-lg">
            {hits.length === 0 && (
              <p className="p-3 text-sm text-mute">No matches</p>
            )}
            {hits.map((h) => (
              <button
                key={h.key}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-soft"
                onClick={() => {
                  h.open();
                  setQuery('');
                }}
              >
                {h.label} <span className="text-xs text-mute">{h.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={toggleTheme}
        aria-label="Toggle dark mode"
        className="flex rounded-full bg-card p-1 shadow-sm"
      >
        <span
          className={`grid h-8 w-8 place-items-center rounded-full ${theme === 'light' ? 'bg-soft text-amber-500' : 'text-mute'}`}
        >
          <Icon n="sun" />
        </span>
        <span
          className={`grid h-8 w-8 place-items-center rounded-full ${theme === 'dark' ? 'bg-soft text-brand' : 'text-mute'}`}
        >
          <Icon n="moon" />
        </span>
      </button>
      <div className="relative">
        <button
          aria-label="Notifications"
          onClick={() => setBell(!bell)}
          className="relative grid h-10 w-10 place-items-center rounded-full bg-card shadow-sm"
        >
          <Icon n="bell" className="h-5 w-5" />
          {due.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">
              {due.length}
            </span>
          )}
        </button>
        {bell && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setBell(false)}
            />
            <div className="absolute right-0 z-40 mt-2 w-72 rounded-xl border border-line bg-card p-2 shadow-lg">
              <p className="px-2 py-1 text-xs font-semibold text-mute">
                Due today or overdue
              </p>
              {due.length === 0 && (
                <p className="p-2 text-sm">You&rsquo;re all caught up.</p>
              )}
              {due.map((t) => (
                <button
                  key={t.id}
                  className="block w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-soft"
                  onClick={() => {
                    editTask(t);
                    setBell(false);
                  }}
                >
                  {t.title} <span className="text-xs text-mute">{t.due}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="grid h-10 w-10 place-items-center rounded-full bg-brand font-semibold text-white">
        AJ
      </div>
    </header>
  );
}
