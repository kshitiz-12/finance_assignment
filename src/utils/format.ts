export function formatCurrency(n: number, currencyCode = 'USD', compact = false): string {
  const abs = Math.abs(n);
  const opts: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits: abs >= 10000 && compact ? 1 : 2,
    notation: compact && abs >= 10000 ? 'compact' : 'standard',
  };
  try {
    return new Intl.NumberFormat(undefined, opts).format(n);
  } catch {
    return new Intl.NumberFormat('en-US', { ...opts, currency: 'USD' }).format(n);
  }
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatLongDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function monthKeyFromDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Current calendar month as `YYYY-MM`. */
export function currentMonthKey(): string {
  return monthKeyFromDate(new Date().toISOString());
}

export function formatMonthKeyLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  const d = new Date(y, m - 1, 1);
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function startOfDayIso(d: Date = new Date()): string {
  const x = new Date(d);
  x.setHours(12, 0, 0, 0);
  return x.toISOString();
}
