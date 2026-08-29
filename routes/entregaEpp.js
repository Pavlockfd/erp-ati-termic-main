const express = require('express');
const router = express.Router();
const { getTrabajadoresActivos, getCatalogoEpp, crearEntrega } = require('../controllers/entregaEppController');
const { verifyToken } = require('../middleware/auth');

// CU22 - Registrando Entrega de EPP
router.get('/trabajadores', verifyToken, getTrabajadoresActivos);
router.get('/catalogo', verifyToken, getCatalogoEpp);
router.post('/', verifyToken, crearEntrega);

module.exports = router;
