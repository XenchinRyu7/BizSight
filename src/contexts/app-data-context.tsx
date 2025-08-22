
"use client";

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Transaction, Appointment, Invoice, Customer } from '@/lib/types';
import { collection, onSnapshot, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from './auth-context';

interface AppDataContextType {
  transactions: Transaction[];
  appointments: Appointment[];
  invoices: Invoice[];
  customers: Customer[];
  loading: boolean;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'date'> & { date: Date }) => Promise<void>;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'date'> & { date: Date }) => Promise<void>;
  addInvoice: (invoice: Omit<Invoice, 'id'>) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !db) {
      setTransactions([]);
      setAppointments([]);
      setInvoices([]);
      setCustomers([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribers = [
      onSnapshot(collection(db, 'transactions'), (snapshot) => {
        const data = snapshot.docs.map(doc => {
            const docData = doc.data();
            return {
                id: doc.id,
                ...docData,
                date: (docData.date as Timestamp).toDate(),
            } as Transaction;
        });
        setTransactions(data.sort((a, b) => b.date.getTime() - a.date.getTime()));
      }),
      onSnapshot(collection(db, 'appointments'), (snapshot) => {
        const data = snapshot.docs.map(doc => {
            const docData = doc.data();
            return {
                id: doc.id,
                ...docData,
                date: (docData.date as Timestamp).toDate(),
            } as Appointment;
        });
        setAppointments(data.sort((a, b) => a.date.getTime() - b.date.getTime()));
      }),
      onSnapshot(collection(db, 'invoices'), (snapshot) => {
        const data = snapshot.docs.map(doc => {
            const docData = doc.data();
            return {
                id: doc.id,
                ...docData,
                dueDate: (docData.dueDate as Timestamp).toDate(),
                issueDate: (docData.issueDate as Timestamp).toDate(),
            } as Invoice;
        });
        setInvoices(data.sort((a, b) => b.issueDate.getTime() - a.issueDate.getTime()));
      }),
      onSnapshot(collection(db, 'customers'), (snapshot) => {
        const data = snapshot.docs.map(doc => {
            const docData = doc.data();
            return {
                id: doc.id,
                ...docData,
                createdAt: (docData.createdAt as Timestamp).toDate(),
            } as Customer;
        });
        setCustomers(data.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()));
      })
    ];

    setLoading(false);

    // Unsubscribe from all listeners on cleanup
    return () => unsubscribers.forEach(unsub => unsub());

  }, [user]);

  const addTransaction = async (transaction: Omit<Transaction, 'id'| 'date'> & { date: Date }) => {
    if (!db) throw new Error("Firestore not initialized");
    await addDoc(collection(db, 'transactions'), {
      ...transaction,
      date: Timestamp.fromDate(transaction.date)
    });
  };

  const addAppointment = async (appointment: Omit<Appointment, 'id'| 'date'> & { date: Date }) => {
    if (!db) throw new Error("Firestore not initialized");
    await addDoc(collection(db, 'appointments'), {
        ...appointment,
        date: Timestamp.fromDate(appointment.date)
    });
  };

  const addInvoice = async (invoice: Omit<Invoice, 'id'>) => {
    if (!db) throw new Error("Firestore not initialized");
    const invoiceToAdd = {
        ...invoice,
        dueDate: Timestamp.fromDate(invoice.dueDate),
        issueDate: Timestamp.fromDate(invoice.issueDate),
    }
    await addDoc(collection(db, 'invoices'), invoiceToAdd);
  };
  
  const value = {
    transactions,
    appointments,
    invoices,
    customers,
    loading,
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
