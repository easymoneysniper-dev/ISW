// Pruebas de la rentabilidad por transmisión y del resumen mensual sin base de datos.
// Usan un doble de Prisma: un objeto falso que reemplaza a src/config/prisma.js.
const { test } = require("node:test");
const assert = require("node:assert/strict");

// Cada aggregate devuelve la suma que se le indique en "sumas".
const sumas = { pago: 0, devolucion: 0, aporte: 0, gasto: 0 };
const suma = (modelo, campo) => async () => ({ _sum: { [campo]: sumas[modelo] } });
const prisma = {
  transmision: {},
  pago: { aggregate: suma("pago", "monto") },
  devolucion: { aggregate: suma("devolucion", "monto") },
  aporte: { aggregate: suma("aporte", "valorPesos") },
  gasto: { aggregate: suma("gasto", "monto") },
  asignacion: { findMany: async () => [] },
  incidente: { findMany: async () => [] },
  equipo: { aggregate: async () => ({ _sum: { precioCompra: 0 } }) },
};
const rutaPrisma = require.resolve("../src/config/prisma");
require.cache[rutaPrisma] = { id: rutaPrisma, filename: rutaPrisma, loaded: true, exports: prisma };

const reporteService = require("../src/services/reporte.service");
const { ErrorNegocio } = require("../src/utils/errores");

async function rechazaCon(promesa, status, mensaje) {
  await assert.rejects(promesa, (error) => {
    assert.ok(error instanceof ErrorNegocio);
    assert.equal(error.status, status);
    assert.equal(error.message, mensaje);
    return true;
  });
}

test("rentabilidad: transmisión que no existe lanza 404", async () => {
  prisma.transmision.findUnique = async () => null;
  await rechazaCon(reporteService.rentabilidadTransmision(99), 404, "La transmisión no existe");
});

test("rentabilidad: transmisión que no está Rendida ni Cerrada lanza 409", async () => {
  prisma.transmision.findUnique = async () => ({ id: 1, estado: "REALIZADA" });
  await rechazaCon(
    reporteService.rentabilidadTransmision(1),
    409,
    "La rentabilidad solo se revisa cuando la transmisión está Rendida o Cerrada"
  );
});

test("rentabilidad: transmisión rendida devuelve el cálculo directo", async () => {
  prisma.transmision.findUnique = async () => ({ id: 3, estado: "RENDIDA", nombreEvento: "Final" });
  Object.assign(sumas, { pago: 200000, devolucion: 0, aporte: 50000, gasto: 21400 });
  const resultado = await reporteService.rentabilidadTransmision(3);
  assert.equal(resultado.ingresos, 200000);
  assert.equal(resultado.gastos, 21400);
  // 200000 + 50000 - 0 comisiones - 21400 gastos - 0 pérdidas
  assert.equal(resultado.rentabilidad, 228600);
  assert.equal(resultado.resultado, undefined);
});

test("rentabilidad: resta las comisiones liquidadas y las pérdidas de equipos", async () => {
  prisma.transmision.findUnique = async () => ({ id: 4, estado: "CERRADA", nombreEvento: "Gala" });
  Object.assign(sumas, { pago: 300000, devolucion: 0, aporte: 0, gasto: 10000 });
  prisma.asignacion.findMany = async () => [
    { porcentajeComision: 10, transmision: { precioCotizado: 300000 } },
    { porcentajeComision: 5, transmision: { precioCotizado: 300000 } },
  ];
  prisma.incidente.findMany = async () => [{ salida: { equipo: { precioCompra: 45000 } } }];
  const resultado = await reporteService.rentabilidadTransmision(4);
  assert.equal(resultado.comisiones, 45000);
  assert.equal(resultado.perdidasEquipos, 45000);
  // 300000 - 45000 comisiones - 10000 gastos - 45000 pérdidas
  assert.equal(resultado.rentabilidad, 200000);
});

