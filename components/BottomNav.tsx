import React from 'react';
import { HomeIcon, ChartBarIcon, ShieldCheckIcon, CogIcon, CalendarIcon } from './icons';
import type { View } from '../types';

interface BottomNavProps {
    activeView: View;
    setActiveView: (view: View) => void;
}

const NavItem: React.FC<{
    icon: React.ReactNode;
    label: string;
    isActive: boolean;
    onClick: () => void;
}> = ({ icon, label, isActive, onClick }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center space-y-1 w-full transition-colors duration-200 relative pt-1 ${isActive ? 'text-blue-500' : 'text-slate-500 dark:text-slate-400 hover:text-blue-500'}`}>
        {isActive && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-5 h-1 bg-blue-500 rounded-full"></div>}
        {icon}
        <span className="text-xs font-medium">{label}</span>
    </button>
);

const BottomNav: React.FC<BottomNavProps> = ({ activeView, setActiveView }) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-t border-gray-200 dark:border-slate-800 flex justify-around items-center shadow-t-md z-40">
            <NavItem 
                icon={<HomeIcon className="w-6 h-6" />} 
                label="Dashboard"
                isActive={activeView === 'dashboard'}
                onClick={() => setActiveView('dashboard')}
            />
            <NavItem 
                icon={<CalendarIcon className="w-6 h-6" />}
                label="Calendar"
                isActive={activeView === 'calendar'}
                onClick={() => setActiveView('calendar')}
            />
            <NavItem 
                icon={<ChartBarIcon className="w-6 h-6" />}
                label="Insights"
                isActive={activeView === 'insights'}
                onClick={() => setActiveView('insights')}
            />
            <NavItem 
                icon={<ShieldCheckIcon className="w-6 h-6" />}
                label="Budgets"
                isActive={activeView === 'budgets'}
                onClick={() => setActiveView('budgets')}
            />
            <NavItem 
                icon={<CogIcon className="w-6 h-6" />}
                label="Settings"
                isActive={activeView === 'settings'}
                onClick={() => setActiveView('settings')}
            />
        </nav>
    );
};

export default BottomNav;