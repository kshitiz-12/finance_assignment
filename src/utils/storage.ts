import AsyncStorage from '@react-native-async-storage/async-storage';
import { MonthlySummary, Transaction, UserProfile } from '../types';

const KEYS = {
  transactions: '@finance/transactions',
  monthly: '@finance/monthly_summary',
  profile: '@finance/profile',
  theme: '@finance/theme',
  seeded: '@finance/seeded',
  session: '@finance/session',
} as const;

export type SessionPayload = {
  isSignedIn: boolean;
  email: string | null;
};

export async function loadSession(): Promise<SessionPayload> {
  const raw = await AsyncStorage.getItem(KEYS.session);
  if (!raw) return { isSignedIn: false, email: null };
  try {
    const j = JSON.parse(raw) as SessionPayload;
    return { isSignedIn: !!j.isSignedIn, email: j.email ?? null };
  } catch {
    return { isSignedIn: false, email: null };
  }
}

export async function saveSession(payload: SessionPayload): Promise<void> {
  await AsyncStorage.setItem(KEYS.session, JSON.stringify(payload));
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.session);
}

const DEMO_TRANSACTIONS: Transaction[] = [
  {
    id: 'demo-1',
    amount: 3200,
    type: 'income',
    categoryId: 'salary',
    categoryName: 'Salary',
    categoryIcon: 'wallet',
    categoryColor: '#6C63FF',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    note: 'Payroll',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-2',
    amount: 84.5,
    type: 'expense',
    categoryId: 'food',
    categoryName: 'Food',
    categoryIcon: 'restaurant',
    categoryColor: '#FF6B9D',
    date: new Date(Date.now() - 86400000).toISOString(),
    note: 'Groceries',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'demo-3',
    amount: 42,
    type: 'expense',
    categoryId: 'transport',
    categoryName: 'Transport',
    categoryIcon: 'car-sport',
    categoryColor: '#00C9FF',
    date: new Date().toISOString(),
    note: 'Ride share',
    createdAt: new Date().toISOString(),
  },
];

function recomputeMonthly(transactions: Transaction[]): MonthlySummary[] {
  const map = new Map<string, { income: number; expense: number }>();
  for (const t of transactions) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const cur = map.get(key) ?? { income: 0, expense: 0 };
    if (t.type === 'income') cur.income += t.amount;
    else cur.expense += t.amount;
    map.set(key, cur);
  }
  return Array.from(map.entries()).map(([monthKey, v]) => ({
    monthKey,
    income: v.income,
    expense: v.expense,
  }));
}

export async function loadTransactions(): Promise<Transaction[]> {
  const raw = await AsyncStorage.getItem(KEYS.transactions);
  if (!raw) {
    const seeded = await AsyncStorage.getItem(KEYS.seeded);
    if (!seeded) {
      await AsyncStorage.setItem(KEYS.seeded, '1');
      await saveTransactions(DEMO_TRANSACTIONS);
      await saveMonthlySummary(recomputeMonthly(DEMO_TRANSACTIONS));
      return DEMO_TRANSACTIONS;
    }
    return [];
  }
  try {
    return JSON.parse(raw) as Transaction[];
  } catch {
    return [];
  }
}

export async function saveTransactions(list: Transaction[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.transactions, JSON.stringify(list));
  await saveMonthlySummary(recomputeMonthly(list));
}

export async function loadMonthlySummary(): Promise<MonthlySummary[]> {
  const raw = await AsyncStorage.getItem(KEYS.monthly);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as MonthlySummary[];
  } catch {
    return [];
  }
}

async function saveMonthlySummary(list: MonthlySummary[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.monthly, JSON.stringify(list));
}

export async function loadProfile(): Promise<UserProfile> {
  const raw = await AsyncStorage.getItem(KEYS.profile);
  if (!raw) {
    return { name: 'Alex Morgan', email: 'alex@nova.finance', avatarHue: 265 };
  }
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return { name: 'Alex Morgan', email: 'alex@nova.finance', avatarHue: 265 };
  }
}

export async function saveProfile(p: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(p));
}

export async function loadThemeMode(): Promise<'dark' | 'light'> {
  const raw = await AsyncStorage.getItem(KEYS.theme);
  if (raw === 'light' || raw === 'dark') return raw;
  return 'dark';
}

export async function saveThemeMode(mode: 'dark' | 'light'): Promise<void> {
  await AsyncStorage.setItem(KEYS.theme, mode);
}
