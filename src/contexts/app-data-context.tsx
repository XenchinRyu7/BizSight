"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Transaction, Appointment, Invoice } from '@/lib/types';
import { subDays, addDays } from 'date-fns';

interface AppDataContextType {
  transactions: Transaction[];
  appointments: Appointment[];
  invoices: Invoice[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => void;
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

const initialInvoices: Invoice[] = [
  { id: '1', invoiceNumber: 'INV-001', clientName: 'Creative Solutions Inc.', amount: 2500, dueDate: addDays(new Date(), 10), status: 'sent' },
  { id: '2', invoiceNumber: 'INV-002', clientName: 'Innovate LLC', amount: 1200, dueDate: subDays(new Date(), 5), status: 'paid' },
  { id: '3', invoiceNumber: 'INV-003', clientName: 'Tech Giants Corp.', amount: 5000, dueDate: subDays(new Date(), 15), status: 'overdue' },
  { id: '4', invoiceNumber: 'INV-004', clientName: 'Marketing Pros', amount: 750, dueDate: addDays(new Date(), 30), status: 'draft' },
];


export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    setTransactions(prev => [...prev, { ...transaction, id: crypto.randomUUID() }].sort((a,b) => b.date.getTime() - a.date.getTime()));
  };

  const addAppointment = (appointment: Omit<Appointment, 'id'>) => {
    setAppointments(prev => [...prev, { ...appointment, id: crypto.randomUUID() }].sort((a,b) => a.date.getTime() - b.date.getTime()));
  };

  const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
    setInvoices(prev => [...prev, { ...invoice, id: crypto.randomUUID() }].sort((a,b) => b.dueDate.getTime() - a.dueDate.getTime()));
  };
  
  const value = {
    transactions,
    appointments,
    invoices,
    addTransaction,
    addAppointment,
    addInvoice,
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
