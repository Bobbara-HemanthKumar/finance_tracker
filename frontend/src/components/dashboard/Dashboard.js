import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Grid, Typography, Card, List, ListItem, Chip,
  Avatar, Skeleton, Alert, LinearProgress, useTheme, alpha,
} from '@mui/material';
import { TrendingUp, TrendingDown, Savings, AccountBalance } from '@mui/icons-material';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { transactionAPI, budgetAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../common/StatCard';
import { formatCurrency, formatDate, getMonthRange, formatMonth, getBudgetStatusColor } from '../../utils';

const CustomTooltip = ({ active, payload, label, currency, theme }) => {
  if (!active || !payload?.length) return null;
  return (
    <Box sx={{ bgcolor: 'background.paper', border: `1px solid ${theme.palette.divider}`, borderRadius: 2, p: 1.5, boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
      <Typography variant="caption" color="text.secondary">{formatMonth(label)}</Typography>
      {payload.map((p) => (
        <Box key={p.name} sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
          <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: p.color }} />
          <Typography variant="caption" fontWeight={600} color="text.primary">{p.name}: {formatCurrency(p.value, currency)}</Typography>
        </Box>
      ))}
    </Box>
  );
};

export default function Dashboard() {
  const { user }  = useAuth();
  const theme     = useTheme();
  const isDark    = theme.palette.mode === 'dark';
  const currency  = user?.currency || 'USD';
  const [summary, setSummary]         = useState(null);
  const [trend, setTrend]             = useState([]);
  const [recentTx, setRecentTx]       = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [loading, setLoading]         = useState(true);
  const { startDate, endDate }        = getMonthRange();

  const load = useCallback(async () => {
    try {
      const [sumRes, trendRes, txRes, alertRes] = await Promise.all([
        transactionAPI.getSummary({ startDate, endDate }),
        transactionAPI.getMonthlyTrend({ months: 6 }),
        transactionAPI.getAll({ limit: 5, sortBy: 'date', sortOrder: 'DESC' }),
        budgetAPI.getAlerts(),
      ]);
      setSummary(sumRes.data);
      setTrend(trendRes.data);
      setRecentTx(txRes.data.transactions);
      setBudgetAlerts(alertRes.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [startDate, endDate]);

  useEffect(() => { load(); }, [load]);

  const gridBg    = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)';
  const incomeCol = theme.palette.success.main;
  const expCol    = theme.palette.error.main;
  const primCol   = theme.palette.primary.main;

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} color="text.primary">
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </Typography>
        <Typography color="text.secondary">
          Financial overview for {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
        </Typography>
      </Box>

      {budgetAlerts.length > 0 && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          ⚠️ {budgetAlerts.length} budget{budgetAlerts.length > 1 ? 's' : ''} near or over limit:{' '}
          {budgetAlerts.map((a) => `${a.category?.icon || ''} ${a.name} (${a.percentage}%)`).join(', ')}
        </Alert>
      )}

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard title="Income" value={formatCurrency(summary?.income, currency)}
            subtitle={`${summary?.incomeCount || 0} transactions`}
            icon={<TrendingUp />} color={incomeCol} loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard title="Expenses" value={formatCurrency(summary?.expense, currency)}
            subtitle={`${summary?.expenseCount || 0} transactions`}
            icon={<TrendingDown />} color={expCol} loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard title="Net Balance" value={formatCurrency(summary?.balance, currency)}
            subtitle="Income − Expenses"
            icon={<AccountBalance />} color={summary?.balance >= 0 ? primCol : expCol} loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard title="Savings Rate" value={`${summary?.savingsRate || 0}%`}
            subtitle="of income saved"
            icon={<Savings />} color={theme.palette.warning.main} loading={loading} />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        {/* Trend chart */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="text.primary">Income vs Expenses</Typography>
            {loading ? (
              <Skeleton variant="rectangular" height={240} sx={{ borderRadius: 2 }} />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trend} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <defs>
                    <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={incomeCol} stopOpacity={isDark ? 0.3 : 0.2} />
                      <stop offset="95%" stopColor={incomeCol} stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor={expCol} stopOpacity={isDark ? 0.3 : 0.2} />
                      <stop offset="95%" stopColor={expCol} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} />
                  <XAxis dataKey="month" tickFormatter={formatMonth}
                    tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
                  <ReTooltip content={<CustomTooltip currency={currency} theme={theme} />} />
                  <Legend wrapperStyle={{ fontSize: 13, color: theme.palette.text.secondary }} />
                  <Area type="monotone" dataKey="income" name="Income" stroke={incomeCol} fill="url(#gradIncome)" strokeWidth={2.5} dot={false} />
                  <Area type="monotone" dataKey="expense" name="Expenses" stroke={expCol} fill="url(#gradExpense)" strokeWidth={2.5} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Grid>

        {/* Recent transactions */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="text.primary">Recent Transactions</Typography>
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} variant="rectangular" height={54} sx={{ borderRadius: 2, mb: 1 }} />
              ))
            ) : recentTx.length === 0 ? (
              <Typography color="text.secondary" fontSize={14}>No transactions yet</Typography>
            ) : (
              <List disablePadding>
                {recentTx.map((tx) => (
                  <ListItem key={tx.id} disablePadding sx={{ mb: 1 }}>
                    <Box sx={{
                      display: 'flex', alignItems: 'center', gap: 1.5, width: '100%',
                      p: 1.5, borderRadius: 2,
                      bgcolor: alpha(theme.palette.primary.main, isDark ? 0.05 : 0.03),
                      border: `1px solid ${theme.palette.divider}`,
                      transition: 'background 0.35s',
                    }}>
                      <Avatar sx={{ width: 36, height: 36, fontSize: 18, bgcolor: alpha(theme.palette.primary.main, 0.12), color: theme.palette.primary.main }}>
                        {tx.category?.icon || '📦'}
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography fontSize={13} fontWeight={500} noWrap color="text.primary">{tx.description}</Typography>
                        <Typography fontSize={11} color="text.secondary">{formatDate(tx.date)}</Typography>
                      </Box>
                      <Typography fontWeight={700} fontSize={14} sx={{ color: tx.type === 'income' ? incomeCol : expCol, flexShrink: 0 }}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                      </Typography>
                    </Box>
                  </ListItem>
                ))}
              </List>
            )}
          </Card>
        </Grid>

        {/* Budget alerts */}
        {budgetAlerts.length > 0 && (
          <Grid item xs={12}>
            <Card sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={600} mb={2} color="text.primary">🚨 Budget Alerts</Typography>
              <Grid container spacing={2}>
                {budgetAlerts.map((b) => {
                  const bc = getBudgetStatusColor(b.percentage);
                  return (
                    <Grid item xs={12} sm={6} md={4} key={b.budgetId}>
                      <Box sx={{ p: 2, borderRadius: 3, border: `1px solid ${alpha(bc, 0.35)}`, bgcolor: alpha(bc, 0.07) }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                          <Typography fontSize={13} fontWeight={600} color="text.primary">
                            {b.category?.icon} {b.name}
                          </Typography>
                          <Chip label={`${b.percentage}%`} size="small"
                            sx={{ bgcolor: alpha(bc, 0.18), color: bc, fontWeight: 700, height: 22 }} />
                        </Box>
                        <LinearProgress variant="determinate" value={Math.min(b.percentage, 100)}
                          sx={{ bgcolor: alpha(bc, 0.15), '& .MuiLinearProgress-bar': { bgcolor: bc } }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                          <Typography fontSize={11} color="text.secondary">Spent: {formatCurrency(b.spent, currency)}</Typography>
                          <Typography fontSize={11} color="text.secondary">Limit: {formatCurrency(b.limit, currency)}</Typography>
                        </Box>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>
            </Card>
          </Grid>
        )}
      </Grid>
    </Box>
  );
}
