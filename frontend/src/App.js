import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './components/AuthPage';
import AppLayout from './components/common/AppLayout';
import Dashboard from './components/dashboard/Dashboard';
import Transactions from './components/transactions/Transactions';
import Budgets from './components/budgets/Budgets';
import Analytics from './components/analytics/Analytics';
import Settings from './components/settings/Settings';
import Categories from './components/categories/Categories';
import useAlerts from './hooks/useAlerts';
import { Box, CircularProgress } from '@mui/material';

function ProtectedRoutes() {
  const { user, loading } = useAuth();
  const alerts = useAlerts();

  if (loading) {
    return (
      <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <AppLayout alerts={alerts}>
      <Routes>
        <Route path="/"             element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budgets"      element={<Budgets />} />
        <Route path="/categories"   element={<Categories />} />
        <Route path="/analytics"    element={<Analytics />} />
        <Route path="/settings"     element={<Settings />} />
        <Route path="*"             element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return (
    <Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
      <CircularProgress />
    </Box>
  );
  if (user) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AppThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<PublicRoute><AuthPage /></PublicRoute>} />
            <Route path="/*"     element={<ProtectedRoutes />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppThemeProvider>
  );
}
