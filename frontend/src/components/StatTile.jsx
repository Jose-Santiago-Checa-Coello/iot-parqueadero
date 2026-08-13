import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { colors } from '../theme';

// Tarjeta pequeña de indicador: valor grande + etiqueta, con un acento de color.
export default function StatTile({ etiqueta, valor, sufijo, color = colors.series, Icono }) {
  return (
    <Paper
      elevation={0}
      sx={{
        p: 2,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        animation: 'fadeUp 420ms ease both',
      }}
    >
      {Icono && (
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '12px',
            display: 'grid',
            placeItems: 'center',
            color,
            bgcolor: `${color}22`,
            flexShrink: 0,
          }}
        >
          <Icono fontSize="small" />
        </Box>
      )}
      <Box>
        <Typography sx={{ fontSize: '1.5rem', fontWeight: 700, lineHeight: 1.1 }}>
          {valor}
          {sufijo && (
            <Typography component="span" sx={{ fontSize: '0.85rem', color: colors.inkMuted, ml: 0.5 }}>
              {sufijo}
            </Typography>
          )}
        </Typography>
        <Typography variant="caption" sx={{ color: colors.inkMuted }}>
          {etiqueta}
        </Typography>
      </Box>
    </Paper>
  );
}
