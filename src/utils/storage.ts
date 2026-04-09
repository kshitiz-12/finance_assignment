import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomCategory, MonthlySummary, Transaction, UserProfile } from '../types';
import { DEFAULT_CURRENCY_CODE } from '../constants/currencies';

const KEYS = {
  transactions: '@finance/transactions',
  monthly: '@finance/monthly_summary',
  profile: '@finance/profile',
  theme: '@finance/theme',
  session: '@finance/session',
  currency: '@finance/currency',
  customCategories: '@finance/custom_categories',
} as const;

const EMPTY_PROFILE: UserProfile = {
  name: '',
  email: '',
  avatarHue: 265,
  photoUri: null,
};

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
  if (!raw) return [];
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

/** Clears saved transactions and monthly rollups (e.g. new account or reset). */
export async function clearTransactionsStorage(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.transactions, KEYS.monthly]);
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
    return { ...EMPTY_PROFILE };
  }
  try {
    const p = JSON.parse(raw) as UserProfile;
    return {
      ...EMPTY_PROFILE,
      ...p,
      photoUri: p.photoUri ?? null,
    };
  } catch {
    return { ...EMPTY_PROFILE };
  }
}

export async function saveProfile(p: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.profile, JSON.stringify(p));
}

export async function loadCurrencyCode(): Promise<string> {
  const raw = await AsyncStorage.getItem(KEYS.currency);
  if (raw && /^[A-Z]{3}$/.test(raw)) return raw;
  return DEFAULT_CURRENCY_CODE;
}

export async function saveCurrencyCode(code: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.currency, code);
}

export async function loadCustomCategories(): Promise<CustomCategory[]> {
  const raw = await AsyncStorage.getItem(KEYS.customCategories);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CustomCategory[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCustomCategories(list: CustomCategory[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.customCategories, JSON.stringify(list));
}

export async function clearCustomCategoriesStorage(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.customCategories);
}

export async function loadThemeMode(): Promise<'dark' | 'light'> {
  const raw = await AsyncStorage.getItem(KEYS.theme);
  if (raw === 'light' || raw === 'dark') return raw;
  return 'dark';
}

export async function saveThemeMode(mode: 'dark' | 'light'): Promise<void> {
  await AsyncStorage.setItem(KEYS.theme, mode);
}
