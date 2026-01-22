
import { useLocalStorage } from './useLocalStorage';
import type { Transaction, Budget } from '../types';
// FIX: Import TransactionType enum to correctly type transactions.
import { TransactionType } from '../types';
// FIX: Import Dispatch and SetStateAction to resolve React namespace errors.
import type { Dispatch, SetStateAction } from 'react';

const initialTransactions: Transaction[] = [
    // FIX: Use TransactionType enum for type safety.
    { id: '1', title: 'Salary', amount: 5000, category: 'Salary', date: new Date(new Date().setDate(1)).toISOString(), type: TransactionType.INCOME },
    // FIX: Use TransactionType enum for type safety.
    { id: '2', title: 'Rent', amount: 1500, category: 'Rent', date: new Date(new Date().setDate(2)).toISOString(), type: TransactionType.EXPENSE },
    // FIX: Use TransactionType enum for type safety.
    { id: '3', title: 'Groceries', amount: 300, category: 'Food', date: new Date(new Date().setDate(5)).toISOString(), type: TransactionType.EXPENSE },
    // FIX: Use TransactionType enum for type safety.
    { id: '4', title: 'Dinner Out', amount: 80, category: 'Food', date: new Date(new Date().setDate(12)).toISOString(), type: TransactionType.EXPENSE },
    // FIX: Use TransactionType enum for type safety.
    { id: '5', title: 'New Gadget', amount: 800, category: 'Shopping', date: new Date(new Date().setDate(15)).toISOString(), type: TransactionType.EXPENSE },
    // FIX: Use TransactionType enum for type safety.
    { id: '6', title: 'Freelance Project', amount: 750, category: 'Investment', date: new Date(new Date().setDate(18)).toISOString(), type: TransactionType.INCOME },
];

const initialBudgets: Budget[] = [
    { category: 'Food', limit: 500 },
    { category: 'Shopping', limit: 1000 },
    { category: 'Travel', limit: 400 },
];

export interface UseFinancesReturn {
    transactions: Transaction[];
    addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
    deleteTransaction: (id: string) => void;
    resetTransactions: () => void;
    budgets: Budget[];
    // FIX: Use Dispatch and SetStateAction directly instead of through the React namespace.
    setBudgets: Dispatch<SetStateAction<Budget[]>>;
}

/**
 * Manages all financial data for the application.
 * Encapsulates logic for handling transactions and budgets.
 */
export const useFinances = (): UseFinancesReturn => {
    const [transactions, setTransactions] = useLocalStorage<Transaction[]>('transactions', initialTransactions);
    const [budgets, setBudgets] = useLocalStorage<Budget[]>('budgets', initialBudgets);

    /**
     * Adds a new transaction to the list.
     * @param transaction - The transaction object to add, without an ID.
     */
    const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
        const newTransaction: Transaction = {
            ...transaction,
            id: new Date().getTime().toString(),
        };
        setTransactions(prev => [...prev, newTransaction]);
    };

    /**
     * Deletes a transaction by its ID.
     * @param id - The ID of the transaction to delete.
     */
    const deleteTransaction = (id: string) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    };

    /**
     * Resets all transactions to the initial example data.
     */
    const resetTransactions = () => {
        setTransactions(initialTransactions);
        setBudgets(initialBudgets);
    };

    return { transactions, addTransaction, deleteTransaction, resetTransactions, budgets, setBudgets };
};