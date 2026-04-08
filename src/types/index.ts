export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  categoryName: string;
  categoryIcon: string;
  categoryColor: string;
  date: string;
  note: string;
  createdAt: string;
}

export interface CategoryDef {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface MonthlySummary {
  monthKey: string;
  income: number;
  expense: number;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarHue: number;
}

export type ThemeMode = 'dark' | 'light';
