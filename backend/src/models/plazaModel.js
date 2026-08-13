// Modelo de acceso a datos de plazas en Firebase Realtime Database.
// Estructura:
//   /estado_actual/plaza_N  -> { plaza, ocupado, distancia, actualizado }
//   /historico/plaza_N/<id> -> { ocupado, distancia, timestamp }
const { db } = require('../config/firebase');

const NUM_PLAZAS = 5;

function requireDb() {
  if (!db) {
    const err = new Error('Base de datos no disponible: falta serviceAccountKey.json');
    err.status = 503;
    throw err;
  }
  return db;
}

// Sobrescribe el estado actual de una plaza
async function setEstadoActual(plaza, data) {
  return requireDb()
    .ref(`estado_actual/plaza_${plaza}`)
    .set({
      plaza,
      ocupado: data.ocupado,
      distancia: data.distancia ?? null,
      actualizado: new Date().toISOString(),
    });
}

// Agrega un registro al histórico de una plaza
async function pushHistorico(plaza, data) {
  return requireDb()
    .ref(`historico/plaza_${plaza}`)
    .push({
      ocupado: data.ocupado,
      distancia: data.distancia ?? null,
      timestamp: Date.now(),
      fecha: new Date().toISOString(),
    });
}

// Estado actual de las 5 plazas
async function getEstadoActual() {
  const snap = await requireDb().ref('estado_actual').once('value');
  const val = snap.val() || {};
  const plazas = [];
  for (let i = 1; i <= NUM_PLAZAS; i++) {
    plazas.push(
      val[`plaza_${i}`] || { plaza: i, ocupado: null, distancia: null, actualizado: null }
    );
  }
  return plazas;
}

// Histórico de una plaza
async function getHistorico(plaza) {
  const snap = await requireDb().ref(`historico/plaza_${plaza}`).once('value');
  const val = snap.val() || {};
  return Object.entries(val).map(([id, reg]) => ({ id, ...reg }));
}

// Histórico completo de todas las plazas
async function getHistoricoCompleto() {
  const snap = await requireDb().ref('historico').once('value');
  return snap.val() || {};
}

module.exports = {
  NUM_PLAZAS,
  setEstadoActual,
  pushHistorico,
  getEstadoActual,
  getHistorico,
  getHistoricoCompleto,
};
