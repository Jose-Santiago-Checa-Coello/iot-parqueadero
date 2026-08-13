require('dotenv').config();

// Inicializa Firebase (maneja con gracia la falta de serviceAccountKey.json)
require('./src/config/firebase');

const express = require('express');
const plazaRoutes = require('./src/routes/plazaRoutes');
const { iniciarMqtt } = require('./src/mqtt/mqtt');

const app = express();
app.use(express.json());

// Rutas REST
app.use('/api', plazaRoutes);

// Ruta raíz informativa
app.get('/', (req, res) => {
  res.json({
    servicio: 'Backend Parqueadero IoT',
    rutas: ['/api/plazas', '/api/plazas/:id/historico', '/api/prediccion'],
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[HTTP] Servidor escuchando en http://localhost:${PORT}`);
});

// Cliente MQTT (suscripción a los tópicos del ESP32)
iniciarMqtt();
