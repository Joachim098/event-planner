'use client';
import { useState } from 'react';
import { P, PRIORITIES } from '@/lib/priority';
import { onCalendar, useStore } from '@/lib/store';
import type { Task } from '@/lib/types';
import { Icon } from './Icons';

export default function TaskModal({
  task,
  onClose,
}: {
  task: Task;
  onClose: () => void;
}) {
  const {
    events,
    saveTask,
    deleteTask,
    addTaskToCalendar,
    removeTaskFromCalendar,
  } = useStore();
  const [f, setF] = useState(task);
  const was = onCalendar(task, events); // already on the calendar?
  const [toggle, setToggle] = useState(false); // perform add/remove on save
  const set = (k: keyof Task) => (e: { target: { value: string } }) =>
    setF({ ...f, [k]: e.target.value });
  const valid = f.title.trim() !== '' && f.due !== '';

  const save = () => {
    const id = saveTask(f);
    if (toggle) (was ? removeTaskFromCalendar : addTaskToCalendar)(id);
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
        className="max-h-[92dvh] w-full max-w-md space-y-3 overflow-auto rounded-t-2xl bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {f.id ? 'Edit Task' : 'New Task'}
          </h2>
          <button aria-label="Close" onClick={onClose}>
            <Icon n="x" />
          </button>
        </div>
        <label className="block text-xs font-medium">
          Task title *
          <input
            value={f.title}
            onChange={set('title')}
            placeholder="What needs doing?"
          />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium">
            Due date
            <input type="date" value={f.due} onChange={set('due')} />
          </label>
          <label className="text-xs font-medium">
            Time
            <input type="time" value={f.time} onChange={set('time')} />
          </label>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium">Priority</p>
          <div className="flex flex-wrap gap-2">
            {PRIORITIES.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setF({ ...f, priority: p })}
                className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${P[p].tag} ${f.priority === p ? 'ring-2 ring-brand' : ''}`}
              >
                <Icon
                  n="flag"
                  className={`h-3 w-3 fill-current ${P[p].flag}`}
                />{' '}
                {P[p].label}
              </button>
            ))}
          </div>
        </div>
        <label className="block text-xs font-medium">
          Linked event
          <select value={f.eventId ?? ''} onChange={set('eventId')}>
            <option value="">No linked event</option>
            {events
              .filter((e) => e.id !== task.calendarEventId)
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="!h-4 !w-4"
            checked={!!f.done}
            onChange={(e) => setF({ ...f, done: e.target.checked })}
          />
          Mark as completed
        </label>
        <label className="flex items-center gap-2 rounded-lg bg-soft p-3 text-sm font-medium">
          <input
            type="checkbox"
            className="!h-4 !w-4"
            checked={toggle}
            onChange={(e) => setToggle(e.target.checked)}
          />
          <Icon n="cal" />{' '}
          {was ? 'Remove from my calendar' : 'Add to my calendar'}
        </label>
        <div className="flex justify-between pt-2">
          {f.id ? (
            <button
              className="btn text-red-500 hover:bg-red-500/10"
              onClick={() => {
                deleteTask(f.id!);
                onClose();
              }}
            >
              Delete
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
              {f.id ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
