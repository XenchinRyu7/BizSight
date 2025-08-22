export type Transaction = {
  id: string;
  type: 'revenue' | 'expense';
  date: Date;
  description: string;
  amount: number;
  category?: string; // only for expenses
};

export type Appointment = {
  id: string;
  date: Date;
  title: string;
  time: string;
  description?: string;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  dueDate: Date;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: Date;
};
