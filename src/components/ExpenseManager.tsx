import React, { useState } from 'react';
import { db } from '../lib/database';
import { Trash2, Plus, Edit } from 'lucide-react';
import { Expense } from '../types';

interface ExpenseManagerProps {
  currency: string;
  onRefresh: () => void;
}

const EXPENSE_CATEGORIES = ['savings', 'groceries', 'socializing', 'leasing', 'other'];

export function ExpenseManager({ currency, onRefresh }: ExpenseManagerProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('other');
  const [isPlanned, setIsPlanned] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(Number(amount)) || Number(amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }

    if (!plannedDate.trim()) {
      newErrors.plannedDate = 'Date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Use only the selected category as the tag
    const tagArray = [selectedCategory];
    const date = plannedDate ? new Date(plannedDate) : undefined;

    if (isPlanned) {
      // Add as planned expense
      await db.addExpense(description, Number(amount), tagArray, date);
    } else {
      // Add as executed expense (default)
      await db.addExpense(description, Number(amount), tagArray, date);
      // Mark as executed immediately
      const expenses = db.getExpenses();
      const latestExpense = expenses[expenses.length - 1];
      if (latestExpense) {
        await db.markExpenseExecuted(latestExpense.id);
      }
    }
    
    // Reset form
    setDescription('');
    setAmount('');
    setPlannedDate('');
    setSelectedCategory('other');
    setIsPlanned(false);
    setErrors({});
    setShowAddModal(false);
    onRefresh();
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (window.confirm('Are you sure you want to delete this expense entry?')) {
      try {
        await db.deleteExpense(expenseId);
        onRefresh();
      } catch (error) {
        console.error('Error deleting expense:', error);
        alert('Failed to delete expense. Please try again.');
      }
    }
  };

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setDescription(expense.description);
    setAmount(expense.amount.toString());
    setSelectedCategory(expense.tags[0] || 'other');
    setIsPlanned(expense.status === 'planned');
    setPlannedDate(expense.plannedDate ? new Date(expense.plannedDate).toISOString().split('T')[0] : '');
    setErrors({});
    setShowEditModal(true);
  };

  const handleUpdateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingExpense) return;
    
    if (!validateForm()) {
      return;
    }

    const tagArray = [selectedCategory];
    const date = plannedDate ? new Date(plannedDate) : undefined;

    try {
      await db.updateExpense(editingExpense.id, description, Number(amount), tagArray, date);
      
      if (isPlanned && editingExpense.status === 'executed') {
        // If changing from executed to planned, we need to handle this
        // For now, we'll just update the expense
      } else if (!isPlanned && editingExpense.status === 'planned') {
        // If changing from planned to executed, mark as executed
        await db.markExpenseExecuted(editingExpense.id);
      }
      
      setShowEditModal(false);
      setEditingExpense(null);
      setDescription('');
      setAmount('');
      setPlannedDate('');
      setSelectedCategory('other');
      setIsPlanned(false);
      setErrors({});
      onRefresh();
    } catch (error) {
      console.error('Error updating expense:', error);
      alert('Failed to update expense. Please try again.');
    }
  };

  const expenses = db.getExpenses();

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">Expense Management</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      <div className="space-y-2">
        {expenses.map((expense) => (
          <div key={expense.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <div className="flex-1">
              <p className="font-medium">{expense.description}</p>
              <p className="text-sm text-gray-600">{currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {expense.amount.toFixed(2)}</p>
              {expense.tags.length > 0 && (
                <div className="flex gap-1 mt-1">
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded capitalize">
                    {expense.tags[0]}
                  </span>
                </div>
              )}
              <p className="text-xs text-gray-500">
                Status: {expense.status} | 
                {expense.plannedDate && ` Planned: ${new Date(expense.plannedDate).toLocaleDateString()}`}
                {expense.actualDate && ` Executed: ${new Date(expense.actualDate).toLocaleDateString()}`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {expense.status === 'planned' && (
                <button
                  onClick={() => {
                    db.markExpenseExecuted(expense.id);
                    onRefresh();
                  }}
                  className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  Mark Executed
                </button>
              )}
              <button
                onClick={() => handleEditExpense(expense)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                title="Edit Expense"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDeleteExpense(expense.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Expense"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Add New Expense</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setErrors({});
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <input
                    type="text"
                    placeholder="Enter expense description"
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description) {
                        setErrors({...errors, description: ''});
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
                  <input
                    type="text"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => {
                      let value = e.target.value;
                      value = value.replace(',', '.');
                      if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
                        setAmount(value);
                      }
                      if (errors.amount) {
                        setErrors({...errors, amount: ''});
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${errors.amount ? 'border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {errors.amount && (
                    <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    {EXPENSE_CATEGORIES.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={plannedDate}
                    onChange={(e) => {
                      setPlannedDate(e.target.value);
                      if (errors.plannedDate) {
                        setErrors({...errors, plannedDate: ''});
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${errors.plannedDate ? 'border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {errors.plannedDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.plannedDate}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="plannedExpense"
                    checked={isPlanned}
                    onChange={(e) => setIsPlanned(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="plannedExpense" className="text-sm text-gray-700">
                    Plan this expense (don't execute immediately)
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setErrors({});
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Expense
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {showEditModal && editingExpense && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Edit Expense</h3>
              <button
                onClick={() => {
                  setShowEditModal(false);
                  setEditingExpense(null);
                  setErrors({});
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleUpdateExpense}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <input
                    type="text"
                    placeholder="Enter expense description"
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      if (errors.description) {
                        setErrors({...errors, description: ''});
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {errors.description && (
                    <p className="text-red-500 text-sm mt-1">{errors.description}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
                  <input
                    type="text"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => {
                      let value = e.target.value;
                      value = value.replace(',', '.');
                      if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
                        setAmount(value);
                      }
                      if (errors.amount) {
                        setErrors({...errors, amount: ''});
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${errors.amount ? 'border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {errors.amount && (
                    <p className="text-red-500 text-sm mt-1">{errors.amount}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    {EXPENSE_CATEGORIES.map(category => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={plannedDate}
                    onChange={(e) => {
                      setPlannedDate(e.target.value);
                      if (errors.plannedDate) {
                        setErrors({...errors, plannedDate: ''});
                      }
                    }}
                    className={`w-full px-3 py-2 border rounded-lg ${errors.plannedDate ? 'border-red-500' : 'border-gray-300'}`}
                    required
                  />
                  {errors.plannedDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.plannedDate}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="editPlannedExpense"
                    checked={isPlanned}
                    onChange={(e) => setIsPlanned(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="editPlannedExpense" className="text-sm text-gray-700">
                    Plan this expense (don't execute immediately)
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingExpense(null);
                      setErrors({});
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Update Expense
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
