import { createTheme } from '@mui/material/styles';

const shape = { borderRadius: 16 };
const typography = {
  fontFamily: '"DM Sans", "Inter", sans-serif',
  h1: { fontWeight: 800 }, h2: { fontWeight: 700 }, h3: { fontWeight: 700 },
  h4: { fontWeight: 600 }, h5: { fontWeight: 600 }, h6: { fontWeight: 600 },
  button: { textTransform: 'none', fontWeight: 600 },
};

function buildComponents(mode) {
  const isDark = mode === 'dark';
  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: { transition: 'background-color 0.35s ease, color 0.35s ease' },
        '::-webkit-scrollbar': { width: 6, height: 6 },
        '::-webkit-scrollbar-track': { background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)' },
        '::-webkit-scrollbar-thumb': { background: isDark ? 'rgba(255,255,255,0.15)' : 'rgba(97,85,232,0.25)', borderRadius: 4 },
        '::-webkit-scrollbar-thumb:hover': { background: isDark ? 'rgba(255,255,255,0.28)' : 'rgba(97,85,232,0.45)' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          background: isDark ? 'rgba(255,255,255,0.04)' : '#ffffff',
          border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(97,85,232,0.1)',
          boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.35)' : '0 2px 16px rgba(97,85,232,0.08)',
          backdropFilter: isDark ? 'blur(12px)' : 'none',
          transition: 'box-shadow 0.2s, background 0.35s, border 0.35s',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 12, padding: '10px 22px', transition: 'all 0.2s' },
        contained: {
          background: isDark ? 'linear-gradient(135deg, #7c6ff7, #a89ef9)' : 'linear-gradient(135deg, #6155e8, #8b80f9)',
          color: '#ffffff',
          boxShadow: isDark ? '0 4px 20px rgba(124,111,247,0.45)' : '0 4px 16px rgba(97,85,232,0.35)',
          '&:hover': { boxShadow: isDark ? '0 6px 28px rgba(124,111,247,0.65)' : '0 6px 22px rgba(97,85,232,0.5)' },
        },
        outlined: {
          borderColor: isDark ? 'rgba(124,111,247,0.4)' : 'rgba(97,85,232,0.35)',
          color: isDark ? '#a89ef9' : '#6155e8',
          '&:hover': { borderColor: isDark ? '#a89ef9' : '#6155e8', background: isDark ? 'rgba(124,111,247,0.1)' : 'rgba(97,85,232,0.06)' },
        },
        text: {
          color: isDark ? '#a89ef9' : '#6155e8',
          '&:hover': { background: isDark ? 'rgba(124,111,247,0.1)' : 'rgba(97,85,232,0.06)' },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(97,85,232,0.03)',
            transition: 'background 0.2s',
            '& fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(97,85,232,0.2)', transition: 'border-color 0.2s' },
            '&:hover fieldset': { borderColor: isDark ? 'rgba(255,255,255,0.28)' : 'rgba(97,85,232,0.45)' },
            '&.Mui-focused fieldset': { borderColor: isDark ? '#a89ef9' : '#6155e8' },
          },
          '& .MuiInputLabel-root.Mui-focused': { color: isDark ? '#a89ef9' : '#6155e8' },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: { borderRadius: 12, background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(97,85,232,0.03)' },
      },
    },
    MuiChip: { styleOverrides: { root: { borderRadius: 8, fontWeight: 500 } } },
    MuiLinearProgress: { styleOverrides: { root: { borderRadius: 8, height: 8 } } },
    MuiDialog: {
      styleOverrides: {
        paper: {
          background: isDark ? '#1c1c35' : '#ffffff',
          border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(97,85,232,0.15)',
          borderRadius: 20,
          boxShadow: isDark ? '0 24px 64px rgba(0,0,0,0.6)' : '0 24px 64px rgba(97,85,232,0.2)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: isDark ? '#16162a' : '#fafbff',
          borderRight: isDark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(97,85,232,0.1)',
          transition: 'background 0.35s',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            background: isDark ? 'rgba(124,111,247,0.08)' : 'rgba(97,85,232,0.05)',
            borderBottom: isDark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(97,85,232,0.12)',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { borderBottom: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(97,85,232,0.07)' },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: 'background 0.15s',
          '&:hover': { background: isDark ? 'rgba(124,111,247,0.05)' : 'rgba(97,85,232,0.03)' },
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: '10px !important',
          border: isDark ? '1px solid rgba(255,255,255,0.1) !important' : '1px solid rgba(97,85,232,0.2) !important',
          color: isDark ? '#9190b8' : '#5e5c8a',
          '&.Mui-selected': { background: isDark ? 'rgba(124,111,247,0.2)' : 'rgba(97,85,232,0.12)', color: isDark ? '#a89ef9' : '#6155e8' },
        },
      },
    },
    MuiAlert: { styleOverrides: { root: { borderRadius: 12 } } },
    MuiMenu: {
      styleOverrides: {
        paper: {
          background: isDark ? '#1c1c35' : '#ffffff',
          border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(97,85,232,0.15)',
          borderRadius: 12,
          boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(97,85,232,0.15)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          margin: '2px 6px',
          '&:hover': { background: isDark ? 'rgba(124,111,247,0.1)' : 'rgba(97,85,232,0.07)' },
          '&.Mui-selected': { background: isDark ? 'rgba(124,111,247,0.18)' : 'rgba(97,85,232,0.12)' },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          color: isDark ? '#9190b8' : '#5e5c8a',
          '&.Mui-selected': { color: isDark ? '#a89ef9' : '#6155e8' },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          background: isDark ? 'linear-gradient(90deg, #7c6ff7, #a89ef9)' : 'linear-gradient(90deg, #6155e8, #8b80f9)',
          borderRadius: 4, height: 3,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { background: isDark ? '#2d2d52' : '#1a1840', borderRadius: 8, fontSize: 12 },
        arrow: { color: isDark ? '#2d2d52' : '#1a1840' },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: { borderColor: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(97,85,232,0.1)' },
      },
    },
    MuiPagination: {
      styleOverrides: {
        root: {
          '& .MuiPaginationItem-root': {
            borderRadius: 8,
            color: isDark ? '#9190b8' : '#5e5c8a',
            '&.Mui-selected': { background: isDark ? 'rgba(124,111,247,0.25)' : 'rgba(97,85,232,0.15)', color: isDark ? '#a89ef9' : '#6155e8' },
          },
        },
      },
    },
  };
}

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary:    { main: '#7c6ff7', light: '#a89ef9', dark: '#5a50d4' },
    secondary:  { main: '#34d399', light: '#6ee7b7', dark: '#059669' },
    error:      { main: '#f87171' },
    warning:    { main: '#fbbf24' },
    success:    { main: '#34d399' },
    info:       { main: '#60a5fa' },
    background: { default: '#0d0d1a', paper: '#16162a' },
    text:       { primary: '#f0f0ff', secondary: '#9190b8' },
    divider:    'rgba(255,255,255,0.07)',
    action:     { hover: 'rgba(124,111,247,0.08)', selected: 'rgba(124,111,247,0.15)' },
  },
  shape, typography, components: buildComponents('dark'),
});

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary:    { main: '#6155e8', light: '#8b80f9', dark: '#4539c7' },
    secondary:  { main: '#059669', light: '#34d399', dark: '#047857' },
    error:      { main: '#dc2626' },
    warning:    { main: '#d97706' },
    success:    { main: '#059669' },
    info:       { main: '#2563eb' },
    background: { default: '#eef0ff', paper: '#ffffff' },
    text:       { primary: '#1a1840', secondary: '#5e5c8a' },
    divider:    'rgba(97,85,232,0.1)',
    action:     { hover: 'rgba(97,85,232,0.06)', selected: 'rgba(97,85,232,0.12)' },
  },
  shape, typography, components: buildComponents('light'),
});
