import { useState, useEffect } from 'react';
import type { Dispatch, SetStateAction } from 'react';

// Perform a single, robust check for localStorage availability on module load.
let storage: Storage | null = null;
try {
    // Check if window and localStorage are defined.
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        storage = window.localStorage;
        // Perform a test write/read to ensure it's actually usable.
        const x = '__storage_test__';
        storage.setItem(x, x);
        storage.removeItem(x);
    }
} catch (e) {
    // If any part of the access fails, disable persistence.
    console.warn("localStorage is not available. State will not be persisted.");
    storage = null;
}

function getStorageValue<T>(key: string, defaultValue: T): T {
    // If storage is disabled, always return the default value.
    if (!storage) {
        return defaultValue;
    }
    
    // Proceed with reading from storage only if it's available.
    try {
        const saved = storage.getItem(key);
        if (saved !== null) {
            return JSON.parse(saved) as T;
        }
    } catch (error) {
        console.error(`Error reading localStorage key “${key}”:`, error);
        return defaultValue;
    }

    return defaultValue;
}

export function useLocalStorage<T>(key: string, defaultValue: T): [T, Dispatch<SetStateAction<T>>] {
    const [value, setValue] = useState<T>(() => {
        return getStorageValue(key, defaultValue);
    });

    useEffect(() => {
        // If storage is disabled, do not attempt to write.
        if (!storage) {
            return;
        }
        
        try {
            storage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key, value]);

    return [value, setValue];
}