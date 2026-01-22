
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { CURRENCIES } from '../constants';

const IncomeExpenseChart: React.FC = () => {
    const { transactions, currency } = useAppContext();
    const currencySymbol = CURRENCIES[currency as keyof typeof CURRENCIES] || '$';

    const data = useMemo(() => {
        const months = Array.from({ length: 6 }, (_, i) => {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            return { month: d.toLocaleString('default', { month: 'short' }), year: d.getFullYear(), income: 0, expense: 0 };
        }).reverse();

        transactions.forEach(t => {
            const date = new Date(t.date);
            const month = date.toLocaleString('default', { month: 'short' });
            const year = date.getFullYear();

            const monthData = months.find(m => m.month === month && m.year === year);
            if (monthData) {
                if (t.type === TransactionType.INCOME) {
                    monthData.income += t.amount;
                } else {
                    monthData.expense += t.amount;
                }
            }
        });

        return months;
    }, [transactions]);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart
                data={data}
                margin={{
                    top: 5, right: 20, left: -10, bottom: 5,
                }}
            >
                <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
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
                <Legend wrapperStyle={{fontSize: "14px", color: '#94a3b8'}} />
                <Bar dataKey="income" fill="#10b981" />
                <Bar dataKey="expense" fill="#ef4444" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default IncomeExpenseChart;