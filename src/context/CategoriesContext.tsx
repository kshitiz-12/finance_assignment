import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CustomCategory, TransactionType } from '../types';
import { clearCustomCategoriesStorage, loadCustomCategories, saveCustomCategories } from '../utils/storage';
import type { CategoryDef } from '../types';
import { mergeCategoriesForType, resolveCategory } from '../utils/categoryHelpers';

type Ctx = {
  customCategories: CustomCategory[];
  ready: boolean;
  categoriesForType: (type: TransactionType) => CategoryDef[];
  resolveById: (id: string) => CategoryDef | undefined;
  addCustomCategory: (c: Omit<CustomCategory, 'id'>) => Promise<void>;
  removeCustomCategory: (id: string) => Promise<void>;
  /** Reload from storage (e.g. after clearing data on sign-up). */
  reloadCustomCategories: () => Promise<void>;
  clearAllCustomCategories: () => Promise<void>;
};

const CategoriesCtx = createContext<Ctx | null>(null);

export function CategoriesProvider({ children }: { children: React.ReactNode }) {
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadCustomCategories().then((list) => {
      setCustomCategories(list);
      setReady(true);
    });
  }, []);

  const categoriesForType = useCallback(
    (type: TransactionType) => mergeCategoriesForType(type, customCategories),
    [customCategories]
  );

  const resolveById = useCallback(
    (id: string) => resolveCategory(id, customCategories),
    [customCategories]
  );

  const addCustomCategory = useCallback(async (c: Omit<CustomCategory, 'id'>) => {
    const next: CustomCategory = {
      ...c,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
    const list = [...customCategories, next];
    setCustomCategories(list);
    await saveCustomCategories(list);
  }, [customCategories]);

  const removeCustomCategory = useCallback(async (id: string) => {
    const list = customCategories.filter((x) => x.id !== id);
    setCustomCategories(list);
    await saveCustomCategories(list);
  }, [customCategories]);

  const reloadCustomCategories = useCallback(async () => {
    const list = await loadCustomCategories();
    setCustomCategories(list);
  }, []);

  const clearAllCustomCategories = useCallback(async () => {
    await clearCustomCategoriesStorage();
    setCustomCategories([]);
  }, []);

  const value = useMemo(
    () => ({
      customCategories,
      ready,
      categoriesForType,
      resolveById,
      addCustomCategory,
      removeCustomCategory,
      reloadCustomCategories,
      clearAllCustomCategories,
    }),
    [
      customCategories,
      ready,
      categoriesForType,
      resolveById,
      addCustomCategory,
      removeCustomCategory,
      reloadCustomCategories,
      clearAllCustomCategories,
    ]
  );

  return <CategoriesCtx.Provider value={value}>{children}</CategoriesCtx.Provider>;
}

export function useCategories(): Ctx {
  const v = useContext(CategoriesCtx);
  if (!v) throw new Error('useCategories requires CategoriesProvider');
  return v;
}