test("resumen mensual: solo cuenta lo de noviembre aunque haya movimientos el 31-10 y el 01-12", async () => {
  const dia = (texto) => new Date(`${texto}T00:00:00.000Z`);
  const enRango = (fecha, rango) => Boolean(fecha) && fecha >= rango.gte && fecha < rango.lt;
  const sumar = (lista, campo) => lista.reduce((total, registro) => total + registro[campo], 0);

  const pagos = [
    { fecha: dia("2026-10-31"), monto: 100000, retenido: false },
    { fecha: dia("2026-11-01"), monto: 250000, retenido: false },
    { fecha: dia("2026-11-30"), monto: 40000, retenido: true },
    { fecha: dia("2026-12-01"), monto: 70000, retenido: false },
  ];
  const devoluciones = [
    { fecha: dia("2026-10-31"), monto: 30000 },
    { fecha: dia("2026-11-01"), monto: 20000 },
  ];
  const aportes = [
    { estado: "CUMPLIDO", fechaRecepcion: dia("2026-10-31"), valorPesos: 60000 },
    { estado: "CUMPLIDO", fechaRecepcion: dia("2026-11-01"), valorPesos: 80000 },
    { estado: "COMPROMETIDO", fechaRecepcion: null, valorPesos: 90000 },
  ];
  const gastos = [
    { fecha: dia("2026-10-31"), monto: 5000 },
    { fecha: dia("2026-11-01"), monto: 12000 },
  ];
  const costosFijos = [
    { anio: 2026, mes: 10, nombre: "Arriendo", monto: 150000 },
    { anio: 2026, mes: 11, nombre: "Arriendo", monto: 150000 },
  ];
  const asignaciones = [
    { fechaLiquidacion: dia("2026-10-31"), porcentajeComision: 10, transmision: { precioCotizado: 300000 } },
    { fechaLiquidacion: dia("2026-11-01"), porcentajeComision: 5, transmision: { precioCotizado: 200000 } },
  ];
  const incidentes = [
    { tipo: "PERDIDA", fecha: dia("2026-10-31"), salida: { equipo: { precioCompra: 45000 } } },
    { tipo: "ROBO", fecha: dia("2026-11-01"), salida: { equipo: { precioCompra: 25000 } } },
    { tipo: "DANO", fecha: dia("2026-11-02"), salida: { equipo: { precioCompra: 9000 } } },
  ];
  const equipos = [
    { fechaCompra: dia("2026-10-31"), precioCompra: 500000 },
    { fechaCompra: dia("2026-11-01"), precioCompra: 120000 },
  ];

  // Cada consulta filtra por la fecha que pide el service, como lo haría la base de datos.
  prisma.pago.aggregate = async ({ where }) => {
    let lista = pagos.filter((pago) => enRango(pago.fecha, where.fecha));
    if (where.transmision) lista = lista.filter((pago) => pago.retenido);
    return { _sum: { monto: sumar(lista, "monto") } };
  };
  prisma.devolucion.aggregate = async ({ where }) => ({
    _sum: { monto: sumar(devoluciones.filter((d) => enRango(d.fecha, where.fecha)), "monto") },
  });
  prisma.aporte.aggregate = async ({ where }) => ({
    _sum: {
      valorPesos: sumar(
        aportes.filter((a) => a.estado === where.estado && enRango(a.fechaRecepcion, where.fechaRecepcion)),
        "valorPesos"
      ),
    },
  });
  prisma.gasto.aggregate = async ({ where }) => ({
    _sum: { monto: sumar(gastos.filter((g) => enRango(g.fecha, where.fecha)), "monto") },
  });
  prisma.costoFijo = {
    findMany: async ({ where }) => costosFijos.filter((c) => c.anio === where.anio && c.mes === where.mes),
  };
  prisma.asignacion.findMany = async ({ where }) =>
    asignaciones.filter((a) => enRango(a.fechaLiquidacion, where.fechaLiquidacion));
  prisma.incidente.findMany = async ({ where }) =>
    incidentes.filter((i) => where.tipo.in.includes(i.tipo) && enRango(i.fecha, where.fecha));
  prisma.equipo.aggregate = async ({ where }) => ({
    _sum: { precioCompra: sumar(equipos.filter((e) => enRango(e.fechaCompra, where.fechaCompra)), "precioCompra") },
  });
  prisma.transmision.findMany = async () => [];

  const resumen = await reporteService.resumenMensual(2026, 11);

  // Pagos: 250000 (01-11) + 40000 (30-11) = 290000. Devoluciones: 20000. Ingresos: 290000 - 20000 = 270000.
  assert.deepEqual(resumen.ingresos, { pagos: 290000, adelantosRetenidos: 40000, devoluciones: 20000, total: 270000 });
  assert.equal(resumen.aportesCumplidos, 80000);
  assert.equal(resumen.comisiones, 10000); // 5 % de 200000
  assert.equal(resumen.gastos, 12000);
  assert.equal(resumen.perdidasEquipos, 25000); // el daño no cuenta como pérdida
  // 270000 + 80000 - 10000 - 12000 - 25000
  assert.equal(resumen.rentabilidadTransmisiones, 303000);
  assert.equal(resumen.comprasEquipos, 120000);
  assert.equal(resumen.costosFijos, 150000);
  // 303000 - 120000 compras - 150000 costos fijos
  assert.equal(resumen.resultadoNeto, 33000);
});