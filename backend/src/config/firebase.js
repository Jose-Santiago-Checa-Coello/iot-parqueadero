// Inicialización modular de Firebase Admin
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin'); // Mantenido para el export global
const { initializeApp, cert } = require('firebase-admin/app'); // ¡Ambos se importan desde aquí!
const { getDatabase } = require('firebase-admin/database');

const KEY_PATH = path.join(__dirname, 'serviceAccountKey.json');

let db = null;

if (fs.existsSync(KEY_PATH)) {
  try {
    const serviceAccount = require(KEY_PATH);
    
    // Inicialización limpia usando el submodulo oficial de la app
    initializeApp({
      credential: cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DB_URL || "https://parqueo-iot-default-rtdb.firebaseio.com/",
    });
    
    db = getDatabase();
    console.log('[Firebase] Conectado con éxito a la Realtime Database');
  } catch (err) {
    console.error('[Firebase] Error al inicializar:', err.message);
  }
} else {
  console.warn(
    '[Firebase] Falta src/config/serviceAccountKey.json — el servidor funciona sin base de datos.\n' +
    '          Descarga la clave desde Firebase Console > Configuración > Cuentas de servicio.'
  );
}

// Exportación idéntica para asegurar compatibilidad con index.js y mqtt.js
module.exports = { admin, db };
