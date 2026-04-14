import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, MenuItem, Grid, ToggleButtonGroup, ToggleButton,
  Autocomplete, Chip, CircularProgress,
} from '@mui/material';
import { TrendingUp, TrendingDown, SwapHoriz } from '@mui/icons-material';
import { transactionAPI, categoryAPI } from '../../api';

const PAYMENT_METHODS = ['cash', 'card', 'bank_transfer', 'upi', 'other'];

const defaultForm = {
  type: 'expense', amount: '', description: '', date: new Date().toISOString().slice(0, 10),
  categoryId: '', notes: '', paymentMethod: 'card', tags: [], isRecurring: false, recurringInterval: '',
};

export default function TransactionForm({ open, onClose, onSaved, transaction }) {
  const [form, setForm] = useState(defaultForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    categoryAPI.getAll().then((r) => setCategories(r.data));
  }, []);

  useEffect(() => {
    if (transaction) {
      setForm({
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        date: transaction.date,
        categoryId: transaction.categoryId || '',
        notes: transaction.notes || '',
        paymentMethod: transaction.paymentMethod || 'card',
        tags: transaction.tags || [],
        isRecurring: transaction.isRecurring || false,
        recurringInterval: transaction.recurringInterval || '',
      });
    } else {
      setForm(defaultForm);
    }
  }, [transaction, open]);

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        type: form.type,
        amount: parseFloat(form.amount) || 0,
        description: form.description.trim(),
        date: form.date,
        categoryId: form.categoryId ? form.categoryId : null,     // ← Key fix: "" → null
        notes: form.notes ? form.notes.trim() : null,
        paymentMethod: form.paymentMethod,
        tags: Array.isArray(form.tags) ? form.tags : [],
        isRecurring: Boolean(form.isRecurring),
        recurringInterval: form.isRecurring && form.recurringInterval
          ? form.recurringInterval
          : null,
      };

      if (transaction) {
        await transactionAPI.update(transaction.id, payload);
      } else {
        await transactionAPI.create(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error("Full error:", err);
      console.error("Error response:", err.response?.data);
      alert(err.response?.data?.error || "Failed to save transaction. Check console.");
    } finally {
      setLoading(false);
    }
  };
  const filteredCats = categories.filter((c) =>
    c.type === 'both' || c.type === form.type || (form.type === 'transfer' && c.type === 'both')
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight={700}>{transaction ? 'Edit Transaction' : 'New Transaction'}</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        <Grid container spacing={2}>
          {/* Type */}
          <Grid item xs={12}>
            <ToggleButtonGroup
              value={form.type}
              exclusive
              onChange={(_, v) => v && setForm((f) => ({ ...f, type: v }))}
              fullWidth
              size="small"
            >
              <ToggleButton value="income" sx={{ gap: 0.5, color: '#10b981', '&.Mui-selected': { bgcolor: 'rgba(16,185,129,0.2)', color: '#10b981' } }}>
                <TrendingUp fontSize="small" /> Income
              </ToggleButton>
              <ToggleButton value="expense" sx={{ gap: 0.5, color: '#ef4444', '&.Mui-selected': { bgcolor: 'rgba(239,68,68,0.2)', color: '#ef4444' } }}>
                <TrendingDown fontSize="small" /> Expense
              </ToggleButton>
              <ToggleButton value="transfer" sx={{ gap: 0.5, color: '#6366f1', '&.Mui-selected': { bgcolor: 'rgba(99,102,241,0.2)', color: '#6366f1' } }}>
                <SwapHoriz fontSize="small" /> Transfer
              </ToggleButton>
            </ToggleButtonGroup>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField label="Amount" name="amount" type="number" value={form.amount} onChange={set} required fullWidth inputProps={{ min: 0.01, step: 0.01 }} />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField label="Date" name="date" type="date" value={form.date} onChange={set} required fullWidth InputLabelProps={{ shrink: true }} />
          </Grid>
          <Grid item xs={12}>
            <TextField label="Description" name="description" value={form.description} onChange={set} required fullWidth />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField select label="Category" name="categoryId" value={form.categoryId} onChange={set} fullWidth>
              <MenuItem value="">None</MenuItem>
              {filteredCats.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.icon} {c.name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField select label="Payment Method" name="paymentMethod" value={form.paymentMethod} onChange={set} fullWidth>
              {PAYMENT_METHODS.map((m) => (
                <MenuItem key={m} value={m}>{m.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12}>
            <TextField label="Notes (optional)" name="notes" value={form.notes} onChange={set} fullWidth multiline rows={2} />
          </Grid>

          {/* Tags */}
          <Grid item xs={12}>
            <Autocomplete
              multiple freeSolo
              value={form.tags}
              onChange={(_, v) => setForm((f) => ({ ...f, tags: v }))}
              inputValue={tagInput}
              onInputChange={(_, v) => setTagInput(v)}
              options={[]}
              renderTags={(val, getTagProps) =>
                val.map((option, index) => (
                  <Chip label={option} size="small" {...getTagProps({ index })} key={index} />
                ))
              }
              renderInput={(params) => <TextField {...params} label="Tags (press Enter)" placeholder="Add tag..." />}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              select
              label="Recurring?"
              name="isRecurring"
              value={form.isRecurring}
              onChange={(e) => setForm((f) => ({
                ...f,
                isRecurring: e.target.value === 'true'   // better to use Boolean
              }))}
              fullWidth
            >
              <MenuItem value="false">No</MenuItem>
              <MenuItem value="true">Yes</MenuItem>
            </TextField>
          </Grid>
          {form.isRecurring && (
            <Grid item xs={12} sm={6}>
              <TextField select label="Interval" name="recurringInterval" value={form.recurringInterval} onChange={set} fullWidth>
                {['daily', 'weekly', 'monthly', 'yearly'].map((i) => (
                  <MenuItem key={i} value={i}>{i.charAt(0).toUpperCase() + i.slice(1)}</MenuItem>
                ))}
              </TextField>
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={onClose} variant="outlined" sx={{ borderColor: 'rgba(255,255,255,0.15)' }}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading || !form.amount || !form.description}>
          {loading ? <CircularProgress size={18} color="inherit" /> : transaction ? 'Update' : 'Add Transaction'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
