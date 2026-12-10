const db = require('../config/db');
const { esProcesoActivo, httpError } = require('../utils');

function responderError(res, error) {
  if (error.status) return res.status(error.status).json({ error: error.message });
  console.error(error);
  return res.status(500).json({ error: 'No se pudieron cargar los resultados.' });
}

exports.listarProcesos = async (req, res) => {
  try {
    const procesos = await db('procesos')
      .select('id', 'objetivo', 'periodo', 'fecha_eleccion', 'hora_inicio', 'hora_fin')
      .orderBy('id', 'desc');
    procesos.forEach((proceso) => {
      proceso.activo = esProcesoActivo(proceso);
    });
    procesos.sort((a, b) => Number(b.activo) - Number(a.activo) || b.id - a.id);
    return res.json(procesos);
  } catch (error) {
    return responderError(res, error);
  }
};

exports.obtenerResultados = async (req, res) => {
  try {
    const procesoId = Number(req.params.id);
    if (!Number.isSafeInteger(procesoId) || procesoId < 1) {
      throw httpError(400, 'El identificador del comicio no es válido.');
    }

    const proceso = await db('procesos')
      .select('id', 'objetivo', 'periodo')
      .where({ id: procesoId })
      .first();
    if (!proceso) {
      throw httpError(404, 'No se encontró el comicio solicitado.');
    }

    const [votosRegistrados, personasHabilitadas] = await Promise.all([
      db('votos').where({ proceso_id: procesoId }).count({ total: 'id' }).first(),
      db('personas')
        .where({ tipoDoc: 'DNI' })
        .whereRaw('numdoc REGEXP ?', ['^[0-9]{8}$'])
        .count({ total: 'id' })
        .first()
    ]);

    const totalVotos = Number(votosRegistrados.total);
    const totalPersonas = Number(personasHabilitadas.total);
    const candidatos = await db('candidatos as c')
      .join('personas as p', 'p.id', 'c.persona_id')
      .leftJoin('votos as v', function() {
        this.on('v.candidato_id', '=', 'c.id')
          .andOn('v.proceso_id', '=', 'c.proceso_id');
      })
      .select('c.id', 'p.nombres', 'p.apellidos')
      .count({ votos: 'v.id' })
      .where('c.proceso_id', procesoId)
      .groupBy('c.id', 'p.nombres', 'p.apellidos')
      .orderBy('c.id');

    const resultados = candidatos.map((candidato) => {
      const votos = Number(candidato.votos);
      return {
        id: candidato.id,
        nombres: candidato.nombres,
        apellidos: candidato.apellidos,
        votos,
        porcentaje: totalVotos
          ? Number(((votos / totalVotos) * 100).toFixed(1))
          : 0
      };
    });

    return res.json({
      proceso,
      totalVotos,
      personasHabilitadas: totalPersonas,
      totalCandidatos: resultados.length,
      participacion: totalPersonas
        ? Number(((totalVotos / totalPersonas) * 100).toFixed(1))
        : 0,
      candidatos: resultados
    });
  } catch (error) {
    return responderError(res, error);
  }
};
