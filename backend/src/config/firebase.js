// Inicialización modular de Firebase Admin
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin'); // Mantenido para el export global
const { initializeApp, cert } = require('firebase-admin/app'); // ¡Ambos se importan desde aquí!
const { getDatabase } = require('firebase-admin/database');

const KEY_PATH = path.join(__dirname, 'serviceAccountKey.json');

let db = null;
let serviceAccount = null;

try {
  // 1. Primero intentamos leer desde la variable de entorno (Para Render/Nube)
  if (process.env.FIREBASE_CREDENTIALS) {
    serviceAccount = JSON.parse(process.env.FIREBASE_CREDENTIALS);
    console.log('[Firebase] Usando credenciales desde variables de entorno');
  } 
  // 2. Si no hay variable, intentamos leer el archivo local (Para tu computadora)
  else if (fs.existsSync(KEY_PATH)) {
    serviceAccount = require(KEY_PATH);
    console.log('[Firebase] Usando credenciales desde archivo local');
  } else {
    console.warn(
      '[Firebase] Faltan credenciales. El servidor funciona sin base de datos.\n' +
      '           Configura FIREBASE_CREDENTIALS o descarga serviceAccountKey.json.'
    );
  }

  // 3. Si logramos obtener las credenciales (por archivo o por nube), inicializamos
  if (serviceAccount) {
    initializeApp({
      credential: cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DB_URL || "https://parqueo-iot-default-rtdb.firebaseio.com/",
    });
    
    db = getDatabase();
    console.log('[Firebase] Conectado con éxito a la Realtime Database');
  }
} catch (err) {
  console.error('[Firebase] Error al inicializar:', err.message);
}

// Exportación idéntica para asegurar compatibilidad con index.js y mqtt.js
module.exports = { admin, db };