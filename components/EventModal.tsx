'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { openIn } from '@/lib/sync';
import type { CalendarEvent } from '@/lib/types';
import { CalIcon, KINDS, LABEL } from './CalIcons';
import { Icon } from './Icons';

export default function EventModal({
  event,
  onClose,
}: {
  event: CalendarEvent;
  onClose: () => void;
}) {
  const { saveEvent, deleteEvent, tasks } = useStore();
  const [f, setF] = useState(event);
  const date = f.start.slice(0, 10);
  const st = f.start.slice(11, 16);
  const et = f.end.slice(11, 16);
  const setDT = (d: string, s: string, e: string) =>
    setF({ ...f, start: `${d}T${s}`, end: `${d}T${e}` });
  const valid = f.title.trim() !== '' && date !== '' && et > st;

  const save = () => {
    saveEvent(f);
    onClose();
  };
  const del = () => {
    deleteEvent(f.id!);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="max-h-[92dvh] w-full max-w-4xl overflow-auto rounded-t-2xl bg-card shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-card px-5 py-3">
          <h2 className="text-lg font-bold">
            {f.id ? 'Edit Event' : 'Create Event'}
          </h2>
          <button aria-label="Close" onClick={onClose}>
            <Icon n="x" />
          </button>
        </div>
        <div className="grid md:grid-cols-[1fr_300px]">
          <div className="space-y-4 p-5">
            <label className="block text-md font-medium">
              Event Title *
              <input
                value={f.title}
                onChange={(e) => setF({ ...f, title: e.target.value })}
                placeholder="Team meeting"
              />
            </label>
            <div>
              <p className="mb-1 text-md font-medium">Date &amp; Time</p>
              <div className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[1fr_auto_auto] [&>input:first-child]:col-span-2 sm:[&>input:first-child]:col-span-1">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDT(e.target.value, st, et)}
                />
                <input
                  type="time"
                  className="sm:!w-28"
                  value={st}
                  onChange={(e) => setDT(date, e.target.value, et)}
                />
                <input
                  type="time"
                  className="sm:!w-28"
                  value={et}
                  onChange={(e) => setDT(date, st, e.target.value)}
                />
              </div>
              {!valid && (
                <p className="mt-1 text-xs text-rose-500">
                  Add a title and make sure the end time is after the start.
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-md font-medium">
                Repeat
                <select
                  value={f.repeat}
                  onChange={(e) =>
                    setF({
                      ...f,
                      repeat: e.target.value as CalendarEvent['repeat'],
                    })
                  }
                >
                  <option value="none">Does not repeat</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </label>
            </div>
            <label className="block text-md font-medium">
              Location
              <input
                value={f.location}
                onChange={(e) => setF({ ...f, location: e.target.value })}
              />
            </label>
            <label className="block text-md font-medium">
              Description (optional)
              <textarea
                rows={3}
                value={f.description}
                onChange={(e) => setF({ ...f, description: e.target.value })}
              />
            </label>
          </div>
          <div className="space-y-2 border-t border-line p-5 md:border-l md:border-t-0">
            <p className="font-bold text-md">Add to Calendar</p>
            <p className="text-xs text-mute">
              Also add this event to your calendar app.
            </p>
            {KINDS.map((k) => (
              <button
                key={k}
                className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-md font-medium hover:bg-soft"
                onClick={() => openIn(k, f)}
              >
                <CalIcon kind={k} /> {LABEL[k]}
              </button>
            ))}
          </div>
        </div>
        <div className="sticky bottom-0 flex items-center justify-between border-t border-line bg-card px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {f.id ? (
            <button
              className="btn flex items-center gap-1.5 text-rose-500 hover:bg-rose-500/10"
              onClick={del}
            >
              <Icon n="trash" /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn-primary disabled:opacity-50"
              disabled={!valid}
              onClick={save}
            >
              {f.id ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
