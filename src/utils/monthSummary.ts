import { Transaction } from '../types';
import { monthKeyFromDate } from './format';

export function totalsForMonthKey(list: Transaction[], monthKey: string) {
  let income = 0;
  let expense = 0;
  for (const t of list) {
    if (monthKeyFromDate(t.date) !== monthKey) continue;
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, net: income - expense };
}
