// Enrutador central. app.js lo monta en /api.
// Cada recurso nuevo se registra aquí con su propio archivo de rutas.
const { Router } = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const transmisionRoutes = require("./transmision.routes");
const clienteRoutes = require("./cliente.routes");
const trabajadorRoutes = require("./trabajador.routes");
const equipoRoutes = require("./equipo.routes");
const kitRoutes = require("./kit.routes");
const movimientoRoutes = require("./movimiento.routes");
const disponibilidadRoutes = require("./disponibilidad.routes");
const asignacionRoutes = require("./asignacion.routes");
const auditoriaRoutes = require("./auditoria.routes");
const pagoRoutes = require("./pago.routes");
const gastoRoutes = require("./gasto.routes");
const costoFijoRoutes = require("./costoFijo.routes");
const auspiciadorRoutes = require("./auspiciador.routes");
const aporteRoutes = require("./aporte.routes");
const reporteRoutes = require("./reporte.routes");
const devolucionRoutes = require("./devolucion.routes");

const router = Router();

router.use("/", healthRoutes); // /api/health, /api/db-test
router.use("/", authRoutes); // /api/login, /api/sesion, /api/logout
router.use("/transmisiones", transmisionRoutes); // /api/transmisiones
router.use("/clientes", clienteRoutes); // /api/clientes
router.use("/trabajadores", trabajadorRoutes); // /api/trabajadores
router.use("/equipos", equipoRoutes); // /api/equipos
router.use("/kits", kitRoutes); // /api/kits
router.use("/movimientos", movimientoRoutes); // /api/movimientos
router.use("/disponibilidades", disponibilidadRoutes);
router.use("/asignaciones", asignacionRoutes);
router.use("/pagos", pagoRoutes); // /api/pagos
router.use("/gastos", gastoRoutes); // /api/gastos
router.use("/costos-fijos", costoFijoRoutes); // /api/costos-fijos
router.use("/auspiciadores", auspiciadorRoutes); // /api/auspiciadores
router.use("/aportes", aporteRoutes); // /api/aportes
router.use("/reportes", reporteRoutes); // /api/reportes
router.use("/auditoria", auditoriaRoutes);
router.use("/devoluciones", devolucionRoutes); // /api/devoluciones

module.exports = router;