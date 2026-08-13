// Controladores de las rutas REST
const plazaModel = require('../models/plazaModel');

// GET /api/plazas -> estado actual de las 5 plazas
async function getPlazas(req, res) {
  try {
    const plazas = await plazaModel.getEstadoActual();
    const ocupadas = plazas.filter((p) => p.ocupado === true).length;
    res.json({
      total: plazaModel.NUM_PLAZAS,
      ocupadas,
      libres: plazaModel.NUM_PLAZAS - ocupadas,
      plazas,
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

// GET /api/plazas/:id/historico -> histórico de una plaza
async function getHistorico(req, res) {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id) || id < 1 || id > plazaModel.NUM_PLAZAS) {
    return res.status(400).json({ error: `id debe estar entre 1 y ${plazaModel.NUM_PLAZAS}` });
  }
  try {
    const registros = await plazaModel.getHistorico(id);
    res.json({ plaza: id, total_registros: registros.length, registros });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

// GET /api/prediccion -> % de ocupación promedio por hora del día (0-23),
// calculado con promedios simples sobre todo el histórico.
async function getPrediccion(req, res) {
  try {
    const historico = await plazaModel.getHistoricoCompleto();

    // Acumular por hora: suma de "ocupado" y conteo de registros
    const suma = new Array(24).fill(0);
    const conteo = new Array(24).fill(0);

    for (const plazaKey of Object.keys(historico)) {
      const registros = historico[plazaKey] || {};
      for (const id of Object.keys(registros)) {
        const reg = registros[id];
        if (!reg || typeof reg.timestamp !== 'number') continue;
        const hora = new Date(reg.timestamp).getHours();
        suma[hora] += reg.ocupado ? 1 : 0;
        conteo[hora] += 1;
      }
    }

    const prediccion = [];
    for (let h = 0; h < 24; h++) {
      prediccion.push({
        hora: h,
        etiqueta: `${String(h).padStart(2, '0')}:00`,
        muestras: conteo[h],
        ocupacion_promedio_pct:
          conteo[h] > 0 ? Math.round((suma[h] / conteo[h]) * 10000) / 100 : null,
      });
    }

    res.json({
      descripcion: '% de ocupación promedio por hora del día (promedio simple del histórico)',
      prediccion,
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
}

module.exports = { getPlazas, getHistorico, getPrediccion };
