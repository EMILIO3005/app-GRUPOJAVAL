const router = require('express').Router();
const personasController = require('../controller/persona.controller');
const equiposController = require('../controller/equipos.controller');
const resultadosController = require('../controller/resultados.controller');
const sufragioController = require('../controller/sufragio.controller');

// Rutas App GRUPOJAVAL (Públicas, sin login ni verificaciones)
//router.use('/procesos', require('./proceso.routes'));
//router.use('/resultados', require('./resultado.routes'));
router.get('/personas', personasController.listarPersonas);
router.post('/personas', personasController.crearPersona);
router.put('/personas/:id', personasController.actualizarPersona);
router.delete('/personas/:id', personasController.eliminarPersona);
router.get('/equipos/procesos', equiposController.listarProcesos);
router.get('/equipos/procesos/:id', equiposController.verProceso);
router.get('/resultados/procesos', resultadosController.listarProcesos);
router.get('/resultados/procesos/:id', resultadosController.obtenerResultados);
router.get('/sufragio/:dni', sufragioController.buscarPorDni);
router.post('/sufragio/votos', sufragioController.registrarVoto);
//router.use('/candidatos', require('./candidato.routes'));
//router.use('/sufragio', require('./sufragio.routes'));

module.exports = router;
