import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { CURRENCIES } from '../constants';
import SummaryCard from './SummaryCard';
import CategoryPieChart from './CategoryPieChart';
import AIInsightCard from './AIInsightCard';
import MonthlyTrendChart from './MonthlyTrendChart';
import TransactionList from './TransactionList';
import { CashIcon, ChartPieIcon, CreditCardIcon } from './icons';

const Dashboard: React.FC = () => {
    const { transactions, currency } = useAppContext();

    const summary = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const monthlyTransactions = transactions.filter(t => {
            const date = new Date(t.date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });

        const income = monthlyTransactions
            .filter(t => t.type === TransactionType.INCOME)
            .reduce((sum, t) => sum + t.amount, 0);

        const expenses = monthlyTransactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .reduce((sum, t) => sum + t.amount, 0);

        const savings = income - expenses;

        return { income, expenses, savings };
    }, [transactions]);

    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold text-gray-800 dark:text-white">
                    Fin<span className="font-light">Vision</span>
                </h1>
                <p className="text-gray-500 dark:text-slate-400">Your AI Financial Companion</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <SummaryCard 
                    title="Total Income" 
                    amount={summary.income} 
                    icon={<CashIcon className="w-8 h-8 text-green-500" />} 
                    currencySymbol={currencySymbol}
                />
                <SummaryCard 
                    title="Total Expenses" 
                    amount={summary.expenses} 
                    icon={<CreditCardIcon className="w-8 h-8 text-red-500" />}
                    currencySymbol={currencySymbol}
                />
                <SummaryCard 
                    title="Savings" 
                    amount={summary.savings} 
                    icon={<ChartPieIcon className="w-8 h-8 text-blue-500" />}
                    currencySymbol={currencySymbol}
                />
            </div>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-slate-200">Monthly Spending Trend</h2>
                <MonthlyTrendChart />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TransactionList />
                <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
                   <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-slate-200">Expense Categories</h2>
                   <CategoryPieChart />
                </div>
            </div>

            <AIInsightCard />

        </div>
    );
};

export default Dashboard;