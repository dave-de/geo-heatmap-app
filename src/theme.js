import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: { main: '#10b981', light: '#d1fae5', dark: '#047857', contrastText: '#fff' },
    secondary: { main: '#3b82f6', light: '#dbeafe', dark: '#1d4ed8' },
    error: { main: '#ef4444', light: '#fee2e2' },
    warning: { main: '#f59e0b', light: '#fef3c7' },
    info: { main: '#3b82f6', light: '#dbeafe' },
    success: { main: '#10b981', light: '#d1fae5' },
    background: { default: '#f8fafc', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#64748b' },
    divider: '#e2e8f0',
  },
  typography: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    h1: { fontWeight: 700, letterSpacing: '-0.5px' },
    h2: { fontWeight: 700, letterSpacing: '-0.5px' },
    h3: { fontWeight: 700, letterSpacing: '-0.3px' },
    h6: { fontWeight: 700, fontSize: '1.15rem', letterSpacing: '-0.3px' },
    subtitle1: { fontWeight: 500, color: '#64748b' },
    subtitle2: { fontWeight: 500, color: '#64748b', fontSize: '0.82rem' },
    body2: { fontSize: '0.85rem' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, padding: '8px 20px', fontSize: '0.88rem' },
        containedPrimary: {
          background: 'linear-gradient(135deg, #10b981, #059669)',
          boxShadow: '0 2px 8px rgba(16,185,129,0.3)',
          '&:hover': { boxShadow: '0 4px 14px rgba(16,185,129,0.4)' },
        },
      },
    },
    MuiTextField: {
      defaultProps: { size: 'small', fullWidth: true },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 8, fontSize: '0.85rem' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 600, fontSize: '0.78rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px', backgroundColor: '#f1f5f9' },
        body: { fontSize: '0.85rem' },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: { opacity: 0.55, '&:hover': { opacity: 1 } },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, fontSize: '0.72rem', height: 24 },
      },
    },
  },
});

export default theme;
