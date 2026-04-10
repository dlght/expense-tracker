import { useState, useEffect } from 'react';
import { db } from './lib/database';
import { User, DashboardData, Expense } from './types';
import { PieChart, Wallet, User as UserIcon } from 'lucide-react';
import { PieChart as RechartsPieChart, Cell as RechartsCell, ResponsiveContainer as RechartsResponsiveContainer, Legend as RechartsLegend, Tooltip as RechartsTooltip, Pie as RechartsPie } from 'recharts';
import { UserProfile } from './components/UserProfile';
import { Dashboard as DashboardComponent } from './components/Dashboard';
import { IncomeManager } from './components/IncomeManager';
import { ExpenseManager } from './components/ExpenseManager';
import { TagManager } from './components/TagManager';

const EXPENSE_CATEGORIES = ['savings', 'groceries', 'socializing', 'leasing', 'other'];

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

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'income' | 'expenses' | 'tags'>('dashboard');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [currency, setCurrency] = useState('EUR');
  const [selectedGroups, setSelectedGroups] = useState<string[]>(EXPENSE_CATEGORIES);
  const [showExpensesModal, setShowExpensesModal] = useState(false);

  useEffect(() => {
    const currentUser = db.getCurrentUser();
    if (!currentUser) {
      const email = prompt('Enter your email to get started:') || 'user@example.com';
      db.createUser(email).then(setUser);
    } else {
      setUser(currentUser);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const data = db.getDashboardData(currentMonth, currentYear);
      setDashboardData(data);
    }
  }, [user, currentMonth, currentYear]);

  if (!user || !dashboardData) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-lg">Loading...</div>
    </div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-4">
        <header className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Expense Tracker</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <select 
                  value={currentMonth} 
                  onChange={(e) => setCurrentMonth(Number(e.target.value))}
                  className="px-3 py-2 border rounded-lg"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i} value={i + 1}>
                      {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                    </option>
                  ))}
                </select>
                <select 
                  value={currentYear} 
                  onChange={(e) => setCurrentYear(Number(e.target.value))}
                  className="px-3 py-2 border rounded-lg"
                >
                  {Array.from({ length: 5 }, (_, i) => (
                    <option key={i} value={new Date().getFullYear() - 2 + i}>
                      {new Date().getFullYear() - 2 + i}
                    </option>
                  ))}
                </select>
              </div>
              
              {/* User Profile Icon */}
              <button
                onClick={() => setShowProfileModal(true)}
                className="flex items-center gap-2 p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                title="User Profile"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-white" />
                </div>
              </button>
            </div>
          </div>
        </header>

        <nav className="flex gap-2 mb-6">
          {['dashboard', 'income', 'expenses', 'tags'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-4 py-2 rounded-lg capitalize ${
                activeTab === tab 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === 'dashboard' && (
          <DashboardComponent 
            dashboardData={dashboardData}
            currency={currency}
            selectedGroups={selectedGroups}
            onMarkExpenseExecuted={(expenseId) => {
              db.markExpenseExecuted(expenseId);
              const data = db.getDashboardData(currentMonth, currentYear);
              setDashboardData(data);
            }}
          />
        )}

        {activeTab === 'income' && (
          <IncomeManager currency={currency} onRefresh={() => {
            const data = db.getDashboardData(currentMonth, currentYear);
            setDashboardData(data);
          }} />
        )}

        {activeTab === 'expenses' && (
          <ExpenseManager currency={currency} onRefresh={() => {
            const data = db.getDashboardData(currentMonth, currentYear);
            setDashboardData(data);
          }} />
        )}

        {activeTab === 'tags' && (
          <TagManager />
        )}
      </div>

      {/* Floating Expenses Icon */}
      <button
        onClick={() => setShowExpensesModal(true)}
        className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        title="Open Expenses"
      >
        <Wallet className="w-6 h-6" />
      </button>

      {/* Expenses Modal */}
      {showExpensesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Wallet className="w-6 h-6" />
                Expenses Manager
              </h2>
              <button
                onClick={() => setShowExpensesModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Group Selection Dropdown */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Groups:</label>
              <div className="flex flex-wrap gap-2">
                {EXPENSE_CATEGORIES.map(group => (
                  <label key={group} className="flex items-center gap-2 bg-white px-3 py-2 rounded border">
                    <input
                      type="checkbox"
                      checked={selectedGroups.includes(group)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedGroups([...selectedGroups, group]);
                        } else {
                          setSelectedGroups(selectedGroups.filter(g => g !== group));
                        }
                      }}
                      className="rounded"
                    />
                    <span className="capitalize text-sm">{group}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Current Expenses Display */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-4">Current Expenses</h3>
              <div className="space-y-2">
                {dashboardData?.executedExpenses
                  .filter(expense => {
                    const category = expense.tags.find(tag => 
                      selectedGroups.includes(tag.toLowerCase())
                    ) || 'other';
                    return selectedGroups.includes(category);
                  })
                  .map((expense) => (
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
                  ))}
              </div>
            </div>

            {/* Expense Categories Chart */}
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                Expense Breakdown by Selected Groups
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
                    data={dashboardData ? getExpenseCategories(dashboardData.executedExpenses, selectedGroups) : []}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                  >
                    {dashboardData ? getExpenseCategories(dashboardData.executedExpenses, selectedGroups).map((entry, index) => (
                      <RechartsCell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
                    )) : []}
                  </RechartsPie>
                </RechartsPieChart>
              </RechartsResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {showProfileModal && user && (
        <UserProfile 
          user={user}
          currency={currency}
          selectedGroups={selectedGroups}
          onCurrencyChange={(newCurrency) => {
            setCurrency(newCurrency);
            setUser(db.getCurrentUser());
          }}
          onGroupsChange={setSelectedGroups}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}

export default App;
