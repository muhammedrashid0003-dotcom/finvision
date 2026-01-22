import React from 'react';
import IncomeExpenseChart from './IncomeExpenseChart';
import AIPredictionCard from './AIPredictionCard';
import FinancialHealthScore from './FinancialHealthScore';

const Insights: React.FC = () => {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Financial Insights</h1>
                <p className="text-gray-500 dark:text-gray-400">Analyze your spending patterns and trends.</p>
            </header>
            
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-slate-200">Income vs. Expense (Last 6 Months)</h2>
                <IncomeExpenseChart />
            </div>

            <FinancialHealthScore />

            <AIPredictionCard />

        </div>
    );
};

export default Insights;