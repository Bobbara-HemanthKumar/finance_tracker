import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, Grid, LinearProgress,
  IconButton, Chip, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, CircularProgress, Tooltip, Avatar,
} from '@mui/material';
import { Add, Edit, Delete, Warning, CheckCircle } from '@mui/icons-material';
import { budgetAPI, categoryAPI } from '../../api';
import { formatCurrency, getBudgetStatusColor } from '../../utils';
import { useAuth } from '../../context/AuthContext';

const defaultForm = {
  name: '', amount: '', period: 'monthly', categoryId: '',
  startDate: new Date().toISOString().slice(0, 7) + '-01',
  alertEnabled: true, alertThreshold: 80,
};

export default function Budgets() {
  const { user } = useAuth();
  const currency = user?.currency || 'USD';
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([budgetAPI.getAll(), categoryAPI.getAll()]);
      setBudgets(bRes.data);
      setCategories(cRes.data.filter((c) => c.type === 'expense' || c.type === 'both'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditing(null); setForm(defaultForm); setFormOpen(true); };
  const openEdit = (b) => {
    setEditing(b);
    setForm({ name: b.name, amount: b.amount, period: b.period, categoryId: b.categoryId || '', startDate: b.startDate, alertEnabled: b.alertEnabled, alertThreshold: b.alertThreshold });
    setFormOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (editing) await budgetAPI.update(editing.id, form);
      else await budgetAPI.create(form);
      setFormOpen(false);
      load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    await budgetAPI.remove(id);
    load();
  };

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Budgets</Typography>
          <Typography color="text.secondary">Track your spending against limits</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>New Budget</Button>
      </Box>

      {loading ? (
        <Grid container spacing={2.5}>
          {Array(4).fill(0).map((_, i) => (
            <Grid item xs={12} sm={6} lg={4} key={i}>
              <Card sx={{ p: 3, height: 180 }}>
                <Box sx={{ height: '100%', bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 2 }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : budgets.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary" mb={1}>No budgets yet</Typography>
          <Typography color="text.secondary" mb={3}>Set spending limits to stay on track</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={openCreate}>Create Your First Budget</Button>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {budgets.map((b) => {
            const pct = b.percentage || 0;
            const color = getBudgetStatusColor(pct);
            const isAlert = pct >= b.alertThreshold;
            return (
              <Grid item xs={12} sm={6} lg={4} key={b.id}>
                <Card sx={{ p: 2.5, position: 'relative', border: isAlert ? `1px solid ${color}40` : '1px solid rgba(255,255,255,0.08)', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 30px rgba(0,0,0,0.3)` } }}>
                  {/* Alert badge */}
                  {isAlert && (
                    <Box sx={{ position: 'absolute', top: 12, right: 12 }}>
                      <Chip
                        icon={pct >= 100 ? <Warning sx={{ fontSize: 12 }} /> : <Warning sx={{ fontSize: 12 }} />}
                        label={pct >= 100 ? 'Exceeded' : 'Near limit'}
                        size="small"
                        sx={{ bgcolor: `${color}20`, color, fontWeight: 700, height: 22, fontSize: 11 }}
                      />
                    </Box>
                  )}

                  {/* Header */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2, pr: isAlert ? 10 : 0 }}>
                    <Avatar sx={{ width: 40, height: 40, bgcolor: `${b.category?.color || '#6366f1'}20`, fontSize: 20 }}>
                      {b.category?.icon || '💰'}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={600} fontSize={15}>{b.name}</Typography>
                      <Typography fontSize={12} color="text.secondary" sx={{ textTransform: 'capitalize' }}>{b.period} · {b.category?.name || 'All Categories'}</Typography>
                    </Box>
                  </Box>

                  {/* Amounts */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Box>
                      <Typography fontSize={12} color="text.secondary">Spent</Typography>
                      <Typography fontWeight={700} fontSize={18} sx={{ color }}>{formatCurrency(b.spent, currency)}</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography fontSize={12} color="text.secondary">Budget</Typography>
                      <Typography fontWeight={700} fontSize={18}>{formatCurrency(b.limit, currency)}</Typography>
                    </Box>
                  </Box>

                  {/* Progress */}
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(pct, 100)}
                    sx={{
                      mb: 1,
                      bgcolor: 'rgba(255,255,255,0.08)',
                      '& .MuiLinearProgress-bar': { bgcolor: color, transition: 'transform 1s ease' },
                    }}
                  />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography fontSize={12} fontWeight={600} sx={{ color }}>
                      {pct.toFixed(1)}% used · {formatCurrency(Math.max(b.remaining, 0), currency)} left
                    </Typography>
                    <Box>
                      <Tooltip title="Edit">
                        <IconButton size="small" onClick={() => openEdit(b)}><Edit sx={{ fontSize: 16 }} /></IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton size="small" sx={{ color: '#ef4444' }} onClick={() => handleDelete(b.id)}><Delete sx={{ fontSize: 16 }} /></IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Form Dialog */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>{editing ? 'Edit Budget' : 'New Budget'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '16px !important' }}>
          <TextField label="Budget Name" name="name" value={form.name} onChange={set} required fullWidth placeholder="e.g. Monthly Groceries" />
          <TextField label="Amount" name="amount" type="number" value={form.amount} onChange={set} required fullWidth inputProps={{ min: 1 }} />
          <TextField select label="Period" name="period" value={form.period} onChange={set} fullWidth>
            {['weekly', 'monthly', 'yearly'].map((p) => (
              <MenuItem key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</MenuItem>
            ))}
          </TextField>
          <TextField select label="Category (optional)" name="categoryId" value={form.categoryId} onChange={set} fullWidth>
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.icon} {c.name}</MenuItem>)}
          </TextField>
          <TextField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={set} fullWidth InputLabelProps={{ shrink: true }} />
          <TextField
            label="Alert Threshold (%)" name="alertThreshold" type="number"
            value={form.alertThreshold} onChange={set} fullWidth
            inputProps={{ min: 1, max: 100 }}
            helperText="Get alerted when spending reaches this % of budget"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setFormOpen(false)} variant="outlined" sx={{ borderColor: 'rgba(255,255,255,0.15)' }}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.name || !form.amount}>
            {saving ? <CircularProgress size={18} color="inherit" /> : editing ? 'Update' : 'Create Budget'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
