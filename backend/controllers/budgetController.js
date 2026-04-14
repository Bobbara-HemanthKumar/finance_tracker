const { Op, fn, col } = require('sequelize');
const { Budget, Category, Transaction } = require('../models');

const getBudgetSpending = async (budget, userId) => {
  const now = new Date();
  let startDate, endDate;

  if (budget.period === 'monthly') {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
    endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
  } else if (budget.period === 'weekly') {
    const day = now.getDay();
    startDate = new Date(now - day * 86400000).toISOString().slice(0, 10);
    endDate = new Date(now + (6 - day) * 86400000).toISOString().slice(0, 10);
  } else {
    startDate = new Date(now.getFullYear(), 0, 1).toISOString().slice(0, 10);
    endDate = new Date(now.getFullYear(), 11, 31).toISOString().slice(0, 10);
  }

  const where = { userId, type: 'expense', date: { [Op.between]: [startDate, endDate] } };
  if (budget.categoryId) where.categoryId = budget.categoryId;

  const result = await Transaction.findOne({
    where,
    attributes: [[fn('SUM', col('amount')), 'total']],
    raw: true,
  });

  const spent = parseFloat(result?.total || 0);
  const limit = parseFloat(budget.amount);
  const percentage = limit > 0 ? (spent / limit) * 100 : 0;

  return { spent, limit, percentage: parseFloat(percentage.toFixed(1)), remaining: limit - spent, startDate, endDate };
};

exports.getAll = async (req, res) => {
  try {
    const budgets = await Budget.findAll({
      where: { userId: req.user.id },
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'icon', 'color'] }],
      order: [['createdAt', 'DESC']],
    });

    const enriched = await Promise.all(
      budgets.map(async (b) => {
        const spending = await getBudgetSpending(b, req.user.id);
        return { ...b.toJSON(), ...spending };
      })
    );

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const budget = await Budget.create({ ...req.body, userId: req.user.id });
    const full = await Budget.findByPk(budget.id, {
      include: [{ model: Category, as: 'category' }],
    });
    const spending = await getBudgetSpending(full, req.user.id);
    res.status(201).json({ ...full.toJSON(), ...spending });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const budget = await Budget.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!budget) return res.status(404).json({ error: 'Budget not found' });
    await budget.update(req.body);
    const spending = await getBudgetSpending(budget, req.user.id);
    res.json({ ...budget.toJSON(), ...spending });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const budget = await Budget.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!budget) return res.status(404).json({ error: 'Budget not found' });
    await budget.destroy();
    res.json({ message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAlerts = async (req, res) => {
  try {
    const budgets = await Budget.findAll({
      where: { userId: req.user.id, alertEnabled: true },
      include: [{ model: Category, as: 'category', attributes: ['name', 'icon', 'color'] }],
    });

    const alerts = [];
    for (const b of budgets) {
      const spending = await getBudgetSpending(b, req.user.id);
      if (spending.percentage >= b.alertThreshold) {
        alerts.push({
          budgetId: b.id,
          name: b.name,
          category: b.category,
          ...spending,
          threshold: b.alertThreshold,
          isExceeded: spending.percentage >= 100,
        });
      }
    }

    res.json(alerts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
