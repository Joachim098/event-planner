export type View = 'day' | 'week' | 'month';
export type Repeat = 'none' | 'daily' | 'weekly' | 'monthly';
export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export interface CalendarEvent {
  id?: string;
  title: string;
  start: string; // local "YYYY-MM-DDTHH:mm"
  end: string;
  location: string;
  description: string;
  repeat: Repeat;
  priority: Priority;
  autoSync?: boolean;
  googleId?: string;
}

export interface Task {
  id?: string;
  title: string;
  due: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  priority: Priority;
  done?: boolean;
  eventId?: string; // optional linked event
  calendarEventId?: string; // event created from this task
}
