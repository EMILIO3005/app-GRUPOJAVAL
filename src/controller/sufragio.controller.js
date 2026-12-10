const db = require('../config/db');
const { esProcesoActivo, httpError, isDni } = require('../utils');
const equiposController = require('./equipos.controller');

exports.buscarPorDni = async (req, res) => {
  try {
    const dni = String(req.params.dni || '').trim();
    if (!isDni(dni)) return res.status(400).json({ error: 'Ingresa un DNI válido de 8 dígitos.' });

    const persona = await db('personas')
      .select('id', 'nombres', 'apellidos')
      .where({ tipoDoc: 'DNI', numdoc: dni })
      .first();
    if (!persona) return res.status(404).json({ error: 'No se encontró una persona con ese DNI.' });

    const procesos = (await db('procesos').orderBy('id', 'desc')).filter(esProcesoActivo);
    const votos = procesos.length
      ? await db('votos')
        .select('proceso_id')
        .where({ persona_id: persona.id })
        .whereIn('proceso_id', procesos.map((proceso) => proceso.id))
      : [];
    const procesosVotados = new Set(votos.map((voto) => voto.proceso_id));
    const comicios = await Promise.all(procesos.map(async (proceso) => ({
      id: proceso.id,
      objetivo: proceso.objetivo,
      periodo: proceso.periodo,
      fecha_eleccion: proceso.fecha_eleccion,
      hora_inicio: proceso.hora_inicio,
      hora_fin: proceso.hora_fin,
      yaVoto: procesosVotados.has(proceso.id),
      candidatos: await equiposController.obtenerCandidatos(proceso.id)
    })));

    return res.json({ persona, comicios });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo consultar el sufragio.' });
  }
};

function obtenerId(value, campo) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw httpError(400, `El identificador del ${campo} no es válido.`);
  }
  return id;
}

exports.registrarVoto = async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const dni = String(body.dni || '').trim();
    if (!isDni(dni)) {
      throw httpError(400, 'Ingresa un DNI válido de 8 dígitos.');
    }

    const procesoId = obtenerId(body.procesoId, 'comicio');
    const candidatoId = obtenerId(body.candidatoId, 'candidato');

    await db.transaction(async (trx) => {
      const persona = await trx('personas')
        .select('id')
        .where({ tipoDoc: 'DNI', numdoc: dni })
        .first();
      if (!persona) {
        throw httpError(404, 'No se encontró una persona con ese DNI.');
      }

      const proceso = await trx('procesos').where({ id: procesoId }).first();
      if (!proceso) {
        throw httpError(404, 'No se encontró el comicio solicitado.');
      }
      if (!esProcesoActivo(proceso)) {
        throw httpError(409, 'El comicio no está activo; no se puede registrar el voto.');
      }

      const candidato = await trx('candidatos')
        .select('id')
        .where({ id: candidatoId, proceso_id: procesoId })
        .first();
      if (!candidato) {
        throw httpError(404, 'La candidatura no pertenece a este comicio.');
      }

      const votoExistente = await trx('votos')
        .select('id')
        .where({ proceso_id: procesoId, persona_id: persona.id })
        .first();
      if (votoExistente) {
        throw httpError(409, 'Ya registraste un voto en este comicio; no se puede cambiar.');
      }

      await trx('votos').insert({
        proceso_id: procesoId,
        persona_id: persona.id,
        candidato_id: candidatoId
      });
    });

    return res.status(201).json({
      mensaje: 'Voto registrado correctamente. No se puede cambiar.'
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'Ya registraste un voto en este comicio; no se puede cambiar.'
      });
    }
    if (error.status) {
      return res.status(error.status).json({ error: error.message });
    }

    console.error(error);
    return res.status(500).json({ error: 'No se pudo registrar el voto.' });
  }
};
