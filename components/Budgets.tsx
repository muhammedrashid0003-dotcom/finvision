import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { CATEGORIES, CURRENCIES } from '../constants';
import { TransactionType } from '../types';
import BudgetCard from './BudgetCard';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';
import AIBudgetPlanner from './AIBudgetPlanner';

const Budgets: React.FC = () => {
    const { budgets, setBudgets, transactions, currency } = useAppContext();
    const [newBudget, setNewBudget] = useState({ category: CATEGORIES[0], limit: '' });
    const [currentIndex, setCurrentIndex] = useState(0);

    const monthlyExpenses = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const expensesByCategory: { [key: string]: number } = {};
        
        transactions
            .filter(t => {
                const date = new Date(t.date);
                return t.type === TransactionType.EXPENSE && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
            })
            .forEach(t => {
                expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
            });
        
        return expensesByCategory;
    }, [transactions]);
    
    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';

    const handleAddBudget = (e: React.FormEvent) => {
        e.preventDefault();
        const limit = parseFloat(newBudget.limit);
        if (!newBudget.category || isNaN(limit) || limit <= 0) {
            alert("Please enter a valid category and limit.");
            return;
        }

        const existingBudgetIndex = budgets.findIndex(b => b.category === newBudget.category);
        if (existingBudgetIndex !== -1) {
            const updatedBudgets = [...budgets];
            updatedBudgets[existingBudgetIndex] = { ...updatedBudgets[existingBudgetIndex], limit };
            setBudgets(updatedBudgets);
        } else {
            setBudgets([...budgets, { category: newBudget.category, limit }]);
        }

        setNewBudget({ category: CATEGORIES[0], limit: '' });
    };
    
    const goToPrevious = () => {
        const isFirstSlide = currentIndex === 0;
        const newIndex = isFirstSlide ? budgets.length - 1 : currentIndex - 1;
        setCurrentIndex(newIndex);
    };

    const goToNext = () => {
        const isLastSlide = currentIndex === budgets.length - 1;
        const newIndex = isLastSlide ? 0 : currentIndex + 1;
        setCurrentIndex(newIndex);
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Budget Goals</h1>
                <p className="text-gray-500 dark:text-gray-400">Set and track your spending limits.</p>
            </header>

            <AIBudgetPlanner />

            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-slate-200">Add/Update Budget Manually</h2>
                <form onSubmit={handleAddBudget} className="flex flex-col md:flex-row gap-4">
                    <select
                        value={newBudget.category}
                        onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                        className="p-2 border rounded bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700 flex-grow"
                    >
                        {CATEGORIES.filter(c => c !== 'Salary' && c !== 'Investment').map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                    <input
                        type="number"
                        placeholder="Limit"
                        value={newBudget.limit}
                        onChange={(e) => setNewBudget({ ...newBudget, limit: e.target.value })}
                        className="p-2 border rounded bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700 flex-grow"
                    />
                    <button type="submit" className="bg-blue-600 text-white p-2 px-4 rounded hover:bg-blue-700 transition-colors">
                        Set Budget
                    </button>
                </form>
            </div>

            <div>
                <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">Your Budgets</h2>
                {budgets.length > 0 ? (
                    <div className="relative">
                       <div className="overflow-hidden rounded-2xl">
                           <div 
                                className="flex transition-transform ease-in-out duration-500"
                                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                           >
                               {budgets.map((budget, index) => (
                                   <div key={index} className="w-full flex-shrink-0">
                                       <BudgetCard
                                           budget={budget}
                                           spent={monthlyExpenses[budget.category] || 0}
                                           currencySymbol={currencySymbol}
                                       />
                                   </div>
                               ))}
                           </div>
                       </div>
                       
                       {/* Carousel Navigation */}
                       {budgets.length > 1 && (
                            <>
                                <button onClick={goToPrevious} className="absolute top-1/2 left-2 -translate-y-1/2 bg-black/20 text-white rounded-full p-1 hover:bg-black/40 transition-colors z-10">
                                    <ChevronLeftIcon className="w-6 h-6" />
                                </button>
                                <button onClick={goToNext} className="absolute top-1/2 right-2 -translate-y-1/2 bg-black/20 text-white rounded-full p-1 hover:bg-black/40 transition-colors z-10">
                                    <ChevronRightIcon className="w-6 h-6" />
                                </button>
                            </>
                       )}
                       
                       {/* Indicator Dots */}
                       <div className="flex justify-center mt-4 space-x-2">
                           {budgets.map((_, index) => (
                               <button 
                                   key={index} 
                                   onClick={() => setCurrentIndex(index)}
                                   className={`w-2 h-2 rounded-full transition-colors ${currentIndex === index ? 'bg-blue-500' : 'bg-gray-300 dark:bg-slate-600'}`}
                                   aria-label={`Go to budget ${index + 1}`}
                               />
                           ))}
                       </div>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 p-6 rounded-2xl shadow-md text-center">
                        <p className="text-gray-500 dark:text-gray-400">No budgets set yet. Add one above or let AI create one for you!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Budgets;