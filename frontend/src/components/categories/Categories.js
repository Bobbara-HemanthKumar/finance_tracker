import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Card, Typography, Button, Grid, IconButton, Chip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, CircularProgress, Tooltip, Avatar,
  InputAdornment, ToggleButtonGroup, ToggleButton,
  Popover, useTheme, alpha, Divider, Alert, Stack,
} from '@mui/material';
import {
  Add, Edit, Delete, Search, Category as CategoryIcon,
  Lock, CheckCircle,
} from '@mui/icons-material';
import { categoryAPI, transactionAPI } from '../../api';

// ─── Emoji icon palette ───────────────────────────────────────────────────
const ICON_OPTIONS = [
  '🍕','🍔','🍜','🥗','☕','🍺','🛒','🏠','🚗','🚌','✈️','🚢',
  '🎬','🎮','🎵','🎨','📚','💻','📱','🏋️','⚽','🧘','💊','🏥',
  '💡','💧','🔥','📦','🎁','👗','👟','💍','💄','🛍️','🏦','💰',
  '💼','📈','🏢','🔧','🧹','🐶','🌿','✏️','🎓','🛡️','🔄','📦',
];

// ─── Color palette ────────────────────────────────────────────────────────
const COLOR_OPTIONS = [
  '#6366f1','#8b5cf6','#a855f7','#ec4899','#f43f5e','#ef4444',
  '#f97316','#f59e0b','#eab308','#84cc16','#22c55e','#10b981',
  '#14b8a6','#06b6d4','#0ea5e9','#3b82f6','#6155e8','#64748b',
  '#94a3b8','#475569',
];

const TYPE_LABELS = { expense: 'Expense', income: 'Income', both: 'Both' };
const TYPE_COLORS = { expense: 'error', income: 'success', both: 'default' };

const defaultForm = {
  name: '', icon: '📦', color: '#6366f1', type: 'expense',
};

