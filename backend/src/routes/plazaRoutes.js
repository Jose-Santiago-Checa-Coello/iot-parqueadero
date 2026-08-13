const express = require('express');
const router = express.Router();
const controller = require('../controllers/plazaController');

// GET /api/plazas -> estado actual de las 5 plazas
router.get('/plazas', controller.getPlazas);

// GET /api/plazas/:id/historico -> histórico de una plaza
router.get('/plazas/:id/historico', controller.getHistorico);

// GET /api/prediccion -> % de ocupación promedio por hora
router.get('/prediccion', controller.getPrediccion);

module.exports = router;
