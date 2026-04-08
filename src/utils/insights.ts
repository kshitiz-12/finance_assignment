import { Transaction } from '../types';
import { monthKeyFromDate } from './format';

export function buildInsight(transactions: Transaction[]): string {
  const now = new Date();
  const thisWeekStart = new Date(now);
  thisWeekStart.setDate(now.getDate() - 7);
  const prevWeekStart = new Date(now);
  prevWeekStart.setDate(now.getDate() - 14);

  const food = (t: Transaction) =>
    t.type === 'expense' && (t.categoryId === 'food' || t.categoryName.toLowerCase().includes('food'));

  const sumFood = (list: Transaction[]) =>
    list.filter(food).reduce((s, t) => s + t.amount, 0);

  const thisWeek = transactions.filter((t) => new Date(t.date) >= thisWeekStart);
  const prevWeek = transactions.filter(
    (t) => new Date(t.date) >= prevWeekStart && new Date(t.date) < thisWeekStart
  );

  const a = sumFood(thisWeek);
  const b = sumFood(prevWeek) || 1;
  const pct = Math.round(((a - b) / b) * 100);

  if (thisWeek.filter(food).length > 0) {
    if (pct > 5) {
      return `You spent ${pct}% more on food this week — consider meal prep.`;
    }
    if (pct < -5) {
      return `Nice — food spending is down ${Math.abs(pct)}% vs last week.`;
    }
  }

  const month = monthKeyFromDate(now.toISOString());
  const monthExp = transactions
    .filter((t) => t.type === 'expense' && monthKeyFromDate(t.date) === month)
    .reduce((s, t) => s + t.amount, 0);
  const monthInc = transactions
    .filter((t) => t.type === 'income' && monthKeyFromDate(t.date) === month)
    .reduce((s, t) => s + t.amount, 0);

  if (monthInc > 0 && monthExp > 0) {
    const ratio = Math.round((monthExp / monthInc) * 100);
    return `This month you’ve used ${ratio}% of income on expenses — stay on track.`;
  }

  return 'Add a few transactions to unlock personalized spending insights.';
}
