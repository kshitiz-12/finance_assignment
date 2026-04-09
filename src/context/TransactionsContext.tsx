import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Transaction } from '../types';
import { clearTransactionsStorage, loadTransactions, saveTransactions } from '../utils/storage';

type Ctx = {
  list: Transaction[];
  loading: boolean;
  /** Clears all stored transactions  */
  clearAllTransactions: () => Promise<void>;
  add: (t: Transaction) => Promise<void>;
  update: (id: string, patch: Partial<Transaction>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  totals: { income: number; expense: number; balance: number };
};

const TransactionsContext = createContext<Ctx | null>(null);

export function TransactionsProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const sortTx = (t: Transaction[]) =>
    t.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  useEffect(() => {
    loadTransactions().then((t) => {
      setList(sortTx(t));
      setLoading(false);
    });
  }, []);

  const persist = useCallback(async (next: Transaction[]) => {
    setList(next);
    await saveTransactions(next);
  }, []);

  const add = useCallback(
    async (t: Transaction) => {
      await persist([t, ...list]);
    },
    [list, persist]
  );

  const update = useCallback(
    async (id: string, patch: Partial<Transaction>) => {
      const next = list.map((x) => (x.id === id ? { ...x, ...patch } : x));
      await persist(next);
    },
    [list, persist]
  );

  const remove = useCallback(
    async (id: string) => {
      await persist(list.filter((x) => x.id !== id));
    },
    [list, persist]
  );

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of list) {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    }
    return { income, expense, balance: income - expense };
  }, [list]);

  const clearAllTransactions = useCallback(async () => {
    await clearTransactionsStorage();
    setList([]);
  }, []);

  const value = useMemo(
    () => ({ list, loading, clearAllTransactions, add, update, remove, totals }),
    [list, loading, clearAllTransactions, add, update, remove, totals]
  );

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions(): Ctx {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error('useTransactions requires TransactionsProvider');
  return ctx;
}
