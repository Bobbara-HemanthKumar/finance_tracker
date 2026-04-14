'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Transaction, { foreignKey: 'userId', as: 'transactions' });
      User.hasMany(models.Category, { foreignKey: 'userId', as: 'categories' });
      User.hasMany(models.Budget, { foreignKey: 'userId', as: 'budgets' });
    }

    async comparePassword(password) {
      return bcrypt.compare(password, this.password);
    }

    toJSON() {
      const values = { ...this.get() };
      delete values.password;
      return values;
    }
  }

  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { notEmpty: true, len: [2, 100] },
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { len: [6, 100] },
      },
      currency: {
        type: DataTypes.STRING(10),
        defaultValue: 'USD',
      },
      monthlyIncome: {
        type: DataTypes.DECIMAL(12, 2),
        defaultValue: 0,
      },
      alertThreshold: {
        type: DataTypes.INTEGER,
        defaultValue: 80,
        validate: { min: 1, max: 100 },
        comment: 'Percentage of budget to trigger alert',
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      hooks: {
        beforeCreate: async (user) => {
          user.password = await bcrypt.hash(user.password, 12);
        },
        beforeUpdate: async (user) => {
          if (user.changed('password')) {
            user.password = await bcrypt.hash(user.password, 12);
          }
        },
      },
    }
  );

  return User;
};
