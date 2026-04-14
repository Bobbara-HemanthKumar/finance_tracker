import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Grid, ToggleButtonGroup, ToggleButton,
  Skeleton, Avatar, LinearProgress, useTheme, alpha,
} from '@mui/material';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { transactionAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatMonth, getMonthRange } from '../../utils';

const RADIAN = Math.PI / 180;
const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const r = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>{`${(percent*100).toFixed(0)}%`}</text>;
};

export default function Analytics() {
  const { user }   = useAuth();
  const theme      = useTheme();
  const isDark     = theme.palette.mode === 'dark';
  const currency   = user?.currency || 'USD';
  const [breakdown, setBreakdown] = useState([]);
  const [trend, setTrend]         = useState([]);
  const [txType, setTxType]       = useState('expense');
  const [months, setMonths]       = useState(6);
  const [loading, setLoading]     = useState(true);
  const { startDate, endDate }    = getMonthRange();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, tRes] = await Promise.all([
        transactionAPI.getCategoryBreakdown({ startDate, endDate, type: txType }),
        transactionAPI.getMonthlyTrend({ months }),
      ]);
      setBreakdown(bRes.data);
      setTrend(tRes.data);
    } finally { setLoading(false); }
  }, [txType, months, startDate, endDate]);

  useEffect(() => { load(); }, [load]);

  const tooltipStyle = {
    contentStyle: {
      background: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: 12,
      color: theme.palette.text.primary,
      boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    },
    labelStyle: { color: theme.palette.text.secondary },
    itemStyle: { color: theme.palette.text.primary },
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} color="text.primary">Analytics</Typography>
        <Typography color="text.secondary">Understand your spending patterns</Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* Pie chart */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600} color="text.primary">Category Breakdown</Typography>
              <ToggleButtonGroup value={txType} exclusive size="small" onChange={(_, v) => v && setTxType(v)}>
                <ToggleButton value="expense" sx={{ px: 2, fontSize: 12 }}>Expense</ToggleButton>
                <ToggleButton value="income"  sx={{ px: 2, fontSize: 12 }}>Income</ToggleButton>
              </ToggleButtonGroup>
            </Box>
            {loading ? (
              <Skeleton variant="circular" width={280} height={280} sx={{ mx: 'auto' }} />
            ) : breakdown.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 6 }}><Typography color="text.secondary">No data for this period</Typography></Box>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie data={breakdown} cx="50%" cy="50%" labelLine={false} label={renderLabel}
                    outerRadius={120} innerRadius={56} dataKey="total">
                    {breakdown.map((entry, i) => <Cell key={i} fill={entry.color || `hsl(${i*37},65%,55%)`} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle.contentStyle}
                    formatter={(val, _, props) => [formatCurrency(val, currency), props.payload.name]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Grid>

        {/* Category bars */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="text.primary">
              Top {txType === 'expense' ? 'Spending' : 'Income'} Categories
            </Typography>
            {loading ? (
              Array(6).fill(0).map((_, i) => <Skeleton key={i} height={52} sx={{ borderRadius: 2, mb: 1 }} />)
            ) : breakdown.length === 0 ? (
              <Typography color="text.secondary">No data available</Typography>
            ) : breakdown.slice(0, 8).map((cat) => (
              <Box key={cat.categoryId || cat.name} sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.8 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(cat.color, 0.2), fontSize: 16, color: cat.color }}>
                    {cat.icon}
                  </Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography fontSize={13} fontWeight={500} color="text.primary">{cat.name}</Typography>
                      <Typography fontSize={13} fontWeight={700} sx={{ color: cat.color }}>{formatCurrency(cat.total, currency)}</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={parseFloat(cat.percentage)}
                      sx={{ mt: 0.5, height: 5, borderRadius: 4,
                        bgcolor: alpha(cat.color, isDark ? 0.15 : 0.1),
                        '& .MuiLinearProgress-bar': { bgcolor: cat.color, borderRadius: 4 } }} />
                  </Box>
                  <Typography fontSize={12} color="text.secondary" sx={{ minWidth: 40, textAlign: 'right' }}>
                    {cat.percentage}%
                  </Typography>
                </Box>
              </Box>
            ))}
          </Card>
        </Grid>

        {/* Monthly bar chart */}
        <Grid item xs={12}>
          <Card sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" fontWeight={600} color="text.primary">Monthly Comparison</Typography>
              <ToggleButtonGroup value={months} exclusive size="small" onChange={(_, v) => v && setMonths(v)}>
                {[3, 6, 12].map((m) => <ToggleButton key={m} value={m} sx={{ px: 2, fontSize: 12 }}>{m}M</ToggleButton>)}
              </ToggleButtonGroup>
            </Box>
            {loading ? <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2 }} /> : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={trend} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis dataKey="month" tickFormatter={formatMonth}
                    tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                  <Tooltip {...tooltipStyle} formatter={(val) => [formatCurrency(val, currency)]} labelFormatter={formatMonth} />
                  <Legend wrapperStyle={{ fontSize: 13, color: theme.palette.text.secondary }} />
                  <Bar dataKey="income"  name="Income"   fill={theme.palette.success.main} radius={[6,6,0,0]} />
                  <Bar dataKey="expense" name="Expenses" fill={theme.palette.error.main}   radius={[6,6,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Grid>

        {/* Net savings */}
        <Grid item xs={12}>
          <Card sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={600} mb={2} color="text.primary">Net Savings per Month</Typography>
            {loading ? <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 2 }} /> : (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={trend.map((t) => ({ ...t, savings: (t.income||0)-(t.expense||0) }))}
                  margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.palette.divider} vertical={false} />
                  <XAxis dataKey="month" tickFormatter={formatMonth}
                    tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: theme.palette.text.secondary, fontSize: 12 }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `${v>=0?'+':''}${(v/1000).toFixed(0)}k`} />
                  <Tooltip {...tooltipStyle} formatter={(val) => [formatCurrency(val, currency), 'Net Savings']} labelFormatter={formatMonth} />
                  <Bar dataKey="savings" name="Net Savings" radius={[6,6,0,0]}>
                    {trend.map((t, i) => (
                      <Cell key={i} fill={(t.income - t.expense) >= 0 ? theme.palette.success.main : theme.palette.error.main} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
