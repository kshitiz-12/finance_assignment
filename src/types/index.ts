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

/** User-created category (stored separately from defaults). */
export type CategoryScope = 'income' | 'expense' | 'both';

export interface CustomCategory extends CategoryDef {
  scope: CategoryScope;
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
  /** Local file URI from image picker (profile photo) */
  photoUri?: string | null;
}

export type ThemeMode = 'dark' | 'light';
