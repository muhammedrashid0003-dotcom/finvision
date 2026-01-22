import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getFinancialHealthScore } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { HeartPulseIcon } from './icons';

const ScoreGauge: React.FC<{ score: number }> = ({ score }) => {
    const radius = 60;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    const scoreColor = score > 75 ? 'text-green-500' : score > 50 ? 'text-yellow-500' : 'text-red-500';

    return (
        <div className="relative flex items-center justify-center w-40 h-40">
            <svg className="w-full h-full transform -rotate-90">
                <circle
                    className="text-gray-200 dark:text-slate-800"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="80"
                    cy="80"
                />
                <circle
                    className={`${scoreColor} transition-all duration-1000 ease-in-out`}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="80"
                    cy="80"
                />
            </svg>
            <span className={`absolute text-4xl font-bold ${scoreColor}`}>{score}</span>
        </div>
    );
};


const FinancialHealthScore: React.FC = () => {
    const [scoreData, setScoreData] = useState<{ score: number; tip: string } | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const { transactions, budgets } = useAppContext();

    const financialSummary = useMemo(() => {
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
        
        // Budget Performance
        const expensesByCategory = monthlyTransactions
            .filter(t => t.type === TransactionType.EXPENSE)
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {} as { [key: string]: number });
        
        let onTrackBudgets = 0;
        budgets.forEach(budget => {
            const spent = expensesByCategory[budget.category] || 0;
            if (spent <= budget.limit) {
                onTrackBudgets++;
            }
        });
        const budgetPerformance = budgets.length > 0
            ? `${onTrackBudgets} out of ${budgets.length} budgets are on track.`
            : "No budgets set.";

        return { income, expenses, savings, budgetPerformance };
    }, [transactions, budgets]);

    const fetchScore = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        if (financialSummary.income === 0 && financialSummary.expenses === 0) {
            setScoreData({ score: 0, tip: "Add some transactions this month to calculate your score." });
            setIsLoading(false);
            return;
        }

        const result = await getFinancialHealthScore(
            financialSummary.income,
            financialSummary.expenses,
            financialSummary.savings,
            financialSummary.budgetPerformance
        );

        if (result) {
            setScoreData(result);
        } else {
            setError("Could not calculate your score at this moment.");
        }
        setIsLoading(false);
    }, [financialSummary]);

    useEffect(() => {
        fetchScore();
    }, [fetchScore]);

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
            <div className="flex items-center space-x-3 mb-4">
                <HeartPulseIcon className="w-6 h-6 text-red-500" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-slate-200">Financial Health Score</h2>
            </div>
            
            {isLoading ? (
                 <div className="flex items-center justify-center h-48">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : error ? (
                <div className="text-center text-red-500 py-10">{error}</div>
            ) : scoreData && (
                <div className="flex flex-col md:flex-row items-center justify-center md:justify-start gap-6 text-center md:text-left">
                    <ScoreGauge score={scoreData.score} />
                    <div className="flex-1">
                        <p className="text-gray-600 dark:text-gray-300">{scoreData.tip}</p>
                        <button onClick={fetchScore} disabled={isLoading} className="mt-4 text-sm font-semibold text-blue-500 hover:text-blue-600 disabled:opacity-50 transition-colors">
                            Recalculate
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinancialHealthScore;