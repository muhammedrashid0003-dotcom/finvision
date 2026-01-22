
import React from 'react';

interface SummaryCardProps {
    title: string;
    amount: number;
    icon: React.ReactNode;
    currencySymbol: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ title, amount, icon, currencySymbol }) => {
    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md flex items-center space-x-4 border border-gray-200 dark:border-slate-800">
            <div className="bg-gray-100 dark:bg-slate-800 p-3 rounded-full">
                {icon}
            </div>
            <div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{title}</p>
                <p className="text-2xl font-bold text-gray-800 dark:text-slate-200">
                    {currencySymbol}{amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
            </div>
        </div>
    );
};

export default SummaryCard;