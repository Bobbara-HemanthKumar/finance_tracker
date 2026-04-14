import React, { useState } from 'react';
import {
  Box, Card, TextField, Button, Typography, Alert, Tab, Tabs,
  InputAdornment, IconButton, CircularProgress, useTheme, alpha,
} from '@mui/material';
import { Visibility, VisibilityOff, AccountBalanceWallet, LightMode, DarkMode } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { useNavigate } from 'react-router-dom';

export default function AuthPage() {
  const [tab, setTab]         = useState(0);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const { login, register }   = useAuth();
  const { mode, toggleTheme } = useThemeMode();
  const navigate              = useNavigate();
  const theme                 = useTheme();
  const isDark                = mode === 'dark';

  const [form, setForm] = useState({ name: '', email: '', password: '', currency: 'USD' });
  const set = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 0) await login(form.email, form.password);
      else await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      bgcolor: 'background.default',
      background: isDark
        ? 'radial-gradient(ellipse at 20% 50%, rgba(124,111,247,0.15) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(52,211,153,0.1) 0%, transparent 50%), #0d0d1a'
        : 'radial-gradient(ellipse at 20% 50%, rgba(97,85,232,0.12) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(5,150,105,0.08) 0%, transparent 50%), #eef0ff',
      p: 2,
      transition: 'background 0.35s',
    }}>
      {/* Decorative blobs */}
      <Box sx={{ position: 'fixed', top: -120, left: -120, width: 420, height: 420, borderRadius: '50%',
        background: isDark ? 'rgba(124,111,247,0.09)' : 'rgba(97,85,232,0.08)', filter: 'blur(90px)', pointerEvents: 'none' }} />
      <Box sx={{ position: 'fixed', bottom: -120, right: -120, width: 420, height: 420, borderRadius: '50%',
        background: isDark ? 'rgba(52,211,153,0.07)' : 'rgba(5,150,105,0.07)', filter: 'blur(90px)', pointerEvents: 'none' }} />

      {/* Theme toggle top-right */}
      <IconButton
        onClick={toggleTheme}
        sx={{
          position: 'fixed', top: 16, right: 16,
          bgcolor: 'background.paper',
          border: `1px solid ${theme.palette.divider}`,
          color: isDark ? '#fbbf24' : '#7c6ff7',
          boxShadow: '0 2px 12px rgba(0,0,0,0.12)',
          '&:hover': { transform: 'rotate(20deg)', bgcolor: 'background.paper' },
          transition: 'transform 0.25s',
        }}
      >
        {isDark ? <LightMode /> : <DarkMode />}
      </IconButton>

      <Card sx={{ width: '100%', maxWidth: 440, p: 4 }}>
        {/* Logo */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 68, height: 68, borderRadius: '22px',
            background: 'linear-gradient(135deg, #7c6ff7, #34d399)',
            mb: 2, boxShadow: '0 8px 24px rgba(124,111,247,0.4)',
          }}>
            <AccountBalanceWallet sx={{ color: '#fff', fontSize: 34 }} />
          </Box>
          <Typography variant="h5" fontWeight={800} color="text.primary">
            Finance<span style={{ color: theme.palette.primary.main }}>Tracker</span>
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>Your personal money manager</Typography>
        </Box>

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="fullWidth"
          sx={{ mb: 3, '& .MuiTab-root': { borderRadius: 2 } }}
        >
          <Tab label="Sign In" />
          <Tab label="Create Account" />
        </Tabs>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {tab === 1 && (
            <TextField label="Full Name" name="name" value={form.name} onChange={set} required fullWidth />
          )}
          <TextField label="Email" name="email" type="email" value={form.email} onChange={set} required fullWidth />
          <TextField
            label="Password" name="password" type={showPass ? 'text' : 'password'} value={form.password} onChange={set} required fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPass(!showPass)} edge="end" size="small">
                    {showPass ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          {tab === 1 && (
            <TextField label="Currency (e.g. USD, INR, EUR)" name="currency" value={form.currency} onChange={set} fullWidth />
          )}
          <Button type="submit" variant="contained" size="large" disabled={loading} fullWidth sx={{ mt: 1 }}>
            {loading ? <CircularProgress size={22} color="inherit" /> : tab === 0 ? 'Sign In' : 'Create Account'}
          </Button>
        </Box>
      </Card>
    </Box>
  );
}
