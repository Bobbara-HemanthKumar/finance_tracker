import React from 'react';
import { Card, Box, Typography, Skeleton, useTheme, alpha } from '@mui/material';
import { TrendingUp, TrendingDown } from '@mui/icons-material';

export default function StatCard({ title, value, subtitle, icon, color, trend, loading }) {
  const theme = useTheme();
  const c = color || theme.palette.primary.main;

  return (
    <Card sx={{ p: 2.5, position: 'relative', overflow: 'hidden' }}>
      {/* Glow */}
      <Box sx={{
        position: 'absolute', top: -24, right: -24,
        width: 110, height: 110, borderRadius: '50%',
        background: c, opacity: theme.palette.mode === 'dark' ? 0.1 : 0.07,
        filter: 'blur(24px)',
      }} />

      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="caption" color="text.secondary" fontWeight={600}
            sx={{ textTransform: 'uppercase', letterSpacing: 1 }}>
            {title}
          </Typography>
          {loading ? (
            <Skeleton variant="text" width={130} height={42} sx={{ mt: 0.5 }} />
          ) : (
            <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, color: c }}>
              {value}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
          )}
        </Box>
        <Box sx={{ p: 1.2, borderRadius: 3, background: alpha(c, 0.15), color: c, display: 'flex' }}>
          {icon}
        </Box>
      </Box>

      {trend !== undefined && (
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 1.5, gap: 0.5 }}>
          {trend >= 0
            ? <TrendingUp sx={{ fontSize: 16, color: theme.palette.success.main }} />
            : <TrendingDown sx={{ fontSize: 16, color: theme.palette.error.main }} />
          }
          <Typography variant="caption" sx={{ color: trend >= 0 ? theme.palette.success.main : theme.palette.error.main, fontWeight: 600 }}>
            {Math.abs(trend)}% vs last month
          </Typography>
        </Box>
      )}
    </Card>
  );
}
