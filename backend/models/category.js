'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    static associate(models) {
      Category.belongsTo(models.User, { foreignKey: 'userId', as: 'user' });
      Category.hasMany(models.Transaction, { foreignKey: 'categoryId', as: 'transactions' });
      Category.hasMany(models.Budget, { foreignKey: 'categoryId', as: 'budgets' });
    }
  }

  Category.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { notEmpty: true },
      },
      icon: {
        type: DataTypes.STRING(50),
        defaultValue: '💰',
      },
      color: {
        type: DataTypes.STRING(20),
        defaultValue: '#6366f1',
      },
      type: {
        type: DataTypes.ENUM('expense', 'income', 'both'),
        defaultValue: 'expense',
      },
      isDefault: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      userId: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: 'Null = system default category',
      },
    },
    {
      sequelize,
      modelName: 'Category',
      tableName: 'categories',
    }
  );

  return Category;
};
