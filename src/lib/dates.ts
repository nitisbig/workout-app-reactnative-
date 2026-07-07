import type { Weekday } from '@/lib/types';

export const WEEKDAY_LABELS: { day: Weekday; short: string; long: string }[] = [
  { day: 1, short: 'Mon', long: 'Monday' },
  { day: 2, short: 'Tue', long: 'Tuesday' },
  { day: 3, short: 'Wed', long: 'Wednesday' },
  { day: 4, short: 'Thu', long: 'Thursday' },
  { day: 5, short: 'Fri', long: 'Friday' },
  { day: 6, short: 'Sat', long: 'Saturday' },
  { day: 0, short: 'Sun', long: 'Sunday' },
];

export function todayWeekday(): Weekday {
  return new Date().getDay() as Weekday;
}

export function weekdayOf(ts: number): Weekday {
  return new Date(ts).getDay() as Weekday;
}

/** Local date key like 2026-07-06. */
export function dateKey(ts: number): string {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function formatDuration(ms: number): string {
  const totalMin = Math.max(1, Math.round(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const DATE_FMT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

const DATE_FMT_FULL = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const TIME_FMT = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });

export function formatDate(ts: number): string {
  return DATE_FMT.format(new Date(ts));
}

export function formatDateFull(ts: number): string {
  return DATE_FMT_FULL.format(new Date(ts));
}

export function formatTime(ts: number): string {
  return TIME_FMT.format(new Date(ts));
}

export function formatVolume(v: number): string {
  if (v >= 10000) return `${(v / 1000).toFixed(1)}k`;
  return String(Math.round(v));
}
