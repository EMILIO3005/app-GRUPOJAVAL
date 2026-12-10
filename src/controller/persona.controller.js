const db = require('../config/db');
const { httpError, isDni, isTextoValido, requireFields } = require('../utils');

const camposObligatorios = [
  'tipoDoc',
  'numdoc',
  'apellidos',
  'nombres',
  'genero',
  'fechanac',
  'tipoContrato'
];

function validarPersona(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw httpError(400, 'El cuerpo de la solicitud debe ser un objeto.');
  }

  requireFields(body, camposObligatorios);

  const persona = Object.fromEntries(
    camposObligatorios.map((campo) => [campo, String(body[campo]).trim()])
  );
  persona.tipoDoc = persona.tipoDoc.toUpperCase();
  persona.numdoc = persona.numdoc.toUpperCase();
  persona.nombres = persona.nombres.replace(/\s+/g, ' ');
  persona.apellidos = persona.apellidos.replace(/\s+/g, ' ');
  persona.genero = persona.genero.toLowerCase();
  persona.tipoContrato = persona.tipoContrato.toLowerCase();

  if (!['DNI', 'CE', 'PASAPORTE'].includes(persona.tipoDoc)) {
    throw httpError(400, 'El tipo de documento no es válido.');
  }
  if (persona.tipoDoc === 'DNI' ? !isDni(persona.numdoc) : !/^[A-Z0-9-]{4,50}$/.test(persona.numdoc)) {
    throw httpError(400, 'El número de documento no tiene un formato válido.');
  }
  if (!isTextoValido(persona.nombres) || !isTextoValido(persona.apellidos)) {
    throw httpError(400, 'Nombres y apellidos deben tener entre 2 y 100 letras.');
  }
  if (!['masculino', 'femenino'].includes(persona.genero)) {
    throw httpError(400, 'El género no es válido.');
  }
  if (!['directo', 'tercero'].includes(persona.tipoContrato)) {
    throw httpError(400, 'El tipo de contrato no es válido.');
  }

  const fecha = new Date(`${persona.fechanac}T00:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(persona.fechanac) ||
    Number.isNaN(fecha.getTime()) ||
    fecha.toISOString().slice(0, 10) !== persona.fechanac
  ) {
    throw httpError(400, 'La fecha de nacimiento no es válida.');
  }

  return persona;
}

function responderError(res, error) {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ error: 'Ya existe una persona con ese número de documento.' });
  }
  if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({ error: 'No se puede completar la operación porque hay datos electorales relacionados.' });
  }
  if (error.status) {
    return res.status(error.status).json({ error: error.message });
  }

  console.error(error);
  return res.status(500).json({ error: 'Ocurrió un error al procesar la solicitud.' });
}

function obtenerId(req) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    throw httpError(400, 'El identificador no es válido.');
  }
  return id;
}

exports.listarPersonas = async (req, res) => {
  try {
    const personas = await db('personas')
      .select('id', ...camposObligatorios)
      .orderBy('apellidos')
      .orderBy('nombres');
    return res.json(personas);
  } catch (error) {
    return responderError(res, error);
  }
};

exports.crearPersona = async (req, res) => {
  try {
    const persona = validarPersona(req.body);
    const [id] = await db('personas').insert(persona);
    return res.status(201).json({ id, mensaje: 'Trabajador creado correctamente.' });
  } catch (error) {
    return responderError(res, error);
  }
};

exports.actualizarPersona = async (req, res) => {
  try {
    const id = obtenerId(req);
    const persona = validarPersona(req.body);
    const existe = await db('personas').where({ id }).first('id');
    if (!existe) {
      throw httpError(404, 'No se encontró el trabajador solicitado.');
    }
    await db('personas').where({ id }).update(persona);
    return res.json({ mensaje: 'Trabajador actualizado correctamente.' });
  } catch (error) {
    return responderError(res, error);
  }
};

exports.eliminarPersona = async (req, res) => {
  try {
    const id = obtenerId(req);
    await db.transaction(async (trx) => {
      const persona = await trx('personas').where({ id }).first('id');
      if (!persona) {
        throw httpError(404, 'No se encontró el trabajador solicitado.');
      }

      const [candidatura, voto] = await Promise.all([
        trx('candidatos').where({ persona_id: id }).first('id'),
        trx('votos').where({ persona_id: id }).first('id')
      ]);
      if (candidatura || voto) {
        throw httpError(409, 'No se puede eliminar este trabajador porque tiene votos o candidaturas asociados.');
      }

      await trx('personas').where({ id }).del();
    });

    return res.json({ mensaje: 'Trabajador eliminado correctamente.' });
  } catch (error) {
    return responderError(res, error);
  }
};
