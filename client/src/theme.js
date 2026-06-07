import { createTheme, responsiveFontSizes } from '@mui/material/styles';

const baseTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0b4ea2',
      light: '#2f70c4',
      dark: '#06356f',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#007f5f',
      light: '#25a579',
      dark: '#005640',
      contrastText: '#ffffff',
    },
    warning: {
      main: '#b7791f',
      contrastText: '#111827',
    },
    error: {
      main: '#b42318',
      contrastText: '#ffffff',
    },
    success: {
      main: '#067647',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f4f7fb',
      paper: '#ffffff',
    },
    text: {
      primary: '#111827',
      secondary: '#4b5563',
    },
    divider: '#d9e2ef',
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 800, letterSpacing: 0 },
    h2: { fontWeight: 800, letterSpacing: 0 },
    h3: { fontWeight: 800, letterSpacing: 0 },
    h4: { fontWeight: 800, letterSpacing: 0 },
    h5: { fontWeight: 760, letterSpacing: 0 },
    h6: { fontWeight: 760, letterSpacing: 0 },
    button: { fontWeight: 700, textTransform: 'none', letterSpacing: 0 },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: '1px solid #d9e2ef',
          boxShadow: '0 16px 40px rgba(15, 23, 42, 0.06)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 8,
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: '1px solid #d9e2ef',
          background: '#ffffff',
        },
        columnHeaders: {
          backgroundColor: '#edf4ff',
          color: '#102a43',
          fontWeight: 800,
        },
      },
    },
  },
});

const theme = responsiveFontSizes(baseTheme);

export default theme;
