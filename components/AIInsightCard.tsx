
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getFinancialInsight } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { SparklesIcon } from './icons';

const AIInsightCard: React.FC = () => {
    const [insight, setInsight] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const { transactions } = useAppContext();

    const monthlySummary = useMemo(() => {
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
        
        const expenseBreakdown = monthlyTransactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {} as { [key: string]: number });
        
        const breakdownString = Object.entries(expenseBreakdown)
            .map(([cat, amount]) => `${cat}: ${amount.toFixed(2)}`)
            .join(', ');

        return { income, expenses, breakdownString };
    }, [transactions]);
    
    const fetchInsight = useCallback(async () => {
        setIsLoading(true);
        if (monthlySummary.expenses > 0) {
            const result = await getFinancialInsight(monthlySummary.income, monthlySummary.expenses, monthlySummary.breakdownString);
            setInsight(result);
        } else {
            setInsight("Not enough data for this month to generate insights. Add some expenses!");
        }
        setIsLoading(false);
    }, [monthlySummary]);

    useEffect(() => {
      fetchInsight();
    }, [fetchInsight]);


    return (
        <div className="bg-white dark:bg-slate-900 border border-blue-500/30 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3 mb-4">
                <SparklesIcon className="w-6 h-6 text-blue-400" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">AI Insights</h2>
            </div>
            {isLoading ? (
                <div className="flex items-center justify-center h-24">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                </div>
            ) : (
                <p className="text-gray-600 dark:text-slate-300">{insight}</p>
            )}
             <button onClick={fetchInsight} disabled={isLoading} className="mt-4 text-sm font-semibold text-blue-500 hover:text-blue-400 disabled:opacity-50 transition-colors">
                Regenerate
             </button>
        </div>
    );
};

export default AIInsightCard;