const db = require('../config/db');
const { requireFields, esProcesoActivo } = require('../utils/helpers');

exports.listarProcesos = async (req, res) => {
  try {
    const procesos = await db('procesos').orderBy('id', 'desc');
    const data = procesos.map((p) => ({ ...p, activo: esProcesoActivo(p) }));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.crearProceso = async (req, res) => {
  try {
    requireFields(req.body, ['objetivo', 'periodo', 'fecha_eleccion', 'hora_inicio', 'hora_fin']);

    const { objetivo, periodo, fecha_eleccion, hora_inicio, hora_fin } = req.body;
    const [id] = await db('procesos').insert({
      objetivo: objetivo.trim(),
      periodo: periodo.trim(),
      fecha_eleccion,
      hora_inicio,
      hora_fin
    });

    res.status(201).json({ id, mensaje: 'Proceso creado exitosamente' });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
};
