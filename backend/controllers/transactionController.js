const { Op, fn, col, literal } = require('sequelize');
const { Transaction, Category, sequelize } = require('../models');

exports.getAll = async (req, res) => {
  try {
    const {
      page = 1, limit = 20, type, categoryId,
      startDate, endDate, search, sortBy = 'date', sortOrder = 'DESC',
    } = req.query;

    const where = { userId: req.user.id };
    if (type) where.type = type;
    if (categoryId) where.categoryId = categoryId;
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }
    if (search) where.description = { [Op.iLike]: `%${search}%` };

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { count, rows } = await Transaction.findAndCountAll({
      where,
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'icon', 'color'] }],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      transactions: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const tx = await Transaction.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: Category, as: 'category' }],
    });
    if (!tx) return res.status(404).json({ error: 'Transaction not found' });
    res.json(tx);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const tx = await Transaction.create({ ...req.body, userId: req.user.id });
    const full = await Transaction.findByPk(tx.id, {
      include: [{ model: Category, as: 'category' }],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const tx = await Transaction.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!tx) return res.status(404).json({ error: 'Transaction not found' });
    await tx.update(req.body);
    const full = await Transaction.findByPk(tx.id, {
      include: [{ model: Category, as: 'category' }],
    });
    res.json(full);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const tx = await Transaction.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!tx) return res.status(404).json({ error: 'Transaction not found' });
    await tx.destroy();
    res.json({ message: 'Transaction deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = { userId: req.user.id };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }

    const summary = await Transaction.findAll({
      where,
      attributes: ['type', [fn('SUM', col('amount')), 'total'], [fn('COUNT', col('id')), 'count']],
      group: ['type'],
      raw: true,
    });

    const result = { income: 0, expense: 0, transfer: 0, incomeCount: 0, expenseCount: 0 };
    summary.forEach((s) => {
      if (s.type === 'income') { result.income = parseFloat(s.total); result.incomeCount = parseInt(s.count); }
      if (s.type === 'expense') { result.expense = parseFloat(s.total); result.expenseCount = parseInt(s.count); }
      if (s.type === 'transfer') result.transfer = parseFloat(s.total);
    });
    result.balance = result.income - result.expense;
    result.savingsRate = result.income > 0 ? ((result.income - result.expense) / result.income * 100).toFixed(1) : 0;

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMonthlyTrend = async (req, res) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months + 1);
    startDate.setDate(1);

    const rows = await Transaction.findAll({
      where: { userId: req.user.id, date: { [Op.gte]: startDate } },
      attributes: [
        [fn('DATE_TRUNC', 'month', col('date')), 'month'],
        'type',
        [fn('SUM', col('amount')), 'total'],
      ],
      group: [literal("DATE_TRUNC('month', date)"), 'type'],
      order: [[literal("DATE_TRUNC('month', date)"), 'ASC']],
      raw: true,
    });

    // Build month-keyed map
    const map = {};
    rows.forEach((r) => {
      const key = new Date(r.month).toISOString().slice(0, 7);
      if (!map[key]) map[key] = { month: key, income: 0, expense: 0 };
      if (r.type === 'income') map[key].income = parseFloat(r.total);
      if (r.type === 'expense') map[key].expense = parseFloat(r.total);
    });

    res.json(Object.values(map));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCategoryBreakdown = async (req, res) => {
  try {
    const { startDate, endDate, type = 'expense' } = req.query;
    const where = { userId: req.user.id, type };
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = startDate;
      if (endDate) where.date[Op.lte] = endDate;
    }

    const rows = await Transaction.findAll({
      where,
      attributes: ['categoryId', [fn('SUM', col('Transaction.amount')), 'total'], [fn('COUNT', col('Transaction.id')), 'count']],
      include: [{ model: Category, as: 'category', attributes: ['name', 'icon', 'color'] }],
      group: ['categoryId', 'category.id'],
      order: [[literal('total'), 'DESC']],
      raw: true,
      nest: true,
    });

    const grandTotal = rows.reduce((s, r) => s + parseFloat(r.total), 0);
    const result = rows.map((r) => ({
      categoryId: r.categoryId,
      name: r.category?.name || 'Uncategorized',
      icon: r.category?.icon || '📦',
      color: r.category?.color || '#94a3b8',
      total: parseFloat(r.total),
      count: parseInt(r.count),
      percentage: grandTotal > 0 ? ((parseFloat(r.total) / grandTotal) * 100).toFixed(1) : 0,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
