import { DashboardData, Expense } from '../types';
import { DollarSign, TrendingUp, TrendingDown, Calendar, PieChart } from 'lucide-react';
import { PieChart as RechartsPieChart, Cell as RechartsCell, ResponsiveContainer as RechartsResponsiveContainer, Legend as RechartsLegend, Tooltip as RechartsTooltip, Pie as RechartsPie } from 'recharts';

interface DashboardProps {
  dashboardData: DashboardData;
  currency: string;
  selectedGroups: string[];
  onMarkExpenseExecuted: (expenseId: string) => void;
}

function getExpenseCategories(expenses: Expense[], selectedGroups: string[]): { name: string; value: number }[] {
  const categories: { [key: string]: number } = {};
  
  expenses.forEach(expense => {
    const category = expense.tags.find(tag => 
      selectedGroups.includes(tag.toLowerCase())
    ) || 'other';
    
    if (selectedGroups.includes(category) || category === 'other') {
      categories[category] = (categories[category] || 0) + expense.amount;
    }
  });
  
  return Object.entries(categories).map(([name, value]) => ({ name, value }));
}

function getCategoryColor(category: string): string {
  const colors: { [key: string]: string } = {
    savings: '#10b981',
    groceries: '#f59e0b',
    socializing: '#8b5cf6',
    leasing: '#ef4444',
    other: '#6b7280'
  };
  return colors[category] || '#6b7280';
}

export function Dashboard({ dashboardData, currency, selectedGroups, onMarkExpenseExecuted }: DashboardProps) {
  return (
    <>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-green-600">
                {currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {dashboardData.totalIncome.toFixed(2)}
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                {currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {dashboardData.totalExpenses.toFixed(2)}
              </p>
            </div>
            <TrendingDown className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Remaining</p>
              <p className={`text-2xl font-bold ${
                dashboardData.remainingMoney >= 0 ? 'text-blue-600' : 'text-red-600'
              }`}>
                {currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {dashboardData.remainingMoney.toFixed(2)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Expense Breakdown Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5" />
          Expense Breakdown
        </h3>
        <RechartsResponsiveContainer width="100%" height={300}>
          <RechartsPieChart>
            <RechartsTooltip 
              formatter={(value: any) => [
                `${currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} ${Number(value).toFixed(2)}`,
                'Amount'
              ]}
            />
            <RechartsLegend />
            <RechartsPie 
              data={getExpenseCategories(dashboardData.executedExpenses, selectedGroups)}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
            >
              {getExpenseCategories(dashboardData.executedExpenses, selectedGroups).map((entry, index) => (
                <RechartsCell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
              ))}
            </RechartsPie>
          </RechartsPieChart>
        </RechartsResponsiveContainer>
      </div>

      {/* Planned and Executed Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Planned Expenses
          </h3>
          <div className="space-y-2">
            {dashboardData.plannedExpenses.length === 0 ? (
              <p className="text-gray-500">No planned expenses</p>
            ) : (
              dashboardData.plannedExpenses.map((expense) => (
                <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-gray-600">{currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {expense.amount.toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => onMarkExpenseExecuted(expense.id)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Mark Executed
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Executed Expenses
          </h3>
          <div className="space-y-2">
            {dashboardData.executedExpenses.length === 0 ? (
              <p className="text-gray-500">No executed expenses</p>
            ) : (
              dashboardData.executedExpenses.map((expense) => (
                <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                  <div>
                    <p className="font-medium">{expense.description}</p>
                    <p className="text-sm text-gray-600">{currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {expense.amount.toFixed(2)}</p>
                    {expense.tags.length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {expense.tags.map((tag, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </>
  );
}
