import { Transaction } from '../types';

export type DayBucket = {
  /** Local calendar key YYYY-MM-DD */
  dayKey: string;
  labelWeekday: string;
  labelMonthDay: string;
  income: number;
  expense: number;
  net: number;
};

function pad(n: number) {
  return String(n).padStart(2, '0');
}

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function txDayKey(iso: string): string {
  const d = new Date(iso);
  return localDayKey(d);
}

/** Last `numDays` calendar days ending today (local), oldest first. */
export function buildDailyBuckets(transactions: Transaction[], numDays: number): DayBucket[] {
  const buckets: DayBucket[] = [];
  const weekdayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  const mdFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

  for (let ago = numDays - 1; ago >= 0; ago--) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ago);
    const key = localDayKey(d);
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (txDayKey(t.date) !== key) continue;
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }
    buckets.push({
      dayKey: key,
      labelWeekday: weekdayFmt.format(d),
      labelMonthDay: mdFmt.format(d),
      income,
      expense,
      net: income - expense,
    });
  }
  return buckets;
}
