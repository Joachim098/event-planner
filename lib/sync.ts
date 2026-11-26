import { addHours, format, parseISO } from 'date-fns';
import { toLocalInput } from './dates';
import type { CalendarEvent, Task } from './types';

const compact = (local: string) => format(parseISO(local), "yyyyMMdd'T'HHmmss");

const FREQ: Record<string, string> = {
  daily: 'DAILY',
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
};
export const rrule = (e: CalendarEvent) =>
  FREQ[e.repeat] ? `RRULE:FREQ=${FREQ[e.repeat]}` : null;

export function googleUrl(e: CalendarEvent) {
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${compact(e.start)}/${compact(e.end)}`,
    details: e.description || '',
    location: e.location || '',
  });
  if (rrule(e)) p.set('recur', rrule(e)!);
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function outlookUrl(e: CalendarEvent) {
  const p = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: e.title,
    startdt: parseISO(e.start).toISOString(),
    enddt: parseISO(e.end).toISOString(),
    body: e.description || '',
    location: e.location || '',
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${p}`;
}

// .ics opens natively in Apple Calendar on iOS and macOS
export function downloadIcs(e: CalendarEvent) {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gather//EN',
    'BEGIN:VEVENT',
    `UID:${e.id}@gather`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${compact(e.start)}`,
    `DTEND:${compact(e.end)}`,
    `SUMMARY:${e.title}`,
    `LOCATION:${e.location || ''}`,
    `DESCRIPTION:${(e.description || '').replace(/\n/g, '\\n')}`,
    ...(rrule(e) ? [rrule(e)] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${e.title.replace(/\W+/g, '-') || 'event'}.ics`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export async function sendToZapier(e: CalendarEvent, target: string) {
  const res = await fetch('/api/zapier', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...e, target }),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Zapier failed');
}

export type Kind = 'google' | 'outlook' | 'apple';

export function openIn(kind: Kind, e: CalendarEvent) {
  if (kind === 'google') window.open(googleUrl(e), '_blank');
  else if (kind === 'outlook') window.open(outlookUrl(e), '_blank');
  else downloadIcs(e);
}

export function taskToEvent(t: Task): CalendarEvent {
  const start = `${t.due}T${t.time}`;
  const end = toLocalInput(addHours(parseISO(start), 1));
  return {
    id: t.id,
    title: t.title,
    start,
    end,
    location: '',
    description: 'Task from Event Planner',
    repeat: 'none',
    priority: t.priority,
  };
}
