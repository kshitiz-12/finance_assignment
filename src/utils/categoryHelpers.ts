import { DEFAULT_CATEGORIES } from '../constants/categories';
import { CategoryDef, CustomCategory, TransactionType } from '../types';

export function defaultCategoriesForType(type: TransactionType): CategoryDef[] {
  if (type === 'income') {
    return DEFAULT_CATEGORIES.filter((c) => ['salary', 'investment', 'other'].includes(c.id));
  }
  return DEFAULT_CATEGORIES.filter((c) => !['salary', 'investment'].includes(c.id));
}

function customMatchesType(c: CustomCategory, type: TransactionType): boolean {
  if (c.scope === 'both') return true;
  return type === 'income' ? c.scope === 'income' : c.scope === 'expense';
}

export function mergeCategoriesForType(type: TransactionType, custom: CustomCategory[]): CategoryDef[] {
  const base = defaultCategoriesForType(type);
  const extras = custom.filter((c) => customMatchesType(c, type)).map(
    (c): CategoryDef => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      color: c.color,
    })
  );
  return [...base, ...extras];
}

export function resolveCategory(id: string, custom: CustomCategory[]): CategoryDef | undefined {
  const fromCustom = custom.find((c) => c.id === id);
  if (fromCustom) {
    return {
      id: fromCustom.id,
      name: fromCustom.name,
      icon: fromCustom.icon,
      color: fromCustom.color,
    };
  }
  return DEFAULT_CATEGORIES.find((c) => c.id === id);
}
