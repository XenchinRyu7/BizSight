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