export default function Categories() {
  const theme  = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [categories, setCategories]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [filter, setFilter]           = useState('all');
  const [search, setSearch]           = useState('');
  const [formOpen, setFormOpen]       = useState(false);
  const [editing, setEditing]         = useState(null);
  const [form, setForm]               = useState(defaultForm);
  const [saving, setSaving]           = useState(false);
  const [deleteId, setDeleteId]       = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError]             = useState('');
  const [txCounts, setTxCounts]       = useState({});

  // Popover anchors for icon/color pickers
  const [iconAnchor, setIconAnchor]   = useState(null);
  const [colorAnchor, setColorAnchor] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [catRes, breakdownRes] = await Promise.all([
        categoryAPI.getAll(),
        transactionAPI.getCategoryBreakdown({ type: 'expense' }).catch(() => ({ data: [] })),
      ]);
      setCategories(catRes.data);
      // Build tx count map from breakdown
      const counts = {};
      (breakdownRes.data || []).forEach((b) => {
        if (b.categoryId) counts[b.categoryId] = parseInt(b.count) || 0;
      });
      setTxCounts(counts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setError('');
    setFormOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, icon: cat.icon, color: cat.color, type: cat.type });
    setError('');
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) { setError('Category name is required'); return; }
    setSaving(true);
    setError('');
    try {
      if (editing) {
        await categoryAPI.update(editing.id, form);
      } else {
        await categoryAPI.create(form);
      }
      setFormOpen(false);
      load();
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await categoryAPI.remove(deleteId);
      setDeleteId(null);
      load();
    } catch (e) {
      setDeleteId(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  // Filtered + searched categories
  const visible = categories.filter((c) => {
    const matchType   = filter === 'all' || c.type === filter || (filter === 'custom' && !c.isDefault) || (filter === 'default' && c.isDefault);
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const defaultCats = visible.filter((c) => c.isDefault);
  const customCats  = visible.filter((c) => !c.isDefault);

  return (
    <Box>
      {/* ── Header ── */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} color="text.primary">Categories</Typography>
          <Typography color="text.secondary">
            {categories.filter((c) => !c.isDefault).length} custom · {categories.filter((c) => c.isDefault).length} system defaults
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          New Category
        </Button>
      </Box>

      {/* ── Filters bar ── */}
      <Card sx={{ p: 2, mb: 2.5 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ sm: 'center' }}>
          <TextField
            placeholder="Search categories…"
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" sx={{ color: 'text.secondary' }} />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 220 }}
          />
          <ToggleButtonGroup
            value={filter}
            exclusive
            size="small"
            onChange={(_, v) => v && setFilter(v)}
            
          >
            {[
              { value: 'all',     label: `All (${categories.length})` },
              { value: 'expense', label: '💸 Expense' },
              { value: 'income',  label: '💵 Income' },
              { value: 'both',    label: '🔄 Both' },
            ].map(({ value, label }) => (
              <ToggleButton key={value} value={value} sx={{ px: 1.5, fontSize: 12 }} >
                {label}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Stack>
      </Card>

      {loading ? (
        /* Loading skeletons */
        <Grid container spacing={2}>
          {Array(12).fill(0).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Card sx={{ p: 2, height: 100 }}>
                <Box sx={{ height: '100%', borderRadius: 2, bgcolor: alpha(theme.palette.primary.main, 0.05) }} />
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : visible.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <CategoryIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" mb={1}>No categories found</Typography>
          <Typography color="text.secondary" mb={3}>
            {search ? 'Try a different search term' : 'Create your first custom category'}
          </Typography>
          {!search && (
            <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
              Create Category
            </Button>
          )}
        </Card>
      ) : (
        <Box>
          {/* ── Custom categories ── */}
          {customCats.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle1" fontWeight={700} color="text.secondary"
                sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11, mb: 1.5 }}>
                ✏️ Your Custom Categories ({customCats.length})
              </Typography>
              <Grid container spacing={2}>
                {customCats.map((cat) => (
                  <CategoryCard
                    key={cat.id} cat={cat} txCount={txCounts[cat.id]}
                    onEdit={openEdit} onDelete={(id) => setDeleteId(id)}
                    theme={theme} isDark={isDark}
                  />
                ))}
              </Grid>
            </Box>
          )}

          {/* ── System defaults ── */}
          {defaultCats.length > 0 && (filter === 'all' || filter === 'default' || filter === 'expense' || filter === 'income' || filter === 'both') && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <Typography variant="subtitle1" fontWeight={700} color="text.secondary"
                  sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }}>
                  🔒 System Defaults ({defaultCats.length})
                </Typography>
                <Chip label="Read-only" size="small" icon={<Lock sx={{ fontSize: '12px !important' }} />}
                  sx={{ height: 20, fontSize: 10 }} />
              </Box>
              <Grid container spacing={2}>
                {defaultCats.map((cat) => (
                  <CategoryCard
                    key={cat.id} cat={cat} txCount={txCounts[cat.id]}
                    onEdit={null} onDelete={null}
                    theme={theme} isDark={isDark} readOnly
                  />
                ))}
              </Grid>
            </Box>
          )}
        </Box>
      )}

      {/* ── Create / Edit Dialog ── */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700} color="text.primary">
          {editing ? 'Edit Category' : 'New Category'}
        </DialogTitle>
        <DialogContent sx={{ pt: '12px !important' }}>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Preview */}
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: 2, p: 2,
              borderRadius: 3,
              background: alpha(form.color, isDark ? 0.12 : 0.08),
              border: `1px solid ${alpha(form.color, 0.3)}`,
            }}>
              <Avatar sx={{ width: 52, height: 52, fontSize: 26, bgcolor: alpha(form.color, 0.2), color: form.color }}>
                {form.icon}
              </Avatar>
              <Box>
                <Typography fontWeight={700} fontSize={16} color="text.primary">
                  {form.name || 'Category Name'}
                </Typography>
                <Chip
                  label={TYPE_LABELS[form.type]}
                  size="small"
                  color={TYPE_COLORS[form.type]}
                  sx={{ height: 20, fontSize: 11, mt: 0.5 }}
                />
              </Box>
            </Box>

            {/* Name */}
            <TextField
              label="Category Name"
              name="name"
              value={form.name}
              onChange={set}
              required
              fullWidth
              autoFocus
              placeholder="e.g. Coffee & Snacks"
            />

            {/* Type */}
            <TextField select label="Type" name="type" value={form.type} onChange={set} fullWidth>
              <MenuItem value="expense">💸 Expense — for money going out</MenuItem>
              <MenuItem value="income">💵 Income — for money coming in</MenuItem>
              <MenuItem value="both">🔄 Both — for transfers or mixed</MenuItem>
            </TextField>

            {/* Icon picker */}
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={600}
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Icon
              </Typography>
              <Box sx={{ mt: 0.8, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Avatar
                  onClick={(e) => setIconAnchor(e.currentTarget)}
                  sx={{
                    width: 48, height: 48, fontSize: 24, cursor: 'pointer',
                    bgcolor: alpha(form.color, 0.18), color: form.color,
                    border: `2px solid ${alpha(form.color, 0.4)}`,
                    '&:hover': { bgcolor: alpha(form.color, 0.28) },
                    transition: 'all 0.2s',
                  }}
                >
                  {form.icon}
                </Avatar>
                <Button size="small" variant="outlined" onClick={(e) => setIconAnchor(e.currentTarget)}>
                  Change Icon
                </Button>
              </Box>
              <Popover
                open={Boolean(iconAnchor)}
                anchorEl={iconAnchor}
                onClose={() => setIconAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                PaperProps={{ sx: { p: 1.5, borderRadius: 3, width: 280 } }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={600}
                  sx={{ display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Pick an icon
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {ICON_OPTIONS.map((icon) => (
                    <Box
                      key={icon}
                      onClick={() => { setForm((f) => ({ ...f, icon })); setIconAnchor(null); }}
                      sx={{
                        width: 38, height: 38, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 20, cursor: 'pointer',
                        borderRadius: 2, transition: 'all 0.15s',
                        bgcolor: form.icon === icon ? alpha(form.color, 0.25) : 'transparent',
                        border: form.icon === icon ? `1.5px solid ${form.color}` : '1.5px solid transparent',
                        '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.12), transform: 'scale(1.15)' },
                      }}
                    >
                      {icon}
                    </Box>
                  ))}
                </Box>
              </Popover>
            </Box>

            {/* Color picker */}
            <Box>
              <Typography variant="caption" color="text.secondary" fontWeight={600}
                sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Color
              </Typography>
              <Box sx={{ mt: 0.8, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  onClick={(e) => setColorAnchor(e.currentTarget)}
                  sx={{
                    width: 48, height: 48, borderRadius: 3, cursor: 'pointer',
                    bgcolor: form.color,
                    border: `2px solid ${alpha(form.color, 0.5)}`,
                    boxShadow: `0 4px 14px ${alpha(form.color, 0.5)}`,
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'scale(1.1)' },
                  }}
                />
                <Button size="small" variant="outlined" onClick={(e) => setColorAnchor(e.currentTarget)}>
                  Change Color
                </Button>
              </Box>
              <Popover
                open={Boolean(colorAnchor)}
                anchorEl={colorAnchor}
                onClose={() => setColorAnchor(null)}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                PaperProps={{ sx: { p: 1.5, borderRadius: 3, width: 240 } }}
              >
                <Typography variant="caption" color="text.secondary" fontWeight={600}
                  sx={{ display: 'block', mb: 1, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Pick a color
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                  {COLOR_OPTIONS.map((color) => (
                    <Box
                      key={color}
                      onClick={() => { setForm((f) => ({ ...f, color })); setColorAnchor(null); }}
                      sx={{
                        width: 32, height: 32, borderRadius: '50%', cursor: 'pointer',
                        bgcolor: color,
                        boxShadow: `0 2px 8px ${alpha(color, 0.5)}`,
                        transition: 'transform 0.15s',
                        border: form.color === color ? `3px solid ${isDark ? '#fff' : '#1a1840'}` : '3px solid transparent',
                        '&:hover': { transform: 'scale(1.2)' },
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      {form.color === color && (
                        <CheckCircle sx={{ fontSize: 16, color: '#fff' }} />
                      )}
                    </Box>
                  ))}
                </Box>
                {/* Custom hex input */}
                <Divider sx={{ my: 1.5 }} />
                <TextField
                  label="Custom hex"
                  size="small"
                  fullWidth
                  value={form.color}
                  onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box sx={{ width: 18, height: 18, borderRadius: 1, bgcolor: form.color, border: '1px solid rgba(255,255,255,0.2)' }} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Popover>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setFormOpen(false)} variant="outlined">Cancel</Button>
          <Button onClick={handleSave} variant="contained" disabled={saving || !form.name.trim()}>
            {saving ? <CircularProgress size={18} color="inherit" /> : editing ? 'Update' : 'Create Category'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Delete confirmation dialog ── */}
      <Dialog open={Boolean(deleteId)} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700} color="text.primary">Delete Category?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">
            This will permanently delete the category. Transactions linked to it will become uncategorized.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button onClick={() => setDeleteId(null)} variant="outlined">Cancel</Button>
          <Button onClick={handleDelete} variant="contained" color="error" disabled={deleteLoading}>
            {deleteLoading ? <CircularProgress size={18} color="inherit" /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// ─── Category card sub-component ─────────────────────────────────────────
function CategoryCard({ cat, txCount, onEdit, onDelete, theme, isDark, readOnly }) {
  const typeColor = cat.type === 'income' ? theme.palette.success.main
    : cat.type === 'expense' ? theme.palette.error.main
    : theme.palette.primary.main;

  return (
    <Grid item xs={12} sm={6} md={4} lg={3}>
      <Card sx={{
        p: 2, position: 'relative',
        border: `1px solid ${alpha(cat.color, isDark ? 0.25 : 0.18)}`,
        transition: 'all 0.2s',
        opacity: readOnly ? 0.85 : 1,
        '&:hover': !readOnly ? {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 24px ${alpha(cat.color, isDark ? 0.3 : 0.18)}`,
          border: `1px solid ${alpha(cat.color, isDark ? 0.45 : 0.35)}`,
        } : {},
      }}>
        {/* Color accent bar */}
        <Box sx={{
          position: 'absolute', top: 0, left: 0, right: 0,
          height: 3, bgcolor: cat.color, borderRadius: '16px 16px 0 0',
          opacity: isDark ? 0.8 : 0.7,
        }} />

        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mt: 0.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
            <Avatar sx={{
              width: 42, height: 42, fontSize: 22,
              bgcolor: alpha(cat.color, isDark ? 0.18 : 0.12),
              color: cat.color,
              flexShrink: 0,
            }}>
              {cat.icon}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={600} fontSize={14} color="text.primary" noWrap>
                {cat.name}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.4, flexWrap: 'wrap' }}>
                <Chip
                  label={TYPE_LABELS[cat.type]}
                  size="small"
                  color={TYPE_COLORS[cat.type]}
                  sx={{ height: 18, fontSize: 10, fontWeight: 600 }}
                />
                {txCount > 0 && (
                  <Chip
                    label={`${txCount} tx`}
                    size="small"
                    sx={{
                      height: 18, fontSize: 10,
                      bgcolor: alpha(cat.color, isDark ? 0.15 : 0.1),
                      color: cat.color,
                    }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          {/* Actions */}
          <Box sx={{ display: 'flex', flexShrink: 0, ml: 0.5 }}>
            {readOnly ? (
              <Tooltip title="System default — cannot be edited" arrow>
                <Lock sx={{ fontSize: 16, color: 'text.disabled', mt: 0.5 }} />
              </Tooltip>
            ) : (
              <>
                <Tooltip title="Edit" arrow>
                  <IconButton size="small" onClick={() => onEdit(cat)}
                    sx={{ color: 'text.secondary', '&:hover': { color: cat.color, bgcolor: alpha(cat.color, 0.1) } }}>
                    <Edit sx={{ fontSize: 15 }} />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete" arrow>
                  <IconButton size="small" onClick={() => onDelete(cat.id)}
                    sx={{ color: 'text.secondary', '&:hover': { color: theme.palette.error.main, bgcolor: alpha(theme.palette.error.main, 0.1) } }}>
                    <Delete sx={{ fontSize: 15 }} />
                  </IconButton>
                </Tooltip>
              </>
            )}
          </Box>
        </Box>
      </Card>
    </Grid>
  );
}
