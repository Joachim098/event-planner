'use client';
import Link from 'next/link';
import { useState } from 'react';
import { fmt12, todayKey } from '@/lib/dates';
import { P } from '@/lib/priority';
import { blankTask, onCalendar, useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import { Icon } from './Icons';

export default function TodayTasks() {
  const {
    tasks,
    events,
    toggleTask,
    deleteTask,
    addTaskToCalendar,
    removeTaskFromCalendar,
  } = useStore();
  const editTask = useUI((s) => s.editTask);
  const [menu, setMenu] = useState<string | null>(null);
  const today = tasks.filter((t) => t.due === todayKey());
  const list = today
    .filter((t) => !t.done)
    .sort((a, b) => a.time.localeCompare(b.time));
  const doneCount = today.length - list.length;
  const item =
    'flex w-full items-center gap-2 rounded px-2 py-2 text-left text-sm hover:bg-soft';

  return (
    <section className="card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Icon n="checkc" className="h-6 w-6 text-brand" /> Today&rsquo;s Tasks
        </h2>
        <Link
          href="/tasks"
          className="flex items-center gap-1 text-sm font-medium text-brand"
        >
          View all <Icon n="arrow" />
        </Link>
      </div>
      {list.length === 0 && (
        <p className="py-6 text-center text-sm text-mute">
          Nothing left for today. Enjoy the calm.
        </p>
      )}
      {list.map((t) => {
        const on = onCalendar(t, events);
        return (
          <div
            key={t.id}
            className={`relative flex items-start gap-3 rounded-xl border-l-4 p-3 ${P[t.priority].bar}`}
          >
            <input
              type="checkbox"
              className="!mt-1 !h-5 !w-5 !p-0"
              checked={!!t.done}
              onChange={() => toggleTask(t.id!)}
              aria-label={`Mark ${t.title} done`}
            />
            <div className="min-w-0 flex-1">
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${P[t.priority].tag}`}
              >
                <Icon
                  n="flag"
                  className={`h-3 w-3 fill-current ${P[t.priority].flag}`}
                />{' '}
                {P[t.priority].label}
              </span>
              <p className="mt-1 font-semibold">{t.title}</p>
              <p className="flex items-center gap-1 text-xs text-mute">
                <Icon n="clock" className="h-3.5 w-3.5" /> Today •{' '}
                {fmt12(t.time)}
                {on && <span className="ml-1 text-brand">· On calendar</span>}
              </p>
            </div>
            <button
              aria-label="Task menu"
              className="rounded p-1 text-mute hover:bg-line"
              onClick={() => setMenu(menu === t.id ? null : t.id!)}
            >
              <Icon n="dots" />
            </button>
            {menu === t.id && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenu(null)}
                />
                <div className="absolute right-3 top-10 z-20 w-52 rounded-lg border border-line bg-card p-1 shadow-lg">
                  <button
                    className={item}
                    onClick={() => {
                      (on ? removeTaskFromCalendar : addTaskToCalendar)(t.id!);
                      setMenu(null);
                    }}
                  >
                    <Icon n="cal" />{' '}
                    {on ? 'Remove from calendar' : 'Add to calendar'}
                  </button>
                  <button
                    className={item}
                    onClick={() => {
                      editTask(t);
                      setMenu(null);
                    }}
                  >
                    <Icon n="pencil" /> Edit
                  </button>
                  <button
                    className={`${item} text-red-500`}
                    onClick={() => {
                      deleteTask(t.id!);
                      setMenu(null);
                    }}
                  >
                    <Icon n="trash" /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}
      {doneCount > 0 && (
        <Link
          href="/tasks"
          className="flex items-center gap-1.5 text-sm text-blue-500"
        >
          <Icon n="flag" className="h-4 w-4 fill-current" /> {doneCount}{' '}
          completed today
        </Link>
      )}
      <button
        className="btn-primary flex items-center justify-center gap-1.5 !py-3"
        onClick={() => editTask(blankTask())}
      >
        <Icon n="plus" /> Add Task
      </button>
    </section>
  );
}
