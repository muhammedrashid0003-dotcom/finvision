import React from 'react';
import { Budget } from '../types';
import { getCategoryIcon } from '../utils/helpers';

interface BudgetCardProps {
    budget: Budget;
    spent: number;
    currencySymbol: string;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ budget, spent, currencySymbol }) => {
    const { category, limit } = budget;
    const progress = limit > 0 ? (spent / limit) * 100 : 0;
    
    const Icon = getCategoryIcon(category);

    let progressBarColor = 'bg-green-500';
    let textColor = 'text-green-600 dark:text-green-400';
    let message = 'You are on track.';

    if (progress > 100) {
        progressBarColor = 'bg-red-500';
        textColor = 'text-red-600 dark:text-red-400';
        message = `You are ${currencySymbol}${(spent - limit).toFixed(2)} over budget!`;
    } else if (progress > 80) {
        progressBarColor = 'bg-yellow-500';
        textColor = 'text-yellow-600 dark:text-yellow-400';
        message = 'You are nearing your limit.';
    }

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
            <div className="flex items-center mb-4">
                <div className="p-3 bg-gray-200 dark:bg-slate-800 rounded-full mr-4">
                    <Icon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                </div>
                <div>
                    <h3 className="font-bold text-xl text-gray-800 dark:text-white">{category}</h3>
                    <p className={`text-sm font-medium ${textColor}`}>{message}</p>
                </div>
            </div>

            <div>
                <div className="flex justify-between items-center mb-1 font-mono">
                    <span className="text-gray-700 dark:text-gray-300 font-semibold">{currencySymbol}{spent.toFixed(2)}</span>
                    <span className="text-gray-500 dark:text-gray-400">/ {currencySymbol}{limit.toFixed(2)}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                    <div
                        className={`h-3 rounded-full ${progressBarColor} transition-all duration-1000 ease-out`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                    ></div>
                </div>
            </div>
            
            <div className="text-right mt-2 text-sm font-semibold font-mono text-gray-600 dark:text-gray-400">
                {limit - spent >= 0 
                    ? `${currencySymbol}${(limit - spent).toFixed(2)} left`
                    : `${currencySymbol}${(spent - limit).toFixed(2)} over`
                }
            </div>
        </div>
    );
};

export default BudgetCard;