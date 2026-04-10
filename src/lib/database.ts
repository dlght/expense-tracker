import { User, Income, Expense, Tag, DashboardData } from '../types';

class DatabaseService {
  private users: User[] = [];
  private incomes: Income[] = [];
  private expenses: Expense[] = [];
  private tags: Tag[] = [];
  private currentUserId: string | null = null;

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const users = localStorage.getItem('users');
      const incomes = localStorage.getItem('incomes');
      const expenses = localStorage.getItem('expenses');
      const tags = localStorage.getItem('tags');
      const currentUserId = localStorage.getItem('currentUserId');

      if (users) this.users = JSON.parse(users);
      if (incomes) this.incomes = JSON.parse(incomes);
      if (expenses) this.expenses = JSON.parse(expenses);
      if (tags) this.tags = JSON.parse(tags);
      if (currentUserId) this.currentUserId = currentUserId;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('users', JSON.stringify(this.users));
      localStorage.setItem('incomes', JSON.stringify(this.incomes));
      localStorage.setItem('expenses', JSON.stringify(this.expenses));
      localStorage.setItem('tags', JSON.stringify(this.tags));
      if (this.currentUserId) {
        localStorage.setItem('currentUserId', this.currentUserId);
      }
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }

  // User methods
  async createUser(email: string): Promise<User> {
    const user: User = {
      id: crypto.randomUUID(),
      email,
      currency: 'EUR',
      createdAt: new Date(),
    };
    this.users.push(user);
    this.currentUserId = user.id;
    this.saveToStorage();
    return user;
  }

  async updateUserCurrency(currency: string): Promise<User> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const user = this.users.find(u => u.id === this.currentUserId);
    if (!user) throw new Error('User not found');
    
    user.currency = currency;
    this.saveToStorage();
    return user;
  }

  getCurrencySymbol(): string {
    if (!this.currentUserId) return 'EUR';
    const user = this.users.find(u => u.id === this.currentUserId);
    return user?.currency || 'EUR';
  }

  getCurrentUser(): User | null {
    if (!this.currentUserId) return null;
    return this.users.find(u => u.id === this.currentUserId) || null;
  }

  // Income methods
  async addIncome(amount: number, month: number, year: number, description?: string): Promise<Income> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const income: Income = {
      id: crypto.randomUUID(),
      userId: this.currentUserId,
      amount,
      month,
      year,
      description,
      createdAt: new Date(),
    };
    this.incomes.push(income);
    this.saveToStorage();
    return income;
  }

  getIncomes(month?: number, year?: number): Income[] {
    if (!this.currentUserId) return [];
    
    return this.incomes.filter(income => {
      if (month !== undefined && income.month !== month) return false;
      if (year !== undefined && income.year !== year) return false;
      return income.userId === this.currentUserId;
    });
  }

  getTotalIncome(month?: number, year?: number): number {
    return this.getIncomes(month, year).reduce((sum, income) => sum + income.amount, 0);
  }

  // Expense methods
  async addExpense(description: string, amount: number, tags: string[], plannedDate?: Date): Promise<Expense> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const expense: Expense = {
      id: crypto.randomUUID(),
      userId: this.currentUserId,
      description,
      amount,
      plannedDate,
      status: 'planned',
      tags,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.expenses.push(expense);
    this.saveToStorage();
    return expense;
  }

  async markExpenseExecuted(expenseId: string): Promise<Expense> {
    const expense = this.expenses.find(e => e.id === expenseId);
    if (!expense) throw new Error('Expense not found');
    
    expense.status = 'executed';
    expense.actualDate = new Date();
    expense.updatedAt = new Date();
    this.saveToStorage();
    return expense;
  }

  getExpenses(status?: 'planned' | 'executed', month?: number, year?: number): Expense[] {
    if (!this.currentUserId) return [];
    
    return this.expenses.filter(expense => {
      if (status && expense.status !== status) return false;
      if (month !== undefined) {
        const expenseDate = expense.actualDate || expense.plannedDate;
        if (!expenseDate) return false;
        if (new Date(expenseDate).getMonth() + 1 !== month) return false;
      }
      if (year !== undefined) {
        const expenseDate = expense.actualDate || expense.plannedDate;
        if (!expenseDate) return false;
        if (new Date(expenseDate).getFullYear() !== year) return false;
      }
      return expense.userId === this.currentUserId;
    });
  }

  getTotalExpenses(status?: 'planned' | 'executed', month?: number, year?: number): number {
    return this.getExpenses(status, month, year).reduce((sum, expense) => sum + expense.amount, 0);
  }

  async deleteIncome(incomeId: string): Promise<void> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const incomeIndex = this.incomes.findIndex(income => 
      income.id === incomeId && income.userId === this.currentUserId
    );
    
    if (incomeIndex === -1) throw new Error('Income not found');
    
    this.incomes.splice(incomeIndex, 1);
    this.saveToStorage();
  }

  async deleteExpense(expenseId: string): Promise<void> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const expenseIndex = this.expenses.findIndex(expense => 
      expense.id === expenseId && expense.userId === this.currentUserId
    );
    
    if (expenseIndex === -1) throw new Error('Expense not found');
    
    this.expenses.splice(expenseIndex, 1);
    this.saveToStorage();
  }

  async updateExpense(expenseId: string, description: string, amount: number, tags: string[], plannedDate?: Date): Promise<void> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const expense = this.expenses.find(expense => 
      expense.id === expenseId && expense.userId === this.currentUserId
    );
    
    if (!expense) throw new Error('Expense not found');
    
    expense.description = description;
    expense.amount = amount;
    expense.tags = tags;
    expense.plannedDate = plannedDate;
    expense.updatedAt = new Date();
    
    this.saveToStorage();
  }

  // Tag methods
  async addTag(name: string, color: string): Promise<Tag> {
    if (!this.currentUserId) throw new Error('No user logged in');
    
    const tag: Tag = {
      id: crypto.randomUUID(),
      userId: this.currentUserId,
      name,
      color,
      createdAt: new Date(),
    };
    this.tags.push(tag);
    this.saveToStorage();
    return tag;
  }

  getTags(): Tag[] {
    if (!this.currentUserId) return [];
    return this.tags.filter(tag => tag.userId === this.currentUserId);
  }

  // Dashboard data
  getDashboardData(month?: number, year?: number): DashboardData {
    const totalIncome = this.getTotalIncome(month, year);
    const totalExpenses = this.getTotalExpenses('executed', month, year);
    const remainingMoney = totalIncome - totalExpenses;
    const plannedExpenses = this.getExpenses('planned', month, year);
    const executedExpenses = this.getExpenses('executed', month, year);

    return {
      totalIncome,
      totalExpenses,
      remainingMoney,
      plannedExpenses,
      executedExpenses,
    };
  }
}

export const db = new DatabaseService();
