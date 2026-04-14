require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/budgets', require('./routes/budgets'));
app.use('/api/categories', require('./routes/categories'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Server-Sent Events for real-time budget alerts
app.get('/api/alerts/stream', require('./middleware/auth').authenticate, async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const { Budget, Category, Transaction } = require('./models');
  const { Op, fn, col } = require('sequelize');

  const sendAlerts = async () => {
    try {
      const budgets = await Budget.findAll({
        where: { userId: req.user.id, alertEnabled: true },
        include: [{ model: Category, as: 'category', attributes: ['name', 'icon', 'color'] }],
      });

      const alerts = [];
      for (const b of budgets) {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);
        const where = { userId: req.user.id, type: 'expense', date: { [Op.between]: [startDate, endDate] } };
        if (b.categoryId) where.categoryId = b.categoryId;

        const result = await Transaction.findOne({
          where,
          attributes: [[fn('SUM', col('amount')), 'total']],
          raw: true,
        });
        const spent = parseFloat(result?.total || 0);
        const percentage = (spent / parseFloat(b.amount)) * 100;

        if (percentage >= b.alertThreshold) {
          alerts.push({
            budgetId: b.id,
            name: b.name,
            category: b.category,
            spent,
            limit: parseFloat(b.amount),
            percentage: parseFloat(percentage.toFixed(1)),
            isExceeded: percentage >= 100,
          });
        }
      }

      res.write(`data: ${JSON.stringify(alerts)}\n\n`);
    } catch (e) {
      console.error('SSE error:', e.message);
    }
  };

  await sendAlerts();
  const interval = setInterval(sendAlerts, 30000); // every 30s
  req.on('close', () => clearInterval(interval));
});

const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    console.log('✅ Database connected');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  });
