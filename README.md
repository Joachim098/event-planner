# Gather — event planner

TypeScript · Next.js 14 (App Router) · Tailwind · Zustand · Zapier

```bash
npm install
npm run dev
npm run format               # Prettier
npm run typecheck            # tsc --noEmit
```

## Calendar sync

- **Google / Outlook:** opens a prefilled "add event" page for that event.
- **Apple (iOS/Mac):** downloads an `.ics` file that opens in Calendar.

Events and tasks are stored in localStorage via Zustand `persist`.

## Other features

- **Recurring events:** daily, weekly or monthly; also exported to Google and `.ics`.
- **Drag to reschedule:** drag an event to another day (moves a whole series).
- **Linked tasks:** attach a task to an event; tick them off from the event modal.

## Redesign

Layout follows the mockup: Today's Tasks + Calendar on the dashboard (`/`), a
full task manager at `/tasks`, global search, notifications (tasks due today or
overdue), light/dark mode, and edit modals with "Add to Calendar" for Google,
Outlook and iOS/Mac. Data is stored in localStorage (`planner-store-v2`).

## Mobile-first

Base styles target phones; `sm`/`md`/`lg` breakpoints scale up. Phones get a
bottom tab bar, bottom-sheet modals/popovers, a dot-and-agenda month view, a
stacked week view and 16px inputs (no iOS zoom). Drag-to-reschedule is a
desktop feature (HTML5 drag-and-drop); on touch, edit the event's date instead.
