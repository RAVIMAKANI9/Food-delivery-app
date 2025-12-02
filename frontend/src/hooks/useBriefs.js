import { useContext } from 'react';
import { BriefsContext } from '../BriefsContext';

export const useBriefs = () => {
    const context = useContext(BriefsContext);
    if (!context) {
        throw new Error('useBriefs must be used within BriefsProvider');
    }
    return context;
};
