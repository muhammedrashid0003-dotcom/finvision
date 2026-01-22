import React, { useState, useEffect, useCallback } from 'react';
import { getSpendingPrediction } from '../services/geminiService';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { LightBulbIcon } from './icons';

const AIPredictionCard: React.FC = () => {
    const [prediction, setPrediction] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const { transactions, currency } = useAppContext();

    const fetchPrediction = useCallback(async () => {
        setIsLoading(true);
        const expenseTransactions = transactions.filter(t => t.type === TransactionType.EXPENSE);

        if (expenseTransactions.length > 3) { // Need some data to predict
            const result = await getSpendingPrediction(expenseTransactions, currency);
            setPrediction(result);
        } else {
            setPrediction("Not enough transaction data to make a spending prediction for this month.");
        }
        setIsLoading(false);
    }, [transactions, currency]);

    useEffect(() => {
        fetchPrediction();
    }, [fetchPrediction]);

    return (
        <div className="bg-white dark:bg-slate-900 border border-yellow-500/30 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center space-x-3 mb-4">
                <LightBulbIcon className="w-6 h-6 text-yellow-400" />
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white">AI Spending Prediction</h2>
            </div>
            {isLoading ? (
                <div className="flex items-center justify-center h-16">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400"></div>
                </div>
            ) : (
                <p className="text-gray-600 dark:text-slate-300">{prediction}</p>
            )}
             <button onClick={fetchPrediction} disabled={isLoading} className="mt-4 text-sm font-semibold text-yellow-500 hover:text-yellow-400 disabled:opacity-50 transition-colors">
                Refresh Prediction
             </button>
        </div>
    );
};

export default AIPredictionCard;