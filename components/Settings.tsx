
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { CURRENCIES } from '../constants';
import { MoonIcon, SunIcon } from './icons';
// FIX: Removed non-existent 'exportToPDF' from import.
import { exportToCSV } from '../utils/helpers';

const Settings: React.FC = () => {
    const { theme, toggleTheme, currency, setCurrency, resetTransactions, transactions } = useAppContext();

    const handleReset = () => {
        if (window.confirm("Are you sure you want to reset all your data? This cannot be undone.")) {
            resetTransactions();
        }
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Settings</h1>
                <p className="text-gray-500 dark:text-gray-400">Customize your app experience.</p>
            </header>

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800 space-y-4">
                {/* Theme Toggle */}
                <div className="flex items-center justify-between">
                    <label className="font-medium text-gray-800 dark:text-slate-200">Theme</label>
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-gray-200 dark:bg-slate-800"
                    >
                        {theme === 'dark' ? <SunIcon className="w-6 h-6 text-yellow-400" /> : <MoonIcon className="w-6 h-6 text-slate-800" />}
                    </button>
                </div>

                {/* Currency Selector */}
                <div className="flex items-center justify-between">
                    <label htmlFor="currency-select" className="font-medium text-gray-800 dark:text-slate-200">Currency</label>
                    <select
                        id="currency-select"
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="p-2 border rounded bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700"
                    >
                        {Object.entries(CURRENCIES).map(([code, symbol]) => (
                            <option key={code} value={code}>{code} ({symbol})</option>
                        ))}
                    </select>
                </div>

                {/* Export Data */}
                <div className="flex items-center justify-between">
                    <label className="font-medium text-gray-800 dark:text-slate-200">Export Data</label>
                    <div className="flex gap-2">
                        <button onClick={() => exportToCSV(transactions)} className="bg-blue-600 text-white p-2 px-4 rounded-lg hover:bg-blue-700 text-sm transition-colors">
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* Reset Data */}
                <div className="flex items-center justify-between">
                    <label className="font-medium text-red-500">Reset Data</label>
                    <button
                        onClick={handleReset}
                        className="bg-red-600 text-white p-2 px-4 rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Reset All Data
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Settings;