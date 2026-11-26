'use client';
import { useEffect, useState, type ReactNode } from 'react';
import { useStore } from '@/lib/store';
import { useUI } from '@/lib/ui';
import EventModal from './EventModal';
import Header from './Header';
import Sidebar from './Sidebar';
import TaskModal from './TaskModal';

export default function Shell({ children }: { children: ReactNode }) {
  const { theme, editingEvent, editingTask, editEvent, editTask } = useUI();
  const [ready, setReady] = useState(false);

  // Data lives in localStorage and "today" depends on the visitor's clock, so
  // render the app only on the client after the stores have been restored.
  // This keeps server and client markup identical (no hydration mismatch).
  useEffect(() => {
    useStore.persist.rehydrate();
    useUI.persist.rehydrate();
    setReady(true);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  if (!ready) return <div className="min-h-screen" aria-busy="true" />;

  return (
    <>
      <Header />
      <div className="mx-auto mt-5 grid max-w-[1500px] gap-4 px-3 pb-28 sm:px-4 lg:grid-cols-[210px_1fr] lg:pb-10">
        <Sidebar />
        <main className="min-w-0">{children}</main>
      </div>
      {editingEvent && (
        <EventModal
          key={editingEvent.id ?? 'new'}
          event={editingEvent}
          onClose={() => editEvent(null)}
        />
      )}
      {editingTask && (
        <TaskModal
          key={editingTask.id ?? 'new'}
          task={editingTask}
          onClose={() => editTask(null)}
        />
      )}
    </>
  );
}
