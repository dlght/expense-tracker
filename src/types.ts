export interface User {
  id: string;
  email: string;
  currency: string;
  createdAt: Date;
}

export interface Income {
  id: string;
  userId: string;
  amount: number;
  month: number;
  year: number;
  description?: string;
  createdAt: Date;
}

export interface Expense {
  id: string;
  userId: string;
  description: string;
  amount: number;
  plannedDate?: Date;
  actualDate?: Date;
  status: 'planned' | 'executed';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Tag {
  id: string;
  userId: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  remainingMoney: number;
  plannedExpenses: Expense[];
  executedExpenses: Expense[];
}
