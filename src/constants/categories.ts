import { CategoryDef } from '../types';

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  { id: 'food', name: 'Food', icon: 'restaurant', color: '#FF6B9D' },
  { id: 'transport', name: 'Transport', icon: 'car-sport', color: '#00C9FF' },
  { id: 'shopping', name: 'Shopping', icon: 'bag-handle', color: '#A78BFA' },
  { id: 'bills', name: 'Bills', icon: 'document-text', color: '#FBBF24' },
  { id: 'entertainment', name: 'Fun', icon: 'game-controller', color: '#34D399' },
  { id: 'health', name: 'Health', icon: 'medical', color: '#F472B6' },
  { id: 'salary', name: 'Salary', icon: 'wallet', color: '#6C63FF' },
  { id: 'investment', name: 'Invest', icon: 'trending-up', color: '#22D3EE' },
  { id: 'other', name: 'Other', icon: 'ellipsis-horizontal-circle', color: '#94A3B8' },
];

export function getCategoryById(id: string): CategoryDef {
  return DEFAULT_CATEGORIES.find((c) => c.id === id) ?? DEFAULT_CATEGORIES[DEFAULT_CATEGORIES.length - 1];
}
