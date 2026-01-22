import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { TransactionType } from '../types';
import { CATEGORIES } from '../constants';
import { suggestCategory } from '../services/geminiService';
import { SparklesIcon, MicrophoneIcon } from './icons';

// FIX: Extend the Window interface to include browser-specific SpeechRecognition APIs.
// By declaring it in the global scope, we can safely access these browser-specific APIs.
declare global {
    interface Window {
        SpeechRecognition: new () => any;
        webkitSpeechRecognition: new () => any;
    }
}


interface AddTransactionModalProps {
    onClose: () => void;
    defaultDate?: string;
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ onClose, defaultDate }) => {
    const { addTransaction } = useAppContext();
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0]);
    const [date, setDate] = useState(defaultDate || new Date().toISOString().split('T')[0]);
    const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
    const [isSuggesting, setIsSuggesting] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [originalTitlePlaceholder, setOriginalTitlePlaceholder] = useState('Title');


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const numericAmount = parseFloat(amount);
        if (!title || isNaN(numericAmount) || numericAmount <= 0) {
            alert("Please fill in all fields with valid values.");
            return;
        }

        addTransaction({
            title,
            amount: numericAmount,
            category,
            date: new Date(date).toISOString(),
            type,
        });

        onClose();
    };
    
    const handleSuggestCategory = async () => {
        if (!title) {
            alert("Please enter a title first to get a suggestion.");
            return;
        }
        setIsSuggesting(true);
        const suggestion = await suggestCategory(title, CATEGORIES);
        if (suggestion) {
            setCategory(suggestion);
        } else {
            alert("Sorry, couldn't suggest a category. Please select one manually.");
        }
        setIsSuggesting(false);
    };

    const handleVoiceInput = () => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Sorry, your browser doesn't support speech recognition.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        setIsListening(true);
        setOriginalTitlePlaceholder(document.querySelector('input[placeholder="Title"]')?.getAttribute('placeholder') || 'Title');


        recognition.onstart = () => {
             // Visual feedback that listening has started
        };

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            parseTranscript(transcript);
        };

        recognition.onerror = (event: any) => {
            console.error("Speech recognition error", event.error);
            alert(`Error during speech recognition: ${event.error}`);
            setIsListening(false);
        };
        
        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
    };
    
    const parseTranscript = (transcript: string) => {
        // Regex to find a number (integer or decimal) which might be preceded by a currency symbol or word
        const amountRegex = /(\d+(\.\d{1,2})?)/;
        const amountMatch = transcript.match(amountRegex);

        if (amountMatch) {
            const extractedAmount = amountMatch[1];
            setAmount(extractedAmount);

            // The rest of the string is the title, clean it up
            const extractedTitle = transcript.replace(amountMatch[0], '').replace(/dollars?|euros?|pounds?|and|cents?/gi, '').trim();
            setTitle(extractedTitle.charAt(0).toUpperCase() + extractedTitle.slice(1));
        } else {
            // If no amount found, assume the whole transcript is the title
            setTitle(transcript.charAt(0).toUpperCase() + transcript.slice(1));
        }
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex justify-center items-center z-50">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-2xl w-full max-w-md m-4 border border-gray-200 dark:border-slate-800">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Add Transaction</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Transaction Type */}
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setType(TransactionType.EXPENSE)} className={`flex-1 p-2 rounded-lg transition-colors ${type === TransactionType.EXPENSE ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-slate-800'}`}>Expense</button>
                        <button type="button" onClick={() => setType(TransactionType.INCOME)} className={`flex-1 p-2 rounded-lg transition-colors ${type === TransactionType.INCOME ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-slate-800'}`}>Income</button>
                    </div>
                    {/* Title */}
                    <div className="relative">
                        <input 
                           type="text" 
                           placeholder={isListening ? "Listening..." : "Title"}
                           value={title} 
                           onChange={e => setTitle(e.target.value)} 
                           className="w-full p-3 border rounded-lg bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700 pr-10" 
                           required 
                        />
                        <button 
                            type="button" 
                            onClick={handleVoiceInput} 
                            disabled={isListening} 
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-blue-500 disabled:text-red-500"
                            aria-label="Use voice input"
                        >
                            <MicrophoneIcon className={`w-5 h-5 ${isListening ? 'text-red-500 animate-pulse' : ''}`} />
                        </button>
                    </div>

                    {/* Amount */}
                    <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700" required />
                    {/* Category */}
                    <div className="flex gap-2 items-center">
                        <select value={category} onChange={e => setCategory(e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700">
                            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                        <button type="button" onClick={handleSuggestCategory} disabled={isSuggesting} className="p-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-purple-300">
                             {isSuggesting ? '...' : <SparklesIcon className="w-5 h-5" />}
                        </button>
                    </div>
                    {/* Date */}
                    <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50 dark:bg-slate-800 border-gray-300 dark:border-slate-700" required />
                    {/* Actions */}
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="p-2 px-4 rounded-lg bg-gray-300 dark:bg-slate-700 hover:bg-gray-400 dark:hover:bg-slate-600">Cancel</button>
                        <button type="submit" className="p-2 px-4 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Add</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddTransactionModal;