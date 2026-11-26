import { NextResponse } from 'next/server';

// Forwards an event to a Zapier Catch Hook. The Zap then creates the event
// in Google Calendar, Outlook or iCloud with real OAuth-backed accounts.
export async function POST(req: Request) {
  const url = process.env.ZAPIER_WEBHOOK_URL;
  if (!url) {
    return NextResponse.json(
      { error: 'Set ZAPIER_WEBHOOK_URL in .env.local' },
      { status: 500 },
    );
  }
  const event = await req.json();
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
  });
  return NextResponse.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}
