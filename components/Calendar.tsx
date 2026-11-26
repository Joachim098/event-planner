'use client';
import {
  format,
  getMonth,
  getYear,
  isSameMonth,
  parseISO,
  setMonth,
  setYear,
  startOfMonth,
} from 'date-fns';
import {
  useState,
  type CSSProperties,
  type DragEvent,
  type MouseEvent,
} from 'react';
import {
  dayDiff,
  dayKey,
  fmtTime,
  occursOn,
  shiftCursor,
  shiftLocal,
  todayKey,
  visibleDays,
} from '@/lib/dates';
import { P } from '@/lib/priority';
import { blankEvent, useStore } from '@/lib/store';
import { openIn } from '@/lib/sync';
import type { CalendarEvent, View } from '@/lib/types';
import { useUI } from '@/lib/ui';
import { CalIcon, KINDS, LABEL } from './CalIcons';
import { Icon } from './Icons';

const VIEWS: View[] = ['day', 'week', 'month'];
const MONTHS = Array.from({ length: 12 }, (_, i) =>
  format(new Date(2000, i, 1), 'MMMM'),
);
interface Pop {
  event: CalendarEvent;
  day: Date;
  x: number;
  y: number;
}

export default function Calendar() {
  const events = useStore((s) => s.events);
  const saveEvent = useStore((s) => s.saveEvent);
  const editEvent = useUI((s) => s.editEvent);
  const [view, setView] = useState<View>('month');
  const [cursor, setCursor] = useState(new Date());
  const [sel, setSel] = useState(todayKey());
  const [filter, setFilter] = useState('');
  const [pop, setPop] = useState<Pop | null>(null);
  const [picker, setPicker] = useState(false);
  const f = filter.trim().toLowerCase();
  const days = visibleDays(view, cursor);
  const selDate = parseISO(`${sel}T00:00`);

  const forDay = (d: Date) =>
    events
      .filter(
        (e) =>
          occursOn(e, d) &&
          (!f ||
            `${e.title} ${e.location} ${e.description}`
              .toLowerCase()
              .includes(f)),
      )
      .sort((a, b) => a.start.slice(11).localeCompare(b.start.slice(11)));

  // Desktop drag-and-drop. Recurring events move the whole series.
  const drop = (ev: DragEvent<HTMLElement>, d: Date) => {
    ev.preventDefault();
    const { id, from } = JSON.parse(ev.dataTransfer.getData('text/plain'));
    const n = dayDiff(from, dayKey(d));
    const e = events.find((x) => x.id === id);
    if (e && n)
      saveEvent({
        ...e,
        start: shiftLocal(e.start, n),
        end: shiftLocal(e.end, n),
      });
  };

  const open = (
    ev: MouseEvent<HTMLElement>,
    event: CalendarEvent,
    day: Date,
  ) => {
    const r = ev.currentTarget.getBoundingClientRect();
    setPop({
      event,
      day,
      x: Math.max(8, Math.min(r.left, window.innerWidth - 316)),
      y: Math.min(r.bottom + 6, window.innerHeight - 230),
    });
  };
  const occurrence = (p: Pop): CalendarEvent => {
    const n = dayDiff(p.event.start.slice(0, 10), dayKey(p.day));
    return {
      ...p.event,
      start: shiftLocal(p.event.start, n),
      end: shiftLocal(p.event.end, n),
    };
  };

  const title =
    view === 'month'
      ? format(cursor, 'MMMM yyyy')
      : format(cursor, 'MMMM d, yyyy');
  const gridCols =
    view === 'month'
      ? 'grid-cols-7'
      : view === 'week'
        ? 'grid-cols-1 md:grid-cols-7'
        : 'grid-cols-1';

  return (
    <section className="card min-w-0 space-y-3">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <h2 className="mr-auto flex items-center gap-2 text-lg font-bold">
          <Icon n="cal" className="h-6 w-6 text-brand" /> Calendar
        </h2>
        <div className="order-last flex w-full overflow-hidden rounded-lg bg-soft p-1 sm:order-none sm:w-auto">
          {VIEWS.map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              aria-pressed={view === v}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-medium capitalize sm:flex-none sm:py-1.5 ${view === v ? 'bg-brand text-white' : ''}`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-52">
          <Icon
            n="search"
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute"
          />
          <input
            className="!pl-9"
            placeholder="Filter events…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
      </div>

      <div className="relative flex items-center gap-1 sm:gap-2">
        <button
          aria-label="Previous"
          className="grid h-10 w-10 place-items-center rounded-lg hover:bg-soft"
          onClick={() => setCursor(shiftCursor(view, cursor, -1))}
        >
          <Icon n="left" />
        </button>
        <button
          aria-label="Next"
          className="grid h-10 w-10 place-items-center rounded-lg hover:bg-soft"
          onClick={() => setCursor(shiftCursor(view, cursor, 1))}
        >
          <Icon n="right" />
        </button>
        <button
          className="flex min-w-0 items-center gap-1 text-base font-bold sm:text-lg"
          onClick={() => setPicker(!picker)}
        >
          <span className="truncate">{title}</span> <Icon n="down" />
        </button>
        <button
          className="btn-ghost ml-auto"
          onClick={() => {
            setCursor(new Date());
            setSel(todayKey());
          }}
        >
          Today
        </button>
        <button
          aria-label="New event"
          className="btn-primary flex items-center gap-1"
          onClick={() => editEvent(blankEvent(selDate))}
        >
          <Icon n="plus" /> <span className="hidden sm:inline">Event</span>
        </button>
        {picker && (
          <div className="absolute left-0 top-12 z-20 flex w-64 gap-2 rounded-xl border border-line bg-card p-3 shadow-lg">
            <select
              value={getMonth(cursor)}
              onChange={(e) =>
                setCursor(startOfMonth(setMonth(cursor, +e.target.value)))
              }
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>
                  {m}
                </option>
              ))}
            </select>
            <input
              type="number"
              className="!w-24"
              value={getYear(cursor)}
              onChange={(e) =>
                e.target.value &&
                setCursor(startOfMonth(setYear(cursor, +e.target.value)))
              }
            />
          </div>
        )}
      </div>

      <div
        className={`grid gap-px overflow-hidden rounded-xl border border-line bg-line ${gridCols}`}
      >
        {view !== 'day' &&
          ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div
              key={d}
              className={`bg-card py-2 text-center text-[11px] text-mute sm:text-xs ${view === 'week' ? 'hidden md:block' : ''}`}
            >
              {d}
            </div>
          ))}
        {days.map((d) => {
          const k = dayKey(d);
          const list = forDay(d);
          const month = view === 'month';
          const shown = month ? list.slice(0, 2) : list;
          const dim = month && !isSameMonth(d, cursor);
          return (
            <div
              key={k}
              onClick={() => setSel(k)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => drop(e, d)}
              className={`group min-w-0 p-1.5 md:p-2 ${month ? 'min-h-14 md:min-h-[96px]' : 'min-h-16 md:min-h-72'} ${k === sel ? 'bg-soft' : 'bg-card'} ${dim ? 'opacity-30' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`grid h-6 min-w-6 place-items-center rounded-full text-xs md:h-7 md:min-w-7 md:text-sm ${k === todayKey() ? 'bg-brand font-semibold text-white' : ''}`}
                  >
                    {format(d, 'd')}
                  </span>
                  {!month && (
                    <span className="text-xs text-mute md:hidden">
                      {format(d, 'EEEE')}
                    </span>
                  )}
                </div>
                <button
                  disabled={dim}
                  aria-label={`Add event on ${k}`}
                  className="hidden rounded p-1 text-mute hover:bg-line md:invisible md:block md:group-hover:visible"
                  onClick={(e) => {
                    e.stopPropagation();
                    editEvent(blankEvent(parseISO(`${k}T09:00`)));
                  }}
                >
                  <Icon n="plus" className="h-3.5 w-3.5" />
                </button>
              </div>
              {month && list.length > 0 && (
                <div className="mt-1 flex flex-wrap justify-center gap-0.5 md:hidden">
                  {list.slice(0, 3).map((e) => (
                    <span
                      key={e.id}
                      className={`h-1.5 w-1.5 rounded-full ${P[e.priority].dot}`}
                    />
                  ))}
                </div>
              )}
              {shown.map((e) => (
                <button
                  disabled={dim}
                  key={e.id}
                  draggable={!dim}
                  onDragStart={(ev) =>
                    ev.dataTransfer.setData(
                      'text/plain',
                      JSON.stringify({ id: e.id, from: k }),
                    )
                  }
                  onClick={(ev) => {
                    ev.stopPropagation();
                    open(ev, e, d);
                  }}
                  className={`mt-1 w-full truncate rounded-full px-2 py-1 text-left text-xs font-medium md:py-0.5 ${month ? 'hidden md:block' : 'block'} ${P[e.priority].chip}`}
                >
                  {!month && <b>{fmtTime(e.start)} </b>}
                  {e.title}
                </button>
              ))}
              {month && list.length > 2 && (
                <button
                  className="mt-1 hidden text-xs text-mute hover:underline md:block"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setCursor(d);
                    setView('day');
                  }}
                >
                  +{list.length - 2} more
                </button>
              )}
            </div>
          );
        })}
      </div>

      {view === 'month' && (
        <div className="space-y-2 md:hidden">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">{format(selDate, 'EEEE, MMM d')}</h3>
          </div>
          {forDay(selDate).length === 0 && (
            <p className="text-sm text-mute">No events on this day.</p>
          )}
          {forDay(selDate).map((e) => (
            <button
              key={e.id}
              onClick={(ev) => open(ev, e, selDate)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm ${P[e.priority].chip}`}
            >
              <b className="shrink-0">{fmtTime(e.start)}</b>{' '}
              <span className="truncate">{e.title}</span>
            </button>
          ))}
        </div>
      )}

      {pop && (
        <>
          <div
            className="fixed inset-0 z-30 bg-black/20 md:bg-transparent"
            onClick={() => setPop(null)}
          />
          <div
            role="dialog"
            style={
              { '--x': `${pop.x}px`, '--y': `${pop.y}px` } as CSSProperties
            }
            className="fixed inset-x-0 bottom-0 z-40 space-y-2 rounded-t-2xl border border-line bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl md:inset-x-auto md:bottom-auto md:left-[var(--x)] md:top-[var(--y)] md:w-[300px] md:rounded-2xl md:pb-4"
          >
            <div className="flex items-center gap-2 font-semibold">
              <span
                className={`h-2.5 w-2.5 rounded-full ${P[pop.event.priority].dot}`}
              />
              {pop.event.title}
            </div>
            <p className="flex items-center gap-2 text-sm text-mute">
              <Icon n="clock" />
              {format(pop.day, 'EEE, MMM d')} • {fmtTime(pop.event.start)} –{' '}
              {fmtTime(pop.event.end)}
            </p>
            {(pop.event.description || pop.event.location) && (
              <p className="flex items-center gap-2 text-sm text-mute">
                <Icon n="users" />
                {pop.event.description || pop.event.location}
              </p>
            )}
            <div className="flex items-center gap-2 pt-1">
              <button
                className="btn-ghost flex items-center gap-1.5"
                onClick={() => {
                  editEvent(pop.event);
                  setPop(null);
                }}
              >
                <Icon n="pencil" /> Edit
              </button>
              <span className="text-sm">Add to:</span>
              {KINDS.map((k) => (
                <button
                  key={k}
                  title={LABEL[k]}
                  aria-label={LABEL[k]}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-line hover:bg-soft md:h-9 md:w-9"
                  onClick={() => openIn(k, occurrence(pop))}
                >
                  <CalIcon kind={k} />
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
