const db = require('../config/db');

async function obtenerCandidatos(procesoId) {
  const rows = await db('candidatos as c')
    .join('personas as p', 'p.id', 'c.persona_id')
    .leftJoin('propuestas as pr', 'pr.candidato_id', 'c.id')
    .select(
      'c.id',
      'p.nombres',
      'p.apellidos',
      'c.slogan',
      'pr.id as propuesta_id',
      'pr.descripcion as propuesta'
    )
    .where('c.proceso_id', procesoId)
    .orderBy('c.id')
    .orderBy('pr.id');

  const candidatos = new Map();
  for (const row of rows) {
    if (!candidatos.has(row.id)) {
      candidatos.set(row.id, {
        id: row.id,
        nombres: row.nombres,
        apellidos: row.apellidos,
        slogan: row.slogan,
        propuestas: []
      });
    }
    if (row.propuesta_id) candidatos.get(row.id).propuestas.push(row.propuesta);
  }
  return [...candidatos.values()];
}

function responderError(res, error) {
  if (error.status) return res.status(error.status).json({ error: error.message });
  console.error(error);
  return res.status(500).json({ error: 'No se pudieron consultar los comicios.' });
}

exports.obtenerCandidatos = obtenerCandidatos;

exports.listarProcesos = async (req, res) => {
  try {
    const procesos = await db('procesos')
      .select('id', 'objetivo', 'periodo')
      .orderBy('id', 'desc');
    return res.json(procesos);
  } catch (error) {
    return responderError(res, error);
  }
};

exports.verProceso = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({ error: 'El identificador del comicio no es válido.' });
    }

    const proceso = await db('procesos')
      .select('id', 'objetivo', 'periodo')
      .where({ id })
      .first();
    if (!proceso) return res.status(404).json({ error: 'No se encontró el comicio.' });

    proceso.candidatos = await obtenerCandidatos(id);
    return res.json(proceso);
  } catch (error) {
    return responderError(res, error);
  }
};
