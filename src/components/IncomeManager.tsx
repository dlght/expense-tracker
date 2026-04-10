import React, { useState } from 'react';
import { db } from '../lib/database';
import { Trash2 } from 'lucide-react';

interface IncomeManagerProps {
  currency: string;
  onRefresh: () => void;
}

export function IncomeManager({ currency, onRefresh }: IncomeManagerProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;

    await db.addIncome(Number(amount), month, year, description);
    setAmount('');
    setDescription('');
    onRefresh();
  };

  const incomes = db.getIncomes(month, year);

  const handleDeleteIncome = async (incomeId: string) => {
    if (window.confirm('Are you sure you want to delete this income entry?')) {
      try {
        await db.deleteIncome(incomeId);
        onRefresh();
      } catch (error) {
        console.error('Error deleting income:', error);
        alert('Failed to delete income. Please try again.');
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-semibold mb-4">Income Management</h2>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="Amount (e.g., 606.47)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onInput={(e) => {
              const input = e.target as HTMLInputElement;
              let value = input.value;
              value = value.replace(',', '.');
              if (value === '' || /^\d*\.?\d{0,2}$/.test(value)) {
                setAmount(value);
              }
            }}
            className="px-3 py-2 border rounded-lg"
            required
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          />
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className="px-3 py-2 border rounded-lg">
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i + 1}>
                {new Date(2000, i).toLocaleString('default', { month: 'long' })}
              </option>
            ))}
          </select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="px-3 py-2 border rounded-lg">
            {Array.from({ length: 5 }, (_, i) => (
              <option key={i} value={new Date().getFullYear() - 2 + i}>
                {new Date().getFullYear() - 2 + i}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="mt-4 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          Add Income
        </button>
      </form>

      <div className="space-y-2">
        {incomes.map((income) => (
          <div key={income.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
            <div>
              <p className="font-medium">{currency === 'EUR' ? 'EUR' : currency === 'USD' ? 'USD' : currency === 'GBP' ? 'GBP' : currency === 'JPY' ? 'JPY' : 'CHF'} {income.amount.toFixed(2)}</p>
              {income.description && <p className="text-sm text-gray-600">{income.description}</p>}
              <p className="text-xs text-gray-500">
                {new Date(income.year, income.month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
              </p>
            </div>
            <button
              onClick={() => handleDeleteIncome(income.id)}
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Income"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
