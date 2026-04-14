'use strict';
const { v4: uuidv4 } = require('uuid');

const defaultCategories = [
  // Expense categories
  { name: 'Food & Dining', icon: '🍕', color: '#f59e0b', type: 'expense' },
  { name: 'Transportation', icon: '🚗', color: '#3b82f6', type: 'expense' },
  { name: 'Shopping', icon: '🛍️', color: '#ec4899', type: 'expense' },
  { name: 'Entertainment', icon: '🎬', color: '#8b5cf6', type: 'expense' },
  { name: 'Healthcare', icon: '🏥', color: '#ef4444', type: 'expense' },
  { name: 'Utilities', icon: '💡', color: '#06b6d4', type: 'expense' },
  { name: 'Housing & Rent', icon: '🏠', color: '#84cc16', type: 'expense' },
  { name: 'Education', icon: '📚', color: '#f97316', type: 'expense' },
  { name: 'Travel', icon: '✈️', color: '#14b8a6', type: 'expense' },
  { name: 'Personal Care', icon: '💅', color: '#d946ef', type: 'expense' },
  { name: 'Insurance', icon: '🛡️', color: '#64748b', type: 'expense' },
  { name: 'Subscriptions', icon: '📱', color: '#0ea5e9', type: 'expense' },
  // Income categories
  { name: 'Salary', icon: '💼', color: '#10b981', type: 'income' },
  { name: 'Freelance', icon: '💻', color: '#22c55e', type: 'income' },
  { name: 'Investments', icon: '📈', color: '#34d399', type: 'income' },
  { name: 'Business', icon: '🏢', color: '#4ade80', type: 'income' },
  { name: 'Rental Income', icon: '🏘️', color: '#86efac', type: 'income' },
  { name: 'Other Income', icon: '💰', color: '#6ee7b7', type: 'income' },
  // Both
  { name: 'Transfers', icon: '🔄', color: '#94a3b8', type: 'both' },
  { name: 'Other', icon: '📦', color: '#cbd5e1', type: 'both' },
];

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    const categories = defaultCategories.map((cat) => ({
      id: uuidv4(),
      ...cat,
      isDefault: true,
      userId: null,
      createdAt: now,
      updatedAt: now,
    }));
    await queryInterface.bulkInsert('categories', categories, {});
  },
  down: async (queryInterface) => {
    await queryInterface.bulkDelete('categories', { isDefault: true }, {});
  },
};
