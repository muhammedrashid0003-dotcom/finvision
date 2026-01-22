
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1'];

const renderLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex flex-wrap justify-center text-xs text-slate-400 mt-4 -mx-2">
        {payload.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center mx-2 mb-1">
            <span className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: entry.color }}></span>
            {entry.value}
          </li>
        ))}
      </ul>
    );
  };

const CategoryPieChart: React.FC = () => {
    const { transactions, currency } = useAppContext();

    const data = useMemo(() => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const expenseData = transactions
            .filter(t => {
                const date = new Date(t.date);
                return t.type === TransactionType.EXPENSE && date.getMonth() === currentMonth && date.getFullYear() === currentYear;
            })
            .reduce((acc, t) => {
                const existing = acc.find(item => item.name === t.category);
                if (existing) {
                    existing.value += t.amount;
                } else {
                    acc.push({ name: t.category, value: t.amount });
                }
                return acc;
            }, [] as { name: string, value: number }[]);
        return expenseData;
    }, [transactions]);
    
    if (data.length === 0) {
        return <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">No expense data for this month.</div>;
    }

    return (
        <ResponsiveContainer width="100%" height={250}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                >
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip 
                    formatter={(value: number) => `${currency}${value.toFixed(2)}`} 
                    contentStyle={{ 
                        backgroundColor: 'rgba(30, 41, 59, 0.9)', 
                        borderColor: '#334155',
                        borderRadius: '0.75rem'
                    }}
                />
                <Legend content={renderLegend} />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default CategoryPieChart;