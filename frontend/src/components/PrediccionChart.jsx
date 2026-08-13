import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import InsightsRoundedIcon from '@mui/icons-material/InsightsRounded';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { colors } from '../theme';

function TooltipPersonalizado({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const punto = payload[0].payload;
  return (
    <Box
      sx={{
        bgcolor: colors.surfaceRaised,
        border: `1px solid ${colors.border}`,
        borderRadius: 2,
        px: 1.5,
        py: 1,
      }}
    >
      <Typography variant="caption" sx={{ color: colors.inkMuted }}>
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 700, color: colors.inkPrimary }}>
        {punto.ocupacion != null ? `${punto.ocupacion}% ocupación` : 'Sin datos'}
      </Typography>
      <Typography variant="caption" sx={{ color: colors.inkMuted }}>
        {punto.muestras} muestras
      </Typography>
    </Box>
  );
}

// Serie única: sin leyenda, el título de la tarjeta nombra la serie.
export default function PrediccionChart({ datos }) {
  const horaActual = new Date().getHours();
  const etiquetaActual = `${String(horaActual).padStart(2, '0')}:00`;

  const conDatos = datos.filter((d) => d.ocupacion != null);
  const pico = conDatos.length
    ? conDatos.reduce((a, b) => (b.ocupacion > a.ocupacion ? b : a))
    : null;

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, animation: 'fadeUp 420ms ease both' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          mb: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InsightsRoundedIcon sx={{ color: colors.series }} />
          <Box>
            <Typography variant="h2">Predicción de ocupación</Typography>
            <Typography variant="caption" sx={{ color: colors.inkMuted }}>
              Promedio histórico de ocupación (%) por hora del día
            </Typography>
          </Box>
        </Box>
        {pico && (
          <Chip
            size="small"
            label={`Hora pico: ${pico.etiqueta} · ${pico.ocupacion}%`}
            sx={{ bgcolor: colors.seriesSoft, color: colors.series }}
          />
        )}
      </Box>

      <Box sx={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <AreaChart data={datos} margin={{ top: 20, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="gradOcupacion" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={colors.series} stopOpacity={0.35} />
                <stop offset="100%" stopColor={colors.series} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="etiqueta"
              tick={{ fill: colors.inkMuted, fontSize: 11 }}
              axisLine={{ stroke: colors.axis }}
              tickLine={false}
              interval={2}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: colors.inkMuted, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<TooltipPersonalizado />} cursor={{ stroke: colors.axis }} />
            <ReferenceLine
              x={etiquetaActual}
              stroke={colors.inkMuted}
              strokeDasharray="4 4"
              label={{ value: 'ahora', fill: colors.inkMuted, fontSize: 11, position: 'top' }}
            />
            <Area
              type="monotone"
              dataKey="ocupacion"
              stroke={colors.series}
              strokeWidth={2}
              fill="url(#gradOcupacion)"
              connectNulls
              dot={{ r: 3, fill: colors.series, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: colors.series, stroke: colors.surface, strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
