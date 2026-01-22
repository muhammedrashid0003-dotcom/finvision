import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { CURRENCIES } from '../constants';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

interface CalendarProps {
    onDayClick: (date: string) => void;
}

const Calendar: React.FC<CalendarProps> = ({ onDayClick }) => {
    const { transactions, currency } = useAppContext();
    const [currentDate, setCurrentDate] = useState(new Date());

    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';

    const expensesByDay = useMemo(() => {
        const map = new Map<string, number>();
        transactions.forEach(t => {
            if (t.type === TransactionType.EXPENSE) {
                const date = new Date(t.date);
                // Adjust for timezone offset to prevent date shifting
                date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
                const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
                map.set(dateKey, (map.get(dateKey) || 0) + t.amount);
            }
        });
        return map;
    }, [transactions]);
    
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const daysInMonth = endOfMonth.getDate();
    const startDayOfWeek = startOfMonth.getDay(); // 0 for Sunday

    const calendarDays = [];
    // Pad start with previous month's days
    for (let i = 0; i < startDayOfWeek; i++) {
        calendarDays.push(<div key={`pad-start-${i}`} className="p-2 border border-transparent rounded-lg"></div>);
    }
    
    // Current month's days
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        const dateKey = date.toISOString().split('T')[0];
        const dailyExpense = expensesByDay.get(dateKey);
        
        const isToday = new Date().toISOString().split('T')[0] === dateKey;

        calendarDays.push(
            <button 
                key={day} 
                onClick={() => onDayClick(dateKey)}
                className={`p-2 border border-gray-200 dark:border-slate-800 rounded-lg text-left h-24 flex flex-col justify-between hover:bg-gray-100 dark:hover:bg-slate-800/60 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${isToday ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-white dark:bg-slate-900'}`}
            >
                <span className={`font-semibold ${isToday ? 'text-blue-600 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}`}>{day}</span>
                {dailyExpense !== undefined && (
                    <span className="text-xs font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/50 p-1 rounded-md self-start truncate">
                        -{currencySymbol}{dailyExpense.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </span>
                )}
            </button>
        );
    }

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + offset, 1));
    };

    const monthName = currentDate.toLocaleString('default', { month: 'long' });
    const year = currentDate.getFullYear();

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Expense Calendar</h1>
                <p className="text-gray-500 dark:text-gray-400">Tap a day to add an expense.</p>
            </header>

            <div className="bg-white dark:bg-slate-900 p-4 sm:p-6 rounded-2xl shadow-md border border-gray-200 dark:border-slate-800">
                <div className="flex justify-between items-center mb-4">
                    <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors duration-200"><ChevronLeftIcon className="w-6 h-6" /></button>
                    <h2 className="text-xl font-semibold text-center text-gray-800 dark:text-slate-200">{monthName} {year}</h2>
                    <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors duration-200"><ChevronRightIcon className="w-6 h-6" /></button>
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center font-medium text-gray-500 dark:text-gray-400 mb-2 text-sm">
                    {weekDays.map(day => <div key={day}>{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1 sm:gap-2">
                    {calendarDays}
                </div>
            </div>
        </div>
    );
};

export default Calendar;