import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import DirectionsCarFilledRoundedIcon from '@mui/icons-material/DirectionsCarFilledRounded';
import LocalParkingRoundedIcon from '@mui/icons-material/LocalParkingRounded';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import { colors } from '../theme';

function tiempoRelativo(iso) {
  if (!iso) return 'sin datos';
  const seg = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (seg < 60) return `hace ${seg} s`;
  const min = Math.round(seg / 60);
  if (min < 60) return `hace ${min} min`;
  return `hace ${Math.round(min / 60)} h`;
}

const ESTADOS = {
  libre: {
    etiqueta: 'LIBRE',
    color: colors.libre,
    fondo: colors.libreSoft,
    Icono: LocalParkingRoundedIcon,
  },
  ocupado: {
    etiqueta: 'OCUPADO',
    color: colors.ocupado,
    fondo: colors.ocupadoSoft,
    Icono: DirectionsCarFilledRoundedIcon,
  },
  desconocido: {
    etiqueta: 'SIN SEÑAL',
    color: colors.desconocido,
    fondo: 'rgba(137,135,129,0.12)',
    Icono: HelpOutlineRoundedIcon,
  },
};

export default function PlazaCard({ plaza, index }) {
  const clave =
    plaza.ocupado === true ? 'ocupado' : plaza.ocupado === false ? 'libre' : 'desconocido';
  const estado = ESTADOS[clave];
  const { Icono } = estado;

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        p: 2.25,
        display: 'flex',
        flexDirection: 'column',
        gap: 1.25,
        animation: 'fadeUp 420ms ease both',
        animationDelay: `${index * 60}ms`,
        transition: 'transform 180ms ease, border-color 180ms ease',
        '&:hover': { transform: 'translateY(-3px)', borderColor: estado.color },
        // Franja superior que indica el estado con color (además del texto e ícono)
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: estado.color,
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700, letterSpacing: '0.08em' }}>
          PLAZA {plaza.plaza}
        </Typography>
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            bgcolor: estado.color,
            animation: clave === 'libre' ? 'pulseDot 2s infinite' : 'none',
          }}
        />
      </Box>

      <Box
        sx={{
          alignSelf: 'center',
          width: 74,
          height: 74,
          borderRadius: '22px',
          display: 'grid',
          placeItems: 'center',
          bgcolor: estado.fondo,
          color: estado.color,
        }}
      >
        <Icono sx={{ fontSize: 40 }} />
      </Box>

      <Chip
        label={estado.etiqueta}
        size="small"
        sx={{
          alignSelf: 'center',
          bgcolor: estado.fondo,
          color: estado.color,
          letterSpacing: '0.06em',
        }}
      />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Tooltip title="Distancia medida por el sensor ultrasónico">
          <Typography variant="caption" sx={{ color: colors.inkMuted }}>
            {plaza.distancia != null ? `${plaza.distancia} cm` : '— cm'}
          </Typography>
        </Tooltip>
        <Typography variant="caption" sx={{ color: colors.inkMuted }}>
          {tiempoRelativo(plaza.actualizado)}
        </Typography>
      </Box>
    </Paper>
  );
}
