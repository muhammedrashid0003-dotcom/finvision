
import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Transaction, Budget } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { UseFinancesReturn } from '../hooks/useFinances';

type Theme = 'light' | 'dark';

interface AppContextType extends UseFinancesReturn {
  theme: Theme;
  toggleTheme: () => void;
  currency: string;
  setCurrency: (currency: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppContextProviderProps {
  children: React.ReactNode;
  initialFinanceData: UseFinancesReturn;
}

export const AppContextProvider: React.FC<AppContextProviderProps> = ({ children, initialFinanceData }) => {
  const [theme, setTheme] = useLocalStorage<Theme>('theme', 'dark');
  const [currency, setCurrency] = useLocalStorage<string>('currency', 'USD');

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const contextValue: AppContextType = {
    ...initialFinanceData,
    theme,
    toggleTheme,
    currency,
    setCurrency,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppContextProvider');
  }
  return context;
};
