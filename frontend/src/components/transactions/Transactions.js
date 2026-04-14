import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, TextField, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Chip, Pagination, InputAdornment, Avatar, Tooltip,
  Stack, Select, FormControl, InputLabel, useTheme, alpha,
} from '@mui/material';
import { Add, Search, Edit, Delete, TrendingUp, TrendingDown, SwapHoriz } from '@mui/icons-material';
import { transactionAPI, categoryAPI } from '../../api';
import { formatCurrency, formatDate, getTypeColor } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import TransactionForm from './TransactionForm';

export default function Transactions() {
  const { user }  = useAuth();
  const theme     = useTheme();
  const isDark    = theme.palette.mode === 'dark';
  const [transactions, setTransactions] = useState([]);
  const [pagination, setPagination]     = useState({ total: 0, pages: 1, page: 1 });
  const [categories, setCategories]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [formOpen, setFormOpen]         = useState(false);
  const [editing, setEditing]           = useState(null);
  const [filters, setFilters]           = useState({
    page: 1, limit: 15, search: '', type: '', categoryId: '',
    startDate: '', endDate: '', sortBy: 'date', sortOrder: 'DESC',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''));
      const res    = await transactionAPI.getAll(params);
      setTransactions(res.data.transactions);
      setPagination(res.data.pagination);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { categoryAPI.getAll().then((r) => setCategories(r.data)); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await transactionAPI.remove(id);
    load();
  };

  const TypeIcon = ({ type }) => {
    if (type === 'income')   return <TrendingUp sx={{ fontSize: 14 }} />;
    if (type === 'expense')  return <TrendingDown sx={{ fontSize: 14 }} />;
    return <SwapHoriz sx={{ fontSize: 14 }} />;
  };

  const typeColor = (type) => {
    if (type === 'income')  return theme.palette.success.main;
    if (type === 'expense') return theme.palette.error.main;
    return theme.palette.primary.main;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="text.primary">Transactions</Typography>
          <Typography color="text.secondary">{pagination.total} total records</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setEditing(null); setFormOpen(true); }}>
          Add Transaction
        </Button>
      </Box>

      {/* Filters */}
      <Card sx={{ p: 2, mb: 2.5 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap">
          <TextField placeholder="Search…" size="small" value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value, page: 1 }))}
            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
            sx={{ minWidth: 200 }} />
          <FormControl size="small" sx={{ minWidth: 130 }}>
            <InputLabel>Type</InputLabel>
            <Select label="Type" value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value, page: 1 }))}>
              <MenuItem value="">All</MenuItem>
              <MenuItem value="income">Income</MenuItem>
              <MenuItem value="expense">Expense</MenuItem>
              <MenuItem value="transfer">Transfer</MenuItem>
            </Select>
          </FormControl>
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Category</InputLabel>
            <Select label="Category" value={filters.categoryId} onChange={(e) => setFilters((f) => ({ ...f, categoryId: e.target.value, page: 1 }))}>
              <MenuItem value="">All</MenuItem>
              {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.icon} {c.name}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField size="small" type="date" label="From" value={filters.startDate}
            onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value, page: 1 }))}
            InputLabelProps={{ shrink: true }} sx={{ minWidth: 150 }} />
          <TextField size="small" type="date" label="To" value={filters.endDate}
            onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value, page: 1 }))}
            InputLabelProps={{ shrink: true }} sx={{ minWidth: 150 }} />
          <Button variant="outlined" size="small"
            onClick={() => setFilters({ page: 1, limit: 15, search: '', type: '', categoryId: '', startDate: '', endDate: '', sortBy: 'date', sortOrder: 'DESC' })}>
            Reset
          </Button>
        </Stack>
      </Card>

      {/* Table */}
      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['Type','Description','Category','Date','Method','Amount','Actions'].map((h) => (
                  <TableCell key={h} align={['Amount','Actions'].includes(h) ? 'right' : 'left'}
                    sx={{ fontWeight: 700, color: 'text.secondary', fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array(8).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    {Array(7).fill(0).map((__, j) => (
                      <TableCell key={j}><Box sx={{ height: 20, bgcolor: alpha(theme.palette.primary.main, 0.06), borderRadius: 1 }} /></TableCell>
                    ))}
                  </TableRow>
                ))
              ) : transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    No transactions found. Add your first one!
                  </TableCell>
                </TableRow>
              ) : transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell>
                    <Chip icon={<TypeIcon type={tx.type} />} label={tx.type} size="small"
                      sx={{ bgcolor: alpha(typeColor(tx.type), isDark ? 0.18 : 0.12), color: typeColor(tx.type), fontWeight: 600, textTransform: 'capitalize', height: 24 }} />
                  </TableCell>
                  <TableCell>
                    <Typography fontSize={14} fontWeight={500} color="text.primary">{tx.description}</Typography>
                    {tx.tags?.length > 0 && (
                      <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                        {tx.tags.slice(0, 2).map((tag) => (
                          <Chip key={tag} label={tag} size="small" sx={{ height: 18, fontSize: 10 }} />
                        ))}
                      </Box>
                    )}
                  </TableCell>
                  <TableCell>
                    {tx.category ? (
                      <Chip
                        avatar={<Avatar sx={{ bgcolor: 'transparent !important', background: 'none !important' }}>{tx.category.icon}</Avatar>}
                        label={tx.category.name} size="small"
                        sx={{ bgcolor: alpha(tx.category.color, isDark ? 0.18 : 0.12), color: tx.category.color, height: 24 }} />
                    ) : <Typography fontSize={13} color="text.secondary">—</Typography>}
                  </TableCell>
                  <TableCell><Typography fontSize={13} color="text.primary">{formatDate(tx.date)}</Typography></TableCell>
                  <TableCell>
                    <Typography fontSize={12} color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                      {tx.paymentMethod?.replace('_', ' ')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight={700} sx={{ color: typeColor(tx.type) }}>
                      {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}
                      {formatCurrency(tx.amount, user?.currency)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit">
                      <IconButton size="small" sx={{ color: 'text.secondary' }} onClick={() => { setEditing(tx); setFormOpen(true); }}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" sx={{ color: 'error.main' }} onClick={() => handleDelete(tx.id)}>
                        <Delete fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {pagination.pages > 1 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
            <Pagination count={pagination.pages} page={pagination.page}
              onChange={(_, p) => setFilters((f) => ({ ...f, page: p }))}
              color="primary" shape="rounded" />
          </Box>
        )}
      </Card>

      <TransactionForm open={formOpen} onClose={() => setFormOpen(false)} onSaved={load} transaction={editing} />
    </Box>
  );
}
