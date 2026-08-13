import { useEffect, useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import Skeleton from '@mui/material/Skeleton';
import LinearProgress from '@mui/material/LinearProgress';
import Paper from '@mui/material/Paper';
import SensorsRoundedIcon from '@mui/icons-material/SensorsRounded';
import LocalParkingRoundedIcon from '@mui/icons-material/LocalParkingRounded';
import DirectionsCarFilledRoundedIcon from '@mui/icons-material/DirectionsCarFilledRounded';
import DonutSmallRoundedIcon from '@mui/icons-material/DonutSmallRounded';
import PlazaCard from './components/PlazaCard';
import StatTile from './components/StatTile';
import PrediccionChart from './components/PrediccionChart';
import { colors } from './theme';

const INTERVALO_MS = 5000;

export default function App() {
  const [estado, setEstado] = useState(null); // respuesta de /api/plazas
  const [prediccion, setPrediccion] = useState(null); // datos ya mapeados para la gráfica
  const [error, setError] = useState(null);
  const [ultimaActualizacion, setUltimaActualizacion] = useState(null);

  const cargarPlazas = useCallback(async () => {
    try {
      const res = await fetch('/api/plazas');
      if (!res.ok) {
        const cuerpo = await res.json().catch(() => ({}));
        throw new Error(cuerpo.error || `Error ${res.status} del backend`);
      }
      setEstado(await res.json());
      setError(null);
      setUltimaActualizacion(new Date());
    } catch (e) {
      setError(e.message === 'Failed to fetch' ? 'No se pudo conectar con el backend' : e.message);
    }
  }, []);

  const cargarPrediccion = useCallback(async () => {
    try {
      const res = await fetch('/api/prediccion');
      if (!res.ok) return;
      const json = await res.json();
      setPrediccion(
        (json.prediccion || []).map((p) => ({
          etiqueta: p.etiqueta,
          ocupacion: p.ocupacion_promedio_pct,
          muestras: p.muestras,
        }))
      );
    } catch {
      /* la gráfica simplemente espera al siguiente intento */
    }
  }, []);

  useEffect(() => {
    cargarPlazas();
    cargarPrediccion();
    const timerPlazas = setInterval(cargarPlazas, INTERVALO_MS);
    const timerPrediccion = setInterval(cargarPrediccion, 60_000); // la curva cambia lento
    return () => {
      clearInterval(timerPlazas);
      clearInterval(timerPrediccion);
    };
  }, [cargarPlazas, cargarPrediccion]);

  const plazas = estado?.plazas || [];
  const total = estado?.total ?? 5;
  const ocupadas = estado?.ocupadas ?? 0;
  const libres = estado?.libres ?? 0;
  const pctOcupacion = estado ? Math.round((ocupadas / total) * 100) : 0;
  const conectado = !error && estado != null;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      {/* ── Encabezado ─────────────────────────────────────────── */}
      <Box
        component="header"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '14px',
              display: 'grid',
              placeItems: 'center',
              color: '#fff',
              background: `linear-gradient(135deg, ${colors.series}, #1c5cab)`,
              boxShadow: '0 6px 18px rgba(57,135,229,0.35)',
            }}
          >
            <LocalParkingRoundedIcon />
          </Box>
          <Box>
            <Typography variant="h1">ParkSense</Typography>
            <Typography variant="caption" sx={{ color: colors.inkMuted }}>
              Monitoreo IoT de parqueadero · 5 plazas · ESP32 + MQTT + Firebase
            </Typography>
          </Box>
        </Box>

        <Chip
          icon={<SensorsRoundedIcon sx={{ fontSize: 16 }} />}
          label={conectado ? 'EN VIVO · cada 5 s' : 'SIN CONEXIÓN'}
          size="small"
          sx={{
            color: conectado ? colors.libre : colors.ocupado,
            bgcolor: conectado ? colors.libreSoft : colors.ocupadoSoft,
            '& .MuiChip-icon': { color: 'inherit' },
          }}
        />
      </Box>

      {error && (
        <Alert severity="warning" variant="outlined" sx={{ mb: 3 }}>
          {error}. Verifica que el backend esté corriendo en el puerto 3000 (npm start en
          /backend). El tablero reintenta automáticamente cada 5 segundos.
        </Alert>
      )}

      {/* ── Indicadores rápidos ────────────────────────────────── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
          gap: 2,
          mb: 2,
        }}
      >
        <StatTile
          etiqueta="Plazas libres"
          valor={estado ? libres : '—'}
          sufijo={`/ ${total}`}
          color={colors.libre}
          Icono={LocalParkingRoundedIcon}
        />
        <StatTile
          etiqueta="Plazas ocupadas"
          valor={estado ? ocupadas : '—'}
          sufijo={`/ ${total}`}
          color={colors.ocupado}
          Icono={DirectionsCarFilledRoundedIcon}
        />
        <StatTile
          etiqueta="Ocupación actual"
          valor={estado ? pctOcupacion : '—'}
          sufijo="%"
          color={colors.series}
          Icono={DonutSmallRoundedIcon}
        />
        <Paper elevation={0} sx={{ p: 2, animation: 'fadeUp 420ms ease both' }}>
          <Typography variant="caption" sx={{ color: colors.inkMuted }}>
            Nivel de ocupación
          </Typography>
          <LinearProgress
            variant="determinate"
            value={pctOcupacion}
            sx={{
              mt: 1.25,
              height: 10,
              borderRadius: 5,
              bgcolor: colors.grid,
              '& .MuiLinearProgress-bar': {
                borderRadius: 5,
                background:
                  pctOcupacion >= 80
                    ? colors.ocupado
                    : `linear-gradient(90deg, ${colors.libre}, ${colors.series})`,
              },
            }}
          />
          <Typography variant="caption" sx={{ color: colors.inkMuted, mt: 0.75, display: 'block' }}>
            {ultimaActualizacion
              ? `Actualizado ${ultimaActualizacion.toLocaleTimeString('es-CO')}`
              : 'Esperando datos…'}
          </Typography>
        </Paper>
      </Box>

      {/* ── Tarjetas de plazas ─────────────────────────────────── */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(3, 1fr)', md: 'repeat(5, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        {estado
          ? plazas.map((p, i) => <PlazaCard key={p.plaza} plaza={p} index={i} />)
          : Array.from({ length: 5 }, (_, i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={210}
                sx={{ borderRadius: '14px', bgcolor: colors.surface }}
              />
            ))}
      </Box>

      {/* ── Gráfica de predicción ──────────────────────────────── */}
      {prediccion ? (
        <PrediccionChart datos={prediccion} />
      ) : (
        <Skeleton variant="rounded" height={380} sx={{ borderRadius: '14px', bgcolor: colors.surface }} />
      )}

      <Typography
        variant="caption"
        component="footer"
        sx={{ display: 'block', textAlign: 'center', color: colors.inkMuted, mt: 4 }}
      >
        ParkSense · Proyecto IoT — sensores ultrasónicos ESP32 → MQTT (HiveMQ) → Firebase RTDB →
        Express → React
      </Typography>
    </Container>
  );
}
