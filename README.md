# Sistema IoT de Monitoreo y Predicción de Parqueadero

Sistema full-stack para monitorear en tiempo real la ocupación de un parqueadero de 5 plazas con ESP32 y sensores de proximidad, almacenar el histórico en la nube y visualizar el porcentaje de ocupación promedio por hora.

**Demo en producción:** https://iot-parqueadero.vercel.app

## Arquitectura

```text
ESP32 (sensores de proximidad)
        │  MQTT sobre TLS (HiveMQ Cloud: parqueadero/plazas/{1..5})
        ▼
Backend Node.js + Express 5
        │  Firebase Admin SDK
        ▼
Firebase Realtime Database (/estado_actual/plaza_N y /historico/plaza_N)
        │  API REST (/api/plazas, /api/plazas/:id/historico, /api/prediccion)
        ▼
Frontend React 18 + Vite + Material UI + Recharts
```

El firmware en ESP32 publica mensajes JSON con la estructura:

```json
{"plaza": 1, "ocupado": true, "distancia": 6.52}
```

## Endpoints de la API REST

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/` | Información del servicio y rutas disponibles |
| `GET` | `/api/plazas` | Estado actual de las 5 plazas (`total`, `ocupadas`, `libres`, `plazas`) |
| `GET` | `/api/plazas/:id/historico` | Registros históricos almacenados para una plaza (`1`–`5`) |
| `GET` | `/api/prediccion` | Porcentaje de ocupación promedio por hora del día (`0`–`23`) |

## Estructura del repositorio

```text
iot-parqueadero/
├── backend/
│   ├── index.js
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/firebase.js
│       ├── controllers/plazaController.js
│       ├── models/plazaModel.js
│       ├── mqtt/mqtt.js
│       └── routes/plazaRoutes.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── theme.js
        └── components/
            ├── PlazaCard.jsx
            ├── PrediccionChart.jsx
            └── StatTile.jsx
```

## Tecnologías

- **IoT / Mensajería:** ESP32, MQTT (`mqtt.js`, HiveMQ Cloud TLS)
- **Backend:** Node.js, Express 5, Firebase Admin SDK, `dotenv`, `cors`
- **Base de datos:** Firebase Realtime Database
- **Frontend:** React 18, Vite, Material UI (MUI), Recharts
- **Despliegue:** Vercel (frontend) y variables de entorno para nube/Render (backend)

## Configuración local

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Completa las variables de entorno en `backend/.env`:

- `PORT` (por defecto `3000`)
- `MQTT_HOST`, `MQTT_PORT` (`8883`), `MQTT_USER`, `MQTT_PASS`, `MQTT_TOPIC` (`parqueadero/plazas/+`)
- `FIREBASE_DB_URL`
- `FIREBASE_CREDENTIALS` (JSON de cuenta de servicio en variable de entorno para producción/nube, o archivo local `backend/src/config/serviceAccountKey.json` ignorado por Git)

Inicia el servidor:

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Autor

José Santiago Checa Coello — Ingeniería Mecatrónica, ESPOL
