import React, { useState, useCallback, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { generateBudgetPlan } from '../services/geminiService';
import { CalculatorIcon, SparklesIcon } from './icons';
import type { Budget, Transaction, TransactionType } from '../types';
import { CURRENCIES } from '../constants';

const AIBudgetPlanner: React.FC = () => {
    const { transactions, setBudgets, currency } = useAppContext();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [suggestedPlan, setSuggestedPlan] = useState<Budget[] | null>(null);

    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';

    const historicalExpenses = useMemo(() => {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        return transactions.filter(t => 
            t.type === 'expense' && new Date(t.date) > ninetyDaysAgo
        );
    }, [transactions]);


    const handleGeneratePlan = useCallback(async () => {
        if (historicalExpenses.length < 5) {
            setError("You need at least 5 expense transactions in the last 90 days to generate a budget plan.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setSuggestedPlan(null);

        const result = await generateBudgetPlan(historicalExpenses);

        if (result) {
            setSuggestedPlan(result);
        } else {
            setError("Sorry, we couldn't generate a budget plan. Please try again later.");
        }

        setIsLoading(false);
    }, [historicalExpenses]);
    
    const handleApplyPlan = () => {
        if (suggestedPlan) {
            if (window.confirm("Are you sure you want to apply this budget plan? This will overwrite your current budgets.")) {
                setBudgets(suggestedPlan);
                setSuggestedPlan(null); // Hide the suggestion after applying
            }
        }
    };

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-semibold flex items-center gap-2 text-gray-800 dark:text-slate-200">
                        <CalculatorIcon className="w-6 h-6 text-purple-500" />
                        AI Budget Planner
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Let AI create a personalized budget based on your spending history.
                    </p>
                </div>
                {!suggestedPlan && (
                     <button 
                        onClick={handleGeneratePlan}
                        disabled={isLoading}
                        className="bg-purple-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors disabled:bg-purple-300 flex items-center gap-2"
                    >
                        <SparklesIcon className="w-5 h-5"/>
                        {isLoading ? "Generating..." : "Generate Plan"}
                    </button>
                )}
            </div>

            {isLoading && (
                 <div className="flex items-center justify-center h-24">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                </div>
            )}
            
            {error && <p className="text-red-500 mt-4 text-center">{error}</p>}

            {suggestedPlan && (
                <div className="mt-4 border-t pt-4 border-gray-200 dark:border-slate-800">
                    <h3 className="font-semibold text-lg mb-2 text-gray-800 dark:text-slate-200">Suggested Monthly Budget:</h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                        {suggestedPlan.map(budget => (
                            <li key={budget.category} className="bg-gray-100 dark:bg-slate-800 p-2 rounded-md flex justify-between">
                                <span className="font-medium text-gray-800 dark:text-slate-200">{budget.category}</span>
                                <span className="font-mono font-semibold text-gray-700 dark:text-slate-300">{currencySymbol}{budget.limit.toLocaleString()}</span>
                            </li>
                        ))}
                    </ul>
                     <div className="flex justify-end gap-3 mt-4">
                         <button onClick={() => setSuggestedPlan(null)} className="font-semibold text-gray-600 dark:text-gray-300 hover:underline">
                            Dismiss
                         </button>
                        <button onClick={handleApplyPlan} className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            Apply Plan
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
};

export default AIBudgetPlanner;