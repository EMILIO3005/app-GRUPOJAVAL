// Funcionalidades compartidas (VALIDACIONES Y EXPRESIONES REGULARES)

// Simplifica el manejo de errores HTTP
exports.httpError = (status, message) =>
  Object.assign(new Error(message), { status });

// Valida campos obligatorios en el req.body
exports.requireFields = (body, fields) => {
  const missing = fields.filter(
    (f) => body[f] === undefined || String(body[f]).trim() === ""
  );
  if (missing.length) {
    throw exports.httpError(400, `Campos obligatorios: ${missing.join(", ")}`);
  }
};

// Valida formato de DNI peruano (exactamente 8 dígitos numéricos)
exports.isDni = (dni) => /^\d{8}$/.test(String(dni || "").trim());

// Valida nombres o apellidos (solo letras, espacios y tildes, mínimo 2 caracteres)
exports.isTextoValido = (texto) =>
  /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{2,100}$/.test(String(texto || "").trim());

// Valida si un proceso electoral está activo en la fecha y hora actual (Hora Perú)
exports.esProcesoActivo = (proceso) => {
  if (!proceso) return false;

  const ahoraPeru = new Date(
    new Date().toLocaleString("en-US", { timeZone: "America/Lima" })
  );

  const anio = ahoraPeru.getFullYear();
  const mes = String(ahoraPeru.getMonth() + 1).padStart(2, "0");
  const dia = String(ahoraPeru.getDate()).padStart(2, "0");
  const fechaActual = `${anio}-${mes}-${dia}`;

  const horas = String(ahoraPeru.getHours()).padStart(2, "0");
  const minutos = String(ahoraPeru.getMinutes()).padStart(2, "0");
  const segundos = String(ahoraPeru.getSeconds()).padStart(2, "0");
  const horaActual = `${horas}:${minutos}:${segundos}`;

  const fechaEleccion =
    typeof proceso.fecha_eleccion === "string"
      ? proceso.fecha_eleccion.split("T")[0]
      : new Date(proceso.fecha_eleccion).toISOString().split("T")[0];

  return (
    fechaActual === fechaEleccion &&
    horaActual >= proceso.hora_inicio &&
    horaActual <= proceso.hora_fin
  );
};
