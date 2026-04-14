'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('transactions', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      amount: { type: Sequelize.DECIMAL(12, 2), allowNull: false },
      type: { type: Sequelize.ENUM('income', 'expense', 'transfer'), allowNull: false },
      description: { type: Sequelize.STRING(255), allowNull: false },
      date: { type: Sequelize.DATEONLY, allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      tags: { type: Sequelize.ARRAY(Sequelize.STRING), defaultValue: [] },
      isRecurring: { type: Sequelize.BOOLEAN, defaultValue: false },
      recurringInterval: { type: Sequelize.ENUM('daily', 'weekly', 'monthly', 'yearly'), allowNull: true },
      paymentMethod: {
        type: Sequelize.ENUM('cash', 'card', 'bank_transfer', 'upi', 'other'),
        defaultValue: 'card',
      },
      userId: { type: Sequelize.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      categoryId: { type: Sequelize.UUID, allowNull: true, references: { model: 'categories', key: 'id' }, onDelete: 'SET NULL' },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('transactions', ['userId']);
    await queryInterface.addIndex('transactions', ['date']);
    await queryInterface.addIndex('transactions', ['type']);
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('transactions');
  },
};
