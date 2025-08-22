"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Transaction, Appointment } from '@/lib/types';
import { subDays } from 'date-fns';

interface AppDataContextType {
  transactions: Transaction[];
  appointments: Appointment[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => void;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

const initialTransactions: Transaction[] = [
  { id: '1', type: 'revenue', date: subDays(new Date(), 5), description: 'Web Design Project', amount: 2500 },
  { id: '2', type: 'expense', date: subDays(new Date(), 10), description: 'Software Subscription', amount: 49, category: 'Software' },
  { id: '3', type: 'revenue', date: subDays(new Date(), 15), description: 'Consulting Services', amount: 1200 },
  { id: '4', type: 'expense', date: subDays(new Date(), 20), description: 'Office Supplies', amount: 150, category: 'Office' },
  { id: '5', type: 'revenue', date: subDays(new Date(), 1), description: 'E-commerce Sale', amount: 350 },
];

const initialAppointments: Appointment[] = [
    { id: '1', date: new Date(), title: 'Client Meeting', time: '10:00 AM' },
    { id: '2', date: new Date(), title: 'Project Kickoff', time: '2:00 PM' },
    { id: '3', date: subDays(new Date(), -2), title: 'Design Review', time: '11:00 AM' },
];

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    setTransactions(prev => [...prev, { ...transaction, id: crypto.randomUUID() }].sort((a,b) => b.date.getTime() - a.date.getTime()));
  };

  const addAppointment = (appointment: Omit<Appointment, 'id'>) => {
    setAppointments(prev => [...prev, { ...appointment, id: crypto.randomUUID() }].sort((a,b) => a.date.getTime() - b.date.getTime()));
  };
  
  const value = {
    transactions,
    appointments,
    addTransaction,
    addAppointment
  };

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = (): AppDataContextType => {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
};
