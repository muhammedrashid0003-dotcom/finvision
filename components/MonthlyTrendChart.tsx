
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { CURRENCIES } from '../constants';

const MonthlyTrendChart: React.FC = () => {
    const { transactions, currency } = useAppContext();
    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';


    const data = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

        const dailyExpenses = Array.from({ length: daysInMonth }, (_, i) => ({
            day: i + 1,
            expense: 0,
        }));

        transactions.forEach(t => {
            const date = new Date(t.date);
            if (t.type === TransactionType.EXPENSE && date.getMonth() === currentMonth && date.getFullYear() === currentYear) {
                const dayOfMonth = date.getDate();
                dailyExpenses[dayOfMonth - 1].expense += t.amount;
            }
        });
        
        return dailyExpenses;

    }, [transactions]);

    return (
        <ResponsiveContainer width="100%" height={250}>
            <LineChart
                data={data}
                margin={{
                    top: 5, right: 20, left: -10, bottom: 5,
                }}
            >
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} tickFormatter={(value) => `${currencySymbol}${value}`} />
                <Tooltip 
                    formatter={(value: number) => `${currencySymbol}${value.toFixed(2)}`}
                    contentStyle={{ 
                        backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                        borderColor: '#334155',
                        borderRadius: '0.75rem'
                    }}
                    labelStyle={{ color: '#cbd5e1' }}
                />
                <Line type="monotone" dataKey="expense" stroke="#3b82f6" strokeWidth={2} activeDot={{ r: 8 }} dot={{r: 2}} />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default MonthlyTrendChart;