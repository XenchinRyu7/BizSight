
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

export type InvoiceItem = {
  id: string;
  description: string;
  quantity: number;
  price: number;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  customer: Customer | { id: string, name: string };
  amount: number;
  dueDate: Date;
  issueDate: Date;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  items: InvoiceItem[];
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: Date;
};
