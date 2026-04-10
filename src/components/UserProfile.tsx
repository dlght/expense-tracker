import React from 'react';
import { User } from '../types';
import { db } from '../lib/database';

interface UserProfileProps {
  user: User;
  currency: string;
  selectedGroups: string[];
  onCurrencyChange: (currency: string) => void;
  onGroupsChange: (groups: string[]) => void;
  onClose: () => void;
}

const EXPENSE_CATEGORIES = ['savings', 'groceries', 'socializing', 'leasing', 'other'];

export function UserProfile({ 
  user, 
  currency, 
  selectedGroups, 
  onCurrencyChange, 
  onGroupsChange,
  onClose
}: UserProfileProps) {
  const handleCurrencyChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCurrency = e.target.value;
    await db.updateUserCurrency(newCurrency);
    onCurrencyChange(newCurrency);
  };

  const handleGroupToggle = (group: string) => {
    if (selectedGroups.includes(group)) {
      onGroupsChange(selectedGroups.filter(g => g !== group));
    } else {
      onGroupsChange([...selectedGroups, group]);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">User Profile</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        {/* User Details */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="text-sm text-gray-600 mb-1">Email</div>
          <div className="font-medium">{user.email}</div>
          <div className="text-sm text-gray-600 mt-2">
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Account Currency */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Account Currency
          </label>
          <select 
            value={currency} 
            onChange={handleCurrencyChange}
            className="w-full px-3 py-2 border rounded-lg"
          >
            <option value="EUR">EUR $</option>
            <option value="USD">USD $</option>
            <option value="GBP">GBP £</option>
            <option value="JPY">JPY ¥</option>
            <option value="CHF">CHF Fr</option>
          </select>
        </div>

        {/* Expense Groups */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Available Expense Groups
          </label>
          <div className="space-y-2">
            {EXPENSE_CATEGORIES.map(group => (
              <label key={group} className="flex items-center gap-3 cursor-pointer hover:bg-white p-2 rounded transition-colors">
                <input
                  type="checkbox"
                  checked={selectedGroups.includes(group)}
                  onChange={() => handleGroupToggle(group)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1">
                  <span className="capitalize font-medium">{group}</span>
                  <div className="text-xs text-gray-500">
                    {group === 'savings' && 'Money set aside for future goals'}
                    {group === 'groceries' && 'Food and household items'}
                    {group === 'socializing' && 'Entertainment and dining out'}
                    {group === 'leasing' && 'Rent, car payments, subscriptions'}
                    {group === 'other' && 'Miscellaneous expenses'}
                  </div>
                </div>
              </label>
            ))}
          </div>
          <div className="mt-3 text-sm text-gray-600">
            {selectedGroups.length} of {EXPENSE_CATEGORIES.length} groups selected
          </div>
        </div>
      </div>
    </div>
  );
}
