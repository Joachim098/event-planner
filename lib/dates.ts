import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfWeek,
  format,
  getDate,
  getDay,
  isToday,
  isTomorrow,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { CalendarEvent, View } from './types';

// All formatting goes through date-fns with fixed patterns, so output never
// depends on the server's or browser's locale.
export { addDays, startOfWeek };
export const DAY_FMT = 'yyyy-MM-dd';
export const LOCAL_FMT = "yyyy-MM-dd'T'HH:mm";

export const dayKey = (d: Date) => format(d, DAY_FMT);
export const toLocalInput = (d: Date) => format(d, LOCAL_FMT);
export const todayKey = () => dayKey(new Date());
export const shiftLocal = (str: string, n: number) =>
  toLocalInput(addDays(parseISO(str), n));
export const fmtTime = (iso: string) => format(parseISO(iso), 'h:mm a');
export const fmt12 = (hm: string) => fmtTime(`2000-01-01T${hm}`);
export const dayDiff = (a: string, b: string) =>
  differenceInCalendarDays(parseISO(b), parseISO(a));

export function relDay(k: string) {
  const d = parseISO(k);
  if (isToday(d)) return 'Today';
  if (isTomorrow(d)) return 'Tomorrow';
  return format(d, 'EEE, MMM d');
}

export function visibleDays(view: View, cursor: Date): Date[] {
  if (view === 'day') return [cursor];
  if (view === 'week')
    return eachDayOfInterval({
      start: startOfWeek(cursor),
      end: endOfWeek(cursor),
    });
  const first = startOfWeek(startOfMonth(cursor));
  return Array.from({ length: 42 }, (_, i) => addDays(first, i));
}

export function shiftCursor(view: View, cursor: Date, dir: number) {
  if (view === 'day') return addDays(cursor, dir);
  if (view === 'week') return addDays(cursor, 7 * dir);
  return addMonths(startOfMonth(cursor), dir);
}

export function occursOn(e: CalendarEvent, d: Date) {
  const k = dayKey(d);
  const s = e.start.slice(0, 10);
  if (k < s) return false;
  const sd = parseISO(s);
  if (e.repeat === 'daily') return true;
  if (e.repeat === 'weekly') return getDay(sd) === getDay(d);
  if (e.repeat === 'monthly') return getDate(sd) === getDate(d);
  return k === s;
}
