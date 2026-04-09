import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getCurrencyMeta } from '../constants/currencies';
import { loadCurrencyCode, saveCurrencyCode } from '../utils/storage';
import { formatCurrency } from '../utils/format';

type CurrencyContextValue = {
  currency: string;
  symbol: string;
  setCurrency: (code: string) => Promise<void>;
  ready: boolean;
  formatMoney: (n: number, compact?: boolean) => string;
};

const Ctx = createContext<CurrencyContextValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState('USD');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    loadCurrencyCode().then((c) => {
      setCurrencyState(c);
      setReady(true);
    });
  }, []);

  const setCurrency = useCallback(async (code: string) => {
    setCurrencyState(code);
    await saveCurrencyCode(code);
  }, []);

  const symbol = useMemo(() => getCurrencyMeta(currency).symbol, [currency]);

  const formatMoney = useCallback(
    (n: number, compact?: boolean) => formatCurrency(n, currency, compact),
    [currency]
  );

  const value = useMemo(
    () => ({ currency, symbol, setCurrency, ready, formatMoney }),
    [currency, symbol, setCurrency, ready, formatMoney]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCurrency() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCurrency must be used within CurrencyProvider');
  return v;
}
