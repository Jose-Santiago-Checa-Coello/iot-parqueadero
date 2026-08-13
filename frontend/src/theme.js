import { createTheme } from '@mui/material/styles';

// Paleta validada para superficie oscura (dataviz reference palette):
// serie principal azul #3987e5, estados reservados: libre #0ca30c / ocupado #d03b3b.
export const colors = {
  page: '#0d0d0d',
  surface: '#1a1a19',
  surfaceRaised: '#222221',
  border: 'rgba(255,255,255,0.10)',
  inkPrimary: '#ffffff',
  inkSecondary: '#c3c2b7',
  inkMuted: '#898781',
  grid: '#2c2c2a',
  axis: '#383835',
  series: '#3987e5',
  seriesSoft: 'rgba(57,135,229,0.16)',
  libre: '#0ca30c',
  libreSoft: 'rgba(12,163,12,0.14)',
  ocupado: '#d03b3b',
  ocupadoSoft: 'rgba(208,59,59,0.14)',
  desconocido: '#898781',
};

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: colors.page, paper: colors.surface },
    primary: { main: colors.series },
    success: { main: colors.libre },
    error: { main: colors.ocupado },
    text: { primary: colors.inkPrimary, secondary: colors.inkSecondary },
    divider: colors.border,
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif',
    h1: { fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.01em' },
    h2: { fontSize: '1.05rem', fontWeight: 600 },
    subtitle2: { color: colors.inkMuted },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${colors.border}`,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  },
});

export default theme;
