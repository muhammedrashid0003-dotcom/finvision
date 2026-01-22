import React from 'react';
import type { Transaction } from '../types';
import {
    ShoppingBagIcon,
    GlobeAltIcon,
    HomeIcon,
    CreditCardIcon,
    FilmIcon,
    AcademicCapIcon,
    HeartIcon,
    BriefcaseIcon,
    CurrencyDollarIcon,
    TagIcon,
} from '../components/icons';


/**
 * Converts transaction data to CSV format and triggers a download.
 * @param data - Array of transaction objects.
 */
export const exportToCSV = (data: Transaction[]) => {
    if (data.length === 0) {
        alert("No data to export.");
        return;
    }

    const headers = ['ID', 'Title', 'Amount', 'Category', 'Date', 'Type'];
    const rows = data.map(t => [t.id, t.title, t.amount, t.category, new Date(t.date).toLocaleDateString(), t.type]);
    
    let csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n" 
        + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "finvision_transactions.csv");
    document.body.appendChild(link);

    link.click();
    document.body.removeChild(link);
};


/**
 * Returns a specific icon component based on the category name.
 * @param category - The category name string.
 * @returns A React functional component for the icon.
 */
export const getCategoryIcon = (category: string): React.FC<{className?: string}> => {
    switch (category) {
        case 'Food':
            return CreditCardIcon;
        case 'Travel':
            return GlobeAltIcon;
        case 'Rent':
            return HomeIcon;
        case 'Shopping':
            return ShoppingBagIcon;
        case 'Utilities':
            return CreditCardIcon;
        case 'Entertainment':
            return FilmIcon;
        case 'Health':
            return HeartIcon;
        case 'Education':
            return AcademicCapIcon;
        case 'Salary':
            return BriefcaseIcon;
        case 'Investment':
            return CurrencyDollarIcon;
        default:
            return TagIcon;
    }
}