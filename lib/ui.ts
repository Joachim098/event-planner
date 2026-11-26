import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CalendarEvent, Task } from './types';

interface UI {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  query: string;
  setQuery: (q: string) => void;
  editingEvent: CalendarEvent | null;
  editingTask: Task | null;
  editEvent: (e: CalendarEvent | null) => void;
  editTask: (t: Task | null) => void;
}

export const useUI = create<UI>()(
  persist(
    (set) => ({
      theme: 'light',
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
      query: '',
      setQuery: (query) => set({ query }),
      editingEvent: null,
      editingTask: null,
      editEvent: (editingEvent) => set({ editingEvent }),
      editTask: (editingTask) => set({ editingTask }),
    }),
    {
      name: 'planner-ui',
      partialize: (s) => ({ theme: s.theme }),
      skipHydration: true,
    },
  ),
);
