import { addHours, getHours, setHours, setMinutes } from 'date-fns';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addDays, dayKey, toLocalInput } from './dates';
import { taskToEvent } from './sync';
import type { CalendarEvent, Priority, Repeat, Task } from './types';

const uid = () => Math.random().toString(36).slice(2, 10);
const now = new Date();
const day = (o: number) => dayKey(addDays(now, o));
const at = (o: number, h: number) =>
  `${day(o)}T${String(h).padStart(2, '0')}:00`;

const ev = (
  id: string,
  o: number,
  h: number,
  len: number,
  title: string,
  priority: Priority,
  description = '',
  repeat: Repeat = 'none',
): CalendarEvent => ({
  id,
  title,
  start: at(o, h),
  end: at(o, h + len),
  location: '',
  description,
  repeat,
  priority,
});
const tk = (
  id: string,
  o: number,
  time: string,
  title: string,
  priority: Priority,
): Task => ({
  id,
  title,
  due: day(o),
  time,
  priority,
  done: false,
});

const seedEvents = [
  ev('e1', 1, 10, 1, 'Team Sync', 'low', 'Design & Dev Teams', 'weekly'),
  ev('e2', 3, 14, 1, 'Project Review', 'medium', 'Quarterly review'),
  ev('e3', 5, 11, 1, 'Client Meeting', 'urgent', 'Kick-off with the client'),
  ev('e4', 0, 15, 1, 'Venue walkthrough', 'high', 'Meet the venue manager'),
];
const seedTasks = [
  tk('t1', 0, '09:00', 'Review client proposal', 'urgent'),
  tk('t2', 0, '11:00', 'Prepare event budget', 'medium'),
  tk('t3', 0, '14:00', 'Send follow-up emails', 'low'),
  tk('t4', 0, '16:00', 'Confirm venue details', 'high'),
  tk('t5', 0, '11:30', 'Prepare presentation slides', 'urgent'),
  tk('t6', 1, '10:00', 'Book the caterer', 'high'),
  tk('t7', 2, '13:00', 'Print name badges', 'medium'),
  tk('t8', 4, '09:30', 'Order signage', 'low'),
];

export const blankTask = (): Task => ({
  title: '',
  due: dayKey(new Date()),
  time: '09:00',
  priority: 'medium',
});

export function blankEvent(d = new Date()): CalendarEvent {
  const s = setMinutes(
    setHours(d, Math.min(22, Math.max(9, getHours(new Date()) + 1))),
    0,
  );
  const e = addHours(s, 1);
  return {
    title: '',
    start: toLocalInput(s),
    end: toLocalInput(e),
    location: '',
    description: '',
    repeat: 'none',
    priority: 'medium',
  };
}

interface State {
  events: CalendarEvent[];
  tasks: Task[];
  saveEvent: (e: CalendarEvent) => string;
  deleteEvent: (id: string) => void;
  saveTask: (t: Task) => string;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addTaskToCalendar: (id: string) => void;
  removeTaskFromCalendar: (id: string) => void;
}

export const onCalendar = (t: Task, events: CalendarEvent[]) =>
  !!t.calendarEventId && events.some((e) => e.id === t.calendarEventId);

const upsert = <T extends { id?: string }>(
  list: T[],
  item: T,
  id: string,
): T[] =>
  list.some((x) => x.id === id)
    ? list.map((x) => (x.id === id ? { ...item, id } : x))
    : [...list, { ...item, id }];

export const useStore = create<State>()(
  persist(
    (set) => ({
      events: seedEvents,
      tasks: seedTasks,
      saveEvent: (e) => {
        const id = e.id ?? uid();
        set((s) => ({ events: upsert(s.events, e, id) }));
        return id;
      },
      deleteEvent: (id) =>
        set((s) => ({
          events: s.events.filter((x) => x.id !== id),
          tasks: s.tasks.map((t) => ({
            ...t,
            eventId: t.eventId === id ? '' : t.eventId,
            calendarEventId:
              t.calendarEventId === id ? undefined : t.calendarEventId,
          })),
        })),
      saveTask: (t) => {
        const id = t.id ?? uid();
        set((s) => {
          const x = taskToEvent(t);
          return {
            tasks: upsert(s.tasks, { done: false, ...t }, id),
            // keep the task's calendar event in sync with edits
            events: s.events.map((e) =>
              e.id === t.calendarEventId
                ? {
                    ...e,
                    title: x.title,
                    start: x.start,
                    end: x.end,
                    priority: x.priority,
                  }
                : e,
            ),
          };
        });
        return id;
      },
      toggleTask: (id) =>
        set((s) => ({
          tasks: s.tasks.map((x) =>
            x.id === id ? { ...x, done: !x.done } : x,
          ),
        })),
      deleteTask: (id) =>
        set((s) => {
          const t = s.tasks.find((x) => x.id === id);
          return {
            tasks: s.tasks.filter((x) => x.id !== id),
            events: s.events.filter((e) => e.id !== t?.calendarEventId),
          };
        }),
      addTaskToCalendar: (id) =>
        set((s) => {
          const t = s.tasks.find((x) => x.id === id);
          if (!t) return s;
          const eid = uid();
          return {
            events: [...s.events, { ...taskToEvent(t), id: eid }],
            tasks: s.tasks.map((x) =>
              x.id === id ? { ...x, calendarEventId: eid } : x,
            ),
          };
        }),
      removeTaskFromCalendar: (id) =>
        set((s) => {
          const t = s.tasks.find((x) => x.id === id);
          if (!t?.calendarEventId) return s;
          return {
            events: s.events.filter((e) => e.id !== t.calendarEventId),
            tasks: s.tasks.map((x) =>
              x.id === id ? { ...x, calendarEventId: undefined } : x,
            ),
          };
        }),
    }),
    { name: 'planner-store-v2', skipHydration: true },
  ),
);
