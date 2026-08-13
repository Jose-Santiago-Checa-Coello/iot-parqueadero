// Cliente MQTT (HiveMQ Cloud, TLS) suscrito a los tópicos del ESP32.
// Contrato (parqueadero_mqtt.ino):
//   Tópico:  parqueadero/plazas/{n}   (n = 1..5)
//   Payload: {"plaza":1,"ocupado":true,"distancia":6.52}
// Al recibir un mensaje:
//   1. Sobrescribe /estado_actual/plaza_N
//   2. Push de un registro con timestamp a /historico/plaza_N
const mqtt = require('mqtt');
const plazaModel = require('../models/plazaModel');

function iniciarMqtt() {
  const url = `mqtts://${process.env.MQTT_HOST}:${process.env.MQTT_PORT || 8883}`;

  const client = mqtt.connect(url, {
    username: process.env.MQTT_USER,
    password: process.env.MQTT_PASS,
    reconnectPeriod: 5000,
    connectTimeout: 15000,
  });

  const topic = process.env.MQTT_TOPIC || 'parqueadero/plazas/+';

  client.on('connect', () => {
    console.log('[MQTT] Conectado a', url);
    client.subscribe(topic, { qos: 1 }, (err) => {
      if (err) console.error('[MQTT] Error al suscribirse:', err.message);
      else console.log('[MQTT] Suscrito a', topic);
    });
  });

  client.on('message', async (receivedTopic, payload) => {
    try {
      // Extraer número de plaza del tópico: parqueadero/plazas/3 -> 3
      const match = receivedTopic.match(/(\d+)$/);
      const data = JSON.parse(payload.toString());
      const plaza = match ? parseInt(match[1], 10) : data.plaza;

      if (!plaza || plaza < 1 || plaza > plazaModel.NUM_PLAZAS) {
        console.warn('[MQTT] Plaza inválida en tópico:', receivedTopic);
        return;
      }
      if (typeof data.ocupado !== 'boolean') {
        console.warn('[MQTT] Payload sin campo booleano "ocupado":', payload.toString());
        return;
      }

      await plazaModel.setEstadoActual(plaza, data);
      await plazaModel.pushHistorico(plaza, data);
      console.log(`[MQTT] Plaza ${plaza}: ${data.ocupado ? 'OCUPADO' : 'LIBRE'} (${data.distancia} cm)`);
    } catch (err) {
      if (err.status === 503) {
        console.warn('[MQTT] Mensaje recibido pero Firebase no está configurado aún.');
      } else {
        console.error('[MQTT] Error procesando mensaje:', err.message);
      }
    }
  });

  client.on('error', (err) => console.error('[MQTT] Error:', err.message));
  client.on('reconnect', () => console.log('[MQTT] Reintentando conexión...'));

  return client;
}

module.exports = { iniciarMqtt };
