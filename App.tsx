import React, { useState, useMemo } from 'react';
import Dashboard from './components/Dashboard';
import Insights from './components/Insights';
import Budgets from './components/Budgets';
import Settings from './components/Settings';
import Calendar from './components/Calendar';
import BottomNav from './components/BottomNav';
import { AddIcon } from './components/icons';
import AddTransactionModal from './components/AddTransactionModal';
import { AppContextProvider } from './context/AppContext';
import { useFinances } from './hooks/useFinances';
import type { View } from './types';


export default function App() {
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDateForModal, setSelectedDateForModal] = useState<string | undefined>(undefined);
  
  const financeData = useFinances();

  const handleOpenModal = (date?: string) => {
    setSelectedDateForModal(date);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedDateForModal(undefined);
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />;
      case 'calendar':
        return <Calendar onDayClick={handleOpenModal} />;
      case 'insights':
        return <Insights />;
      case 'budgets':
        return <Budgets />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <AppContextProvider initialFinanceData={financeData}>
      <div className="min-h-screen font-sans text-gray-800 dark:text-slate-200 bg-gray-50 dark:bg-slate-950 transition-colors duration-300">
        <div className="pb-20"> 
          <main className="p-4 md:p-6">
            {renderView()}
          </main>
        </div>
        
        <div 
          className="fixed bottom-20 md:bottom-10 right-4 md:right-10 z-50"
        >
          <button
            onClick={() => handleOpenModal()}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg transform hover:scale-110 transition-transform duration-200"
            aria-label="Add Transaction"
          >
            <AddIcon className="w-8 h-8" />
          </button>
        </div>

        <BottomNav activeView={activeView} setActiveView={setActiveView} />

        {isModalOpen && <AddTransactionModal onClose={handleCloseModal} defaultDate={selectedDateForModal} />}
      </div>
    </AppContextProvider>
  );
}