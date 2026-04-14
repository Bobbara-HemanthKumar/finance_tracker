'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Budget extends Model {
    static associate(models) {
      Budget.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Budget.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });
    }
  }

  Budget.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: { min: 0.01 },
      },
      period: {
        type: DataTypes.ENUM('weekly', 'monthly', 'yearly'),
        defaultValue: 'monthly',
      },
      startDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      endDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      alertEnabled: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      alertThreshold: {
        type: DataTypes.INTEGER,
        defaultValue: 80,
        validate: { min: 1, max: 100 },
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: false,
      },
      categoryId: {
        type: DataTypes.UUID,
        allowNull: true,
      },
    },
    {
      sequelize,
      modelName: 'Budget',
      tableName: 'budgets',
    }
  );

  return Budget;
};
