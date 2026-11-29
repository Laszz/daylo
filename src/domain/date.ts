export function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

export function addDays(key: string, amount: number) {
  const date = fromDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

export function dayNumber(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86_400_000;
}

export function diffDays(from: string, to: string) {
  return dayNumber(to) - dayNumber(from);
}

export function weekdayBit(key: string) {
  const day = fromDateKey(key).getDay();
  return 1 << ((day + 6) % 7);
}

export function weekdayIndex(key: string) {
  return (fromDateKey(key).getDay() + 6) % 7;
}

export function isFuture(key: string, today: string) {
  return key > today;
}

export function formatLongDate(key: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(fromDateKey(key));
}

export function formatMonthYear(key: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
    fromDateKey(key),
  );
}

export function formatShortDate(key: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(
    fromDateKey(key),
  );
}

export function formatCalendarDate(key: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(fromDateKey(key));
}

export function monthKey(key: string) {
  return key.slice(0, 7);
}

export function monthStart(key: string) {
  return `${monthKey(key)}-01`;
}

export function shiftMonth(key: string, amount: number) {
  const date = fromDateKey(monthStart(key));
  date.setMonth(date.getMonth() + amount);
  return toDateKey(date);
}

export function monthDays(key: string) {
  const start = fromDateKey(monthStart(key));
  const days: string[] = [];
  const cursor = new Date(start);
  while (cursor.getMonth() === start.getMonth()) {
    days.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function monthOffset(key: string) {
  return weekdayIndex(monthStart(key));
}

export function lastDays(end: string, count: number) {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    days.push(addDays(end, -i));
  }
  return days;
}

export function todayKey() {
  return toDateKey(new Date());
}
