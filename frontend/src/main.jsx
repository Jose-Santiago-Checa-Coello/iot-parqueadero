import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import GlobalStyles from '@mui/material/GlobalStyles';
import theme, { colors } from './theme';
import App from './App';

const globalStyles = (
  <GlobalStyles
    styles={{
      body: {
        // Fondo con un leve resplandor radial para que la página no sea un negro plano
        background: `radial-gradient(1100px 500px at 15% -10%, rgba(57,135,229,0.12), transparent 60%),
                     radial-gradient(900px 420px at 90% 0%, rgba(12,163,12,0.06), transparent 55%),
                     ${colors.page}`,
        minHeight: '100vh',
      },
      '@keyframes pulseDot': {
        '0%': { boxShadow: '0 0 0 0 rgba(12,163,12,0.45)' },
        '70%': { boxShadow: '0 0 0 9px rgba(12,163,12,0)' },
        '100%': { boxShadow: '0 0 0 0 rgba(12,163,12,0)' },
      },
      '@keyframes fadeUp': {
        from: { opacity: 0, transform: 'translateY(8px)' },
        to: { opacity: 1, transform: 'translateY(0)' },
      },
    }}
  />
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {globalStyles}
      <App />
    </ThemeProvider>
  </React.StrictMode>
);
