import React, { useState } from 'react';
import {
  Box, Card, Typography, TextField, Button, Grid,
  Divider, Alert, CircularProgress, MenuItem, Avatar,
  Switch, FormControlLabel, useTheme, alpha,
} from '@mui/material';
import { LightMode, DarkMode } from '@mui/icons-material';
import { authAPI } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';

const CURRENCIES = ['USD','EUR','GBP','INR','JPY','CAD','AUD','SGD','AED','BRL'];

export default function Settings() {
  const { user, updateUser }       = useAuth();
  const { mode, toggleTheme }      = useThemeMode();
  const theme                      = useTheme();
  const isDark                     = mode === 'dark';
  const [profile, setProfile]      = useState({
    name: user?.name || '', currency: user?.currency || 'USD',
    monthlyIncome: user?.monthlyIncome || '', alertThreshold: user?.alertThreshold || 80,
  });
  const [passwords, setPasswords]  = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileMsg, setProfileMsg] = useState(null);
  const [passMsg, setPassMsg]       = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass]       = useState(false);

  const setP  = (e) => setProfile((f) => ({ ...f, [e.target.name]: e.target.value }));
  const setPw = (e) => setPasswords((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleProfileSave = async () => {
    setSavingProfile(true); setProfileMsg(null);
    try {
      const res = await authAPI.updateProfile(profile);
      updateUser(res.data.user);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (e) {
      setProfileMsg({ type: 'error', text: e.response?.data?.error || 'Failed to update profile' });
    } finally { setSavingProfile(false); }
  };

  const handlePasswordChange = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPassMsg({ type: 'error', text: 'New passwords do not match' }); return;
    }
    if (passwords.newPassword.length < 6) {
      setPassMsg({ type: 'error', text: 'Password must be at least 6 characters' }); return;
    }
    setSavingPass(true); setPassMsg(null);
    try {
      await authAPI.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPassMsg({ type: 'success', text: 'Password changed successfully!' });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      setPassMsg({ type: 'error', text: e.response?.data?.error || 'Failed to change password' });
    } finally { setSavingPass(false); }
  };

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={700} color="text.primary">Settings</Typography>
        <Typography color="text.secondary">Manage your account and preferences</Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* Profile */}
        <Grid item xs={12} md={8}>
          <Card sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Avatar sx={{ width: 64, height: 64, fontSize: 26, fontWeight: 700 }}>
                {user?.name?.[0]?.toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="h6" fontWeight={600} color="text.primary">{user?.name}</Typography>
                <Typography color="text.secondary" fontSize={14}>{user?.email}</Typography>
              </Box>
            </Box>

            <Typography variant="subtitle1" fontWeight={600} mb={2} color="text.primary">Profile Information</Typography>
            {profileMsg && <Alert severity={profileMsg.type} sx={{ mb: 2 }}>{profileMsg.text}</Alert>}

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField label="Full Name" name="name" value={profile.name} onChange={setP} fullWidth required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select label="Currency" name="currency" value={profile.currency} onChange={setP} fullWidth>
                  {CURRENCIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Monthly Income" name="monthlyIncome" type="number" value={profile.monthlyIncome} onChange={setP} fullWidth
                  helperText="Used to calculate your savings rate" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Default Alert Threshold (%)" name="alertThreshold" type="number" value={profile.alertThreshold} onChange={setP} fullWidth
                  inputProps={{ min: 1, max: 100 }} helperText="Alert when budget reaches this %" />
              </Grid>
            </Grid>

            <Button variant="contained" onClick={handleProfileSave} disabled={savingProfile} sx={{ mt: 2.5 }}>
              {savingProfile ? <CircularProgress size={18} color="inherit" /> : 'Save Changes'}
            </Button>
          </Card>
        </Grid>

        {/* Right column */}
        <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Theme toggle card */}
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={2} color="text.primary">Appearance</Typography>
            <Box sx={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              p: 2, borderRadius: 3,
              background: isDark ? alpha(theme.palette.primary.main, 0.1) : alpha(theme.palette.primary.main, 0.06),
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ p: 1, borderRadius: 2, bgcolor: isDark ? 'rgba(251,191,36,0.15)' : 'rgba(97,85,232,0.12)' }}>
                  {isDark
                    ? <DarkMode sx={{ color: '#fbbf24', fontSize: 22 }} />
                    : <LightMode sx={{ color: '#7c6ff7', fontSize: 22 }} />
                  }
                </Box>
                <Box>
                  <Typography fontSize={14} fontWeight={600} color="text.primary">
                    {isDark ? 'Dark Mode' : 'Light Mode'}
                  </Typography>
                  <Typography fontSize={12} color="text.secondary">
                    {isDark ? 'Easy on the eyes' : 'Clean and bright'}
                  </Typography>
                </Box>
              </Box>
              <Switch
                checked={isDark}
                onChange={toggleTheme}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: '#7c6ff7' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#7c6ff7' },
                }}
              />
            </Box>

            <Box sx={{ display: 'flex', gap: 1.5, mt: 2 }}>
              {/* Dark preview swatch */}
              <Box onClick={() => mode !== 'dark' && toggleTheme()}
                sx={{
                  flex: 1, p: 1.5, borderRadius: 2, cursor: 'pointer',
                  background: 'linear-gradient(135deg, #0d0d1a, #16162a)',
                  border: isDark ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
                  transition: 'border 0.2s',
                  display: 'flex', alignItems: 'center', gap: 1,
                }}>
                <DarkMode sx={{ fontSize: 16, color: '#a89ef9' }} />
                <Typography fontSize={12} fontWeight={600} sx={{ color: '#a89ef9' }}>Dark</Typography>
              </Box>
              {/* Light preview swatch */}
              <Box onClick={() => mode !== 'light' && toggleTheme()}
                sx={{
                  flex: 1, p: 1.5, borderRadius: 2, cursor: 'pointer',
                  background: 'linear-gradient(135deg, #eef0ff, #ffffff)',
                  border: !isDark ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
                  transition: 'border 0.2s',
                  display: 'flex', alignItems: 'center', gap: 1,
                }}>
                <LightMode sx={{ fontSize: 16, color: '#6155e8' }} />
                <Typography fontSize={12} fontWeight={600} sx={{ color: '#6155e8' }}>Light</Typography>
              </Box>
            </Box>
          </Card>

          {/* Password */}
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={2} color="text.primary">Change Password</Typography>
            {passMsg && <Alert severity={passMsg.type} sx={{ mb: 2 }}>{passMsg.text}</Alert>}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField label="Current Password" name="currentPassword" type="password" value={passwords.currentPassword} onChange={setPw} fullWidth />
              <TextField label="New Password" name="newPassword" type="password" value={passwords.newPassword} onChange={setPw} fullWidth />
              <TextField label="Confirm New Password" name="confirmPassword" type="password" value={passwords.confirmPassword} onChange={setPw} fullWidth />
              <Button variant="outlined" onClick={handlePasswordChange} disabled={savingPass}>
                {savingPass ? <CircularProgress size={18} color="inherit" /> : 'Update Password'}
              </Button>
            </Box>
          </Card>
        </Grid>

        {/* About */}
        <Grid item xs={12}>
          <Card sx={{ p: 3 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={2} color="text.primary">About</Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={3}>
              {[
                { label: 'App Version',    value: '1.0.0' },
                { label: 'Stack',          value: 'React · MUI v5 · Node.js · PostgreSQL · Sequelize' },
                { label: 'Real-time',      value: 'Server-Sent Events + 30s polling fallback' },
                { label: 'Auth',           value: 'JWT · bcrypt (12 rounds)' },
              ].map(({ label, value }) => (
                <Grid item xs={12} sm={6} key={label}>
                  <Typography fontSize={12} color="text.secondary" fontWeight={600} textTransform="uppercase" letterSpacing={0.5}>{label}</Typography>
                  <Typography fontSize={14} mt={0.5} color="text.primary">{value}</Typography>
                </Grid>
              ))}
            </Grid>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
