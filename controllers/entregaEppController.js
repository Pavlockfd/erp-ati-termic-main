const Trabajador = require('../models/Trabajador');
const Material = require('../models/Material');
const EntregaEpp = require('../models/EntregaEpp');
const LogAuditoria = require('../models/LogAuditoria');

async function getTrabajadoresActivos(req, res) {
  try {
    const trabajadores = await Trabajador.findAll({
      where: { trabajador_activo: true },
      order: [['trabajador_nombres', 'ASC']]
    });
    return res.json({ success: true, data: trabajadores });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Error al obtener trabajadores activos' });
  }
}

async function getCatalogoEpp(req, res) {
  try {
    const articulos = await Material.findAll({
      where: { material_categoria: 'EPP', material_activo: true },
      order: [['material_nombre', 'ASC']]
    });
    return res.json({ success: true, data: articulos });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Error al obtener el listado de EPP' });
  }
}

async function crearEntrega(req, res) {
  try {
    const { trabajador_rut, items } = req.body;

    if (!trabajador_rut || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, error: 'Selecciona un receptor y al menos un artículo a entregar' });
    }

    const trabajador = await Trabajador.findByPk(trabajador_rut);
    if (!trabajador || !trabajador.trabajador_activo) {
      return res.status(404).json({ success: false, error: 'Trabajador no encontrado' });
    }

    const materiales = [];
    for (const item of items) {
      const cantidad = parseInt(item.cantidad);
      if (!item.material_id || !cantidad || cantidad <= 0) {
        return res.status(400).json({ success: false, error: 'Cada artículo debe tener una cantidad válida' });
      }

      const material = await Material.findByPk(item.material_id);
      if (!material) {
        return res.status(404).json({ success: false, error: 'Uno de los artículos seleccionados ya no existe en el catálogo' });
      }

      if (cantidad > material.material_stock_minimo) {
        return res.status(400).json({
          success: false,
          error: `No hay unidades suficientes de "${material.material_nombre}" (disponible: ${material.material_stock_minimo})`
        });
      }

      materiales.push({ material, cantidad });
    }

    const fecha = new Date().toISOString().split('T')[0];
    const entregas = [];
    for (const { material, cantidad } of materiales) {
      const entrega = await EntregaEpp.create({
        entrega_epp_cantidad: cantidad,
        entrega_epp_fecha: fecha,
        entrega_epp_estado: 'Pendiente',
        material_id: material.material_id,
        trabajador_rut,
        usuario_rut: req.user.rut
      });
      material.material_stock_minimo -= cantidad;
      await material.save();
      entregas.push(entrega);
    }

    try {
      await LogAuditoria.create({
        log_auditoria_fecha_hora: new Date(),
        log_auditoria_accion: `Entrega de EPP registrada para trabajador ${trabajador_rut} (${materiales.length} artículo(s))`,
        log_auditoria_modulo: 'ENTREGA_EPP',
        usuario_rut: req.user.rut
      });
    } catch (_) { /* log no crítico */ }

    return res.status(201).json({ success: true, data: { entregas, trabajador } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, error: 'Error al registrar la entrega de EPP' });
  }
}

module.exports = { getTrabajadoresActivos, getCatalogoEpp, crearEntrega };
