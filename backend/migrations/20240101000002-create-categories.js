'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('categories', {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      name: { type: Sequelize.STRING, allowNull: false },
      icon: { type: Sequelize.STRING(50), defaultValue: '💰' },
      color: { type: Sequelize.STRING(20), defaultValue: '#6366f1' },
      type: { type: Sequelize.ENUM('expense', 'income', 'both'), defaultValue: 'expense' },
      isDefault: { type: Sequelize.BOOLEAN, defaultValue: false },
      userId: { type: Sequelize.UUID, allowNull: true, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('categories');
  },
};
