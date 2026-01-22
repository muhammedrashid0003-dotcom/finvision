import React, { useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import TransactionItem from './TransactionItem';

const TransactionList: React.FC = () => {
    const { transactions } = useAppContext();

    const sortedTransactions = useMemo(() => {
        return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions]);

    return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md h-full flex flex-col border border-gray-200 dark:border-slate-800">
            <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-slate-200">Recent Transactions</h2>
            {sortedTransactions.length > 0 ? (
                <ul className="divide-y divide-gray-200 dark:divide-slate-800 -mx-3 overflow-y-auto flex-grow min-h-0">
                    {sortedTransactions.slice(0, 10).map((transaction) => (
                        <TransactionItem key={transaction.id} transaction={transaction} />
                    ))}
                </ul>
            ) : (
                <div className="flex items-center justify-center flex-grow text-gray-500 dark:text-gray-400">
                    No transactions yet.
                </div>
            )}
        </div>
    );
};

export default TransactionList;