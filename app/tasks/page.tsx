'use client';
import { useState } from 'react';
import { Icon } from '@/components/Icons';
import { fmt12, relDay } from '@/lib/dates';
import { COMPLETED, P, PRIORITIES } from '@/lib/priority';
import { blankTask, onCalendar, useStore } from '@/lib/store';
import type { Priority } from '@/lib/types';
import { useUI } from '@/lib/ui';

type Filter = Priority | 'completed' | null;

export default function TasksPage() {
  const {
    tasks,
    events,
    toggleTask,
    deleteTask,
    addTaskToCalendar,
    removeTaskFromCalendar,
  } = useStore();
  const editTask = useUI((s) => s.editTask);
  const [filter, setFilter] = useState<Filter>(null);

  // Completed tasks automatically live in the Completed category.
  const list = tasks
    .filter((t) =>
      filter === 'completed'
        ? t.done
        : !t.done && (!filter || t.priority === filter),
    )
    .sort((a, b) => `${a.due}${a.time}`.localeCompare(`${b.due}${b.time}`));
  const active = tasks.filter((t) => !t.done);
  const chip = (on: boolean) =>
    `flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${on ? 'ring-2 ring-brand' : ''}`;

  return (
    <section className="card space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <Icon n="checkc" className="h-6 w-6 text-brand" /> Tasks
        </h1>
        <button
          className="btn-primary flex items-center gap-1.5"
          onClick={() => editTask(blankTask())}
        >
          <Icon n="plus" /> Add Task
        </button>
      </div>
      <div className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        <button
          aria-pressed={!filter}
          onClick={() => setFilter(null)}
          className={`${chip(!filter)} bg-soft`}
        >
          All ({active.length})
        </button>
        {PRIORITIES.map((p) => (
          <button
            key={p}
            aria-pressed={filter === p}
            onClick={() => setFilter(filter === p ? null : p)}
            className={`${chip(filter === p)} ${P[p].tag}`}
          >
            <Icon n="flag" className={`h-4 w-4 fill-current ${P[p].flag}`} />{' '}
            {P[p].label} ({active.filter((t) => t.priority === p).length})
          </button>
        ))}
        <button
          aria-pressed={filter === 'completed'}
          onClick={() => setFilter(filter === 'completed' ? null : 'completed')}
          className={`${chip(filter === 'completed')} ${COMPLETED.tag}`}
        >
          <Icon n="flag" className={`h-4 w-4 fill-current ${COMPLETED.flag}`} />{' '}
          Completed ({tasks.length - active.length})
        </button>
      </div>
      {list.length === 0 && (
        <p className="py-8 text-center text-sm text-mute">No tasks here yet.</p>
      )}
      <ul className="space-y-2">
        {list.map((t) => {
          const s = t.done ? COMPLETED : P[t.priority];
          const on = onCalendar(t, events);
          return (
            <li
              key={t.id}
              className={`flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border-l-4 p-3 ${s.bar}`}
            >
              <input
                type="checkbox"
                className="!h-5 !w-5 !p-0"
                checked={!!t.done}
                onChange={() => toggleTask(t.id!)}
                aria-label={`Mark ${t.title} done`}
              />
              <span
                className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${s.tag}`}
              >
                <Icon n="flag" className={`h-3 w-3 fill-current ${s.flag}`} />{' '}
                {s.label}
              </span>
              <div
                className={`min-w-0 flex-1 basis-40 ${t.done ? 'line-through opacity-60' : ''}`}
              >
                <p className="font-semibold">
                  {t.title}
                  {t.eventId && (
                    <span className="ml-2 rounded bg-soft px-1.5 py-0.5 text-xs font-normal text-brand">
                      {events.find((e) => e.id === t.eventId)?.title}
                    </span>
                  )}
                </p>
                <p className="text-xs text-mute">
                  Due {relDay(t.due)} • {fmt12(t.time)}
                </p>
              </div>
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <button
                  className="btn-ghost flex flex-1 items-center justify-center gap-1.5 sm:flex-none"
                  onClick={() =>
                    (on ? removeTaskFromCalendar : addTaskToCalendar)(t.id!)
                  }
                >
                  <Icon n="cal" />{' '}
                  {on ? 'Remove from Calendar' : 'Add to Calendar'}
                </button>
                <button
                  aria-label="Edit task"
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-card hover:bg-soft"
                  onClick={() => editTask(t)}
                >
                  <Icon n="pencil" />
                </button>
                <button
                  aria-label="Delete task"
                  className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-card text-red-500 hover:bg-soft"
                  onClick={() => deleteTask(t.id!)}
                >
                  <Icon n="trash" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
