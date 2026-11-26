import { rrule } from './sync';
import type { CalendarEvent } from './types';

declare global {
  interface Window {
    google?: any;
  }
}

const SCOPE = 'https://www.googleapis.com/auth/calendar.events';
const API = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
let token: string | null = null;
let expires = 0;

function loadGsi() {
  return new Promise<void>((resolve, reject) => {
    if (window.google?.accounts) return resolve();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not load Google sign-in.'));
    document.head.appendChild(s);
  });
}

// Google Identity Services token flow: runs in the browser, no server secret.
async function getToken(): Promise<string> {
  if (token && Date.now() < expires) return token;
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId)
    throw new Error('Set NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local');
  await loadGsi();
  return new Promise<string>((resolve, reject) => {
    window.google.accounts.oauth2
      .initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: (r: any) => {
          if (r.error) return reject(new Error(r.error));
          token = r.access_token;
          expires = Date.now() + (r.expires_in - 60) * 1000;
          resolve(r.access_token);
        },
        error_callback: (e: any) =>
          reject(new Error(e.type || 'Google sign-in was closed.')),
      })
      .requestAccessToken();
  });
}

async function call(
  method: string,
  path: string,
  body?: unknown,
): Promise<any> {
  const res = await fetch(API + path, {
    method,
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Google Calendar error (${res.status})`);
  return res.status === 204 ? null : res.json();
}

const stamp = (s: string) => ({
  dateTime: `${s}:00`,
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
});

export async function pushToGoogle(e: CalendarEvent) {
  const body = {
    summary: e.title,
    location: e.location,
    description: e.description,
    start: stamp(e.start),
    end: stamp(e.end),
    ...(rrule(e) && { recurrence: [rrule(e)] }),
  };
  const res = e.googleId
    ? await call('PATCH', `/${e.googleId}`, body)
    : await call('POST', '', body);
  return res.id;
}

export async function removeFromGoogle(e: CalendarEvent) {
  if (e.googleId) await call('DELETE', `/${e.googleId}`);
}
