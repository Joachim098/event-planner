import type { Priority } from './types';

export const PRIORITIES: Priority[] = ['urgent', 'high', 'medium', 'low'];

interface Style {
  label: string;
  tag: string;
  chip: string;
  bar: string;
  dot: string;
  flag: string;
}

export const P: Record<Priority, Style> = {
  urgent: {
    label: 'Urgent',
    dot: 'bg-red-500',
    flag: 'text-red-500',
    tag: 'bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-300',
    chip: 'bg-red-100 text-red-700 dark:bg-red-500/25 dark:text-red-200',
    bar: 'border-l-red-500 bg-red-50 dark:bg-red-500/10',
  },
  high: {
    label: 'High',
    dot: 'bg-orange-500',
    flag: 'text-orange-500',
    tag: 'bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-300',
    chip: 'bg-orange-100 text-orange-700 dark:bg-orange-500/25 dark:text-orange-200',
    bar: 'border-l-orange-500 bg-orange-50 dark:bg-orange-500/10',
  },
  medium: {
    label: 'Medium',
    dot: 'bg-yellow-400',
    flag: 'text-yellow-500',
    tag: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-300',
    chip: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/25 dark:text-yellow-200',
    bar: 'border-l-yellow-400 bg-yellow-50 dark:bg-yellow-500/10',
  },
  low: {
    label: 'Low',
    dot: 'bg-slate-400',
    flag: 'text-slate-400',
    tag: 'bg-slate-100 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300',
    chip: 'bg-slate-100 text-slate-700 dark:bg-slate-500/25 dark:text-slate-200',
    bar: 'border-l-slate-400 bg-slate-50 dark:bg-slate-500/10',
  },
};

export const COMPLETED: Style = {
  label: 'Completed',
  dot: 'bg-blue-500',
  flag: 'text-blue-500',
  tag: 'bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300',
  chip: 'bg-blue-100 text-blue-700',
  bar: 'border-l-blue-500 bg-blue-50 dark:bg-blue-500/10',
};
