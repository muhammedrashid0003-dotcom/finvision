export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; // ISO string
  type: TransactionType;
}

export interface Budget {
    category: string;
    limit: number;
}

export type View = 'dashboard' | 'calendar' | 'insights' | 'budgets' | 'settings';