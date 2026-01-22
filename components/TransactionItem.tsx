import React, { useState, useEffect } from 'react';
import { Transaction, TransactionType } from '../types';
import { useAppContext } from '../context/AppContext';
import { CURRENCIES } from '../constants';
import { getCategoryIcon } from '../utils/helpers';
import { TrashIcon } from './icons';

interface TransactionItemProps {
    transaction: Transaction;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction }) => {
    const { deleteTransaction, currency } = useAppContext();
    const [isExiting, setIsExiting] = useState(false);
    const [isEntering, setIsEntering] = useState(true);

    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';
    const Icon = getCategoryIcon(transaction.category);

    useEffect(() => {
        // Trigger enter animation shortly after mount
        const timer = setTimeout(() => setIsEntering(false), 10);
        return () => clearTimeout(timer);
    }, []);

    const handleDelete = () => {
        setIsExiting(true);
        // Wait for animation to finish before calling the delete function from context
        setTimeout(() => {
            deleteTransaction(transaction.id);
        }, 500); // This duration must match the CSS transition duration
    };

    const amountColor = transaction.type === TransactionType.INCOME ? 'text-green-500' : 'text-red-500';
    const amountPrefix = transaction.type === TransactionType.INCOME ? '+' : '-';

    return (
        <li className={`transition-all duration-500 ease-in-out overflow-hidden ${isEntering ? 'opacity-0 -translate-y-2 max-h-0' : 'opacity-100 translate-y-0 max-h-24'} ${isExiting ? 'opacity-0 !max-h-0 !py-0 !my-0 !border-0' : ''}`}>
            <div className="flex items-center p-3">
                <div className="p-3 bg-gray-100 dark:bg-slate-800 rounded-full mr-4">
                    <Icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </div>
                <div className="flex-grow">
                    <p className="font-semibold text-gray-800 dark:text-white">{transaction.title}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(transaction.date).toLocaleDateString()}</p>
                </div>
                <div className="text-right mr-4">
                     <p className={`font-mono font-semibold ${amountColor}`}>{amountPrefix}{currencySymbol}{transaction.amount.toFixed(2)}</p>
                     <p className="text-xs text-gray-400 dark:text-gray-500">{transaction.category}</p>
                </div>
                <button
                    onClick={handleDelete}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                    aria-label="Delete transaction"
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
            </div>
        </li>
    );
};

export default TransactionItem;