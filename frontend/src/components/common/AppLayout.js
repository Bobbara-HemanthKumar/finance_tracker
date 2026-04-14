import React, { useState } from 'react';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, IconButton, Tooltip, Chip, useMediaQuery, useTheme, alpha,
} from '@mui/material';
import {
  Dashboard, Receipt, AccountBalanceWallet, BarChart,
  Settings, Logout, Menu as MenuIcon, ChevronLeft,
  LightMode, DarkMode, Category as CategoryIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useThemeMode } from '../../context/ThemeContext';

const DRAWER_WIDTH = 248;
const MINI_WIDTH = 70;

const navItems = [
  { label: 'Dashboard',    icon: <Dashboard />,            path: '/' },
  { label: 'Transactions', icon: <Receipt />,              path: '/transactions' },
  { label: 'Budgets',      icon: <AccountBalanceWallet />, path: '/budgets' },
  { label: 'Categories',   icon: <CategoryIcon />,         path: '/categories' },
  { label: 'Analytics',    icon: <BarChart />,             path: '/analytics' },
  { label: 'Settings',     icon: <Settings />,             path: '/settings' },
];

export default function AppLayout({ children, alerts = [] }) {
  const [collapsed, setCollapsed]   = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout }            = useAuth();
  const { mode, toggleTheme }       = useThemeMode();
  const navigate                    = useNavigate();
  const location                    = useLocation();
  const theme                       = useTheme();
  const isMobile                    = useMediaQuery(theme.breakpoints.down('md'));
  const isDark                      = mode === 'dark';

  const drawerWidth = collapsed && !isMobile ? MINI_WIDTH : DRAWER_WIDTH;

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 1.5 }}>
      {/* ── Logo / header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1, mb: 2 }}>
        {(!collapsed || isMobile) && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{
              width: 34, height: 34, borderRadius: '11px',
              background: 'linear-gradient(135deg, #7c6ff7, #34d399)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(124,111,247,0.4)',
            }}>
              <AccountBalanceWallet sx={{ fontSize: 18, color: '#fff' }} />
            </Box>
            <Typography fontWeight={800} fontSize={15} color="text.primary">
              Finance<span style={{ color: theme.palette.primary.main }}>Tracker</span>
            </Typography>
          </Box>
        )}
        {collapsed && !isMobile && (
          <Box sx={{
            width: 34, height: 34, borderRadius: '11px',
            background: 'linear-gradient(135deg, #7c6ff7, #34d399)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto',
          }}>
            <AccountBalanceWallet sx={{ fontSize: 18, color: '#fff' }} />
          </Box>
        )}
        {!isMobile && !collapsed && (
          <IconButton onClick={() => setCollapsed(true)} size="small" sx={{ color: 'text.secondary' }}>
            <ChevronLeft fontSize="small" />
          </IconButton>
        )}
        {!isMobile && collapsed && (
          <Box /> /* placeholder — logo is centered above */
        )}
      </Box>

      {/* ── Nav items ── */}
      <List sx={{ flex: 1, px: 0 }}>
        {navItems.map((item) => {
          const active = location.pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={collapsed && !isMobile ? item.label : ''} placement="right" arrow>
                <ListItemButton
                  onClick={() => { navigate(item.path); isMobile && setMobileOpen(false); }}
                  sx={{
                    borderRadius: 3,
                    minHeight: 46,
                    justifyContent: collapsed && !isMobile ? 'center' : 'flex-start',
                    px: collapsed && !isMobile ? 1.5 : 2,
                    background: active
                      ? alpha(theme.palette.primary.main, isDark ? 0.2 : 0.1)
                      : 'transparent',
                    border: active
                      ? `1px solid ${alpha(theme.palette.primary.main, isDark ? 0.35 : 0.25)}`
                      : '1px solid transparent',
                    color: active ? theme.palette.primary.light : theme.palette.text.secondary,
                    '&:hover': {
                      background: alpha(theme.palette.primary.main, isDark ? 0.1 : 0.06),
                      color: theme.palette.text.primary,
                    },
                    transition: 'all 0.18s',
                  }}
                >
                  <ListItemIcon sx={{
                    minWidth: collapsed && !isMobile ? 0 : 36,
                    color: 'inherit',
                  }}>
                    {item.icon}
                  </ListItemIcon>
                  {(!collapsed || isMobile) && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontSize: 14, fontWeight: active ? 700 : 400 }}
                    />
                  )}
                  {(!collapsed || isMobile) && item.label === 'Budgets' && alerts.length > 0 && (
                    <Chip
                      label={alerts.length}
                      size="small"
                      color="error"
                      sx={{ height: 20, fontSize: 11, minWidth: 20 }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      {/* ── Theme toggle ── */}
      <Box sx={{
        mx: 1, mb: 1,
        p: collapsed && !isMobile ? 0.5 : 1,
        borderRadius: 3,
        background: alpha(theme.palette.primary.main, isDark ? 0.08 : 0.06),
        border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed && !isMobile ? 'center' : 'space-between',
        gap: 1,
      }}>
        {(!collapsed || isMobile) && (
          <Typography fontSize={12} fontWeight={600} color="text.secondary">
            {isDark ? '🌙 Dark mode' : '☀️ Light mode'}
          </Typography>
        )}
        <Tooltip title={isDark ? 'Switch to Light' : 'Switch to Dark'} placement="right" arrow>
          <IconButton
            onClick={toggleTheme}
            size="small"
            sx={{
              color: isDark ? '#fbbf24' : '#7c6ff7',
              background: isDark ? 'rgba(251,191,36,0.15)' : 'rgba(97,85,232,0.12)',
              '&:hover': {
                background: isDark ? 'rgba(251,191,36,0.28)' : 'rgba(97,85,232,0.22)',
                transform: 'rotate(20deg)',
              },
              transition: 'all 0.25s',
            }}
          >
            {isDark ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── User footer ── */}
      <Box sx={{ borderTop: `1px solid ${theme.palette.divider}`, pt: 1.5, mt: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1 }}>
          <Avatar sx={{ width: 34, height: 34, fontSize: 14, fontWeight: 700 }}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          {(!collapsed || isMobile) && (
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography fontSize={13} fontWeight={600} noWrap color="text.primary">{user?.name}</Typography>
              <Typography fontSize={11} color="text.secondary" noWrap>{user?.email}</Typography>
            </Box>
          )}
          <Tooltip title="Logout" placement="right" arrow>
            <IconButton size="small" onClick={logout} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}>
              <Logout fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default', transition: 'background 0.35s' }}>
      {/* Mobile hamburger */}
      {isMobile && (
        <IconButton
          onClick={() => setMobileOpen(true)}
          sx={{
            position: 'fixed', top: 12, left: 12, zIndex: 1300,
            bgcolor: 'background.paper',
            border: `1px solid ${theme.palette.divider}`,
            boxShadow: '0 2px 12px rgba(0,0,0,0.15)',
          }}
        >
          <MenuIcon />
        </IconButton>
      )}

      {/* Collapsed expand button */}
      {collapsed && !isMobile && (
        <Tooltip title="Expand sidebar" placement="right" arrow>
          <IconButton
            onClick={() => setCollapsed(false)}
            sx={{
              position: 'fixed', top: 16, left: MINI_WIDTH + 8, zIndex: 1200,
              bgcolor: 'background.paper',
              border: `1px solid ${theme.palette.divider}`,
              width: 26, height: 26,
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            }}
          >
            <MenuIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      )}

      {/* Sidebar */}
      {isMobile ? (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, border: 'none' } }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth, flexShrink: 0, transition: 'width 0.25s',
            '& .MuiDrawer-paper': { width: drawerWidth, border: 'none', transition: 'width 0.25s', overflow: 'hidden' },
          }}
        >
          {drawerContent}
        </Drawer>
      )}

      {/* Main content */}
      <Box
        component="main"
        sx={{
          flex: 1, minWidth: 0,
          p: { xs: 2, md: 3 },
          pt: { xs: 7, md: 3 },
          transition: 'background 0.35s',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
