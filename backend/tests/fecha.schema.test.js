// Pruebas de las fechas de finanzas: un día que no existe (como el 30 de febrero) se rechaza
// en vez de guardarse como un día del mes siguiente.
const test = require("node:test");
const assert = require("node:assert/strict");
const { fechaExiste } = require("../src/schemas/fecha.schema");
const { crearPagoSchema } = require("../src/schemas/pago.schema");
const { crearDevolucionSchema } = require("../src/schemas/devolucion.schema");
const { crearGastoSchema } = require("../src/schemas/gasto.schema");
const { crearAcuerdoSchema, recepcionSchema } = require("../src/schemas/aporte.schema");

// Primer año bisiesto después del actual, para que su 29 de febrero siempre sea futuro.
function proximoBisiesto() {
  let anio = new Date().getFullYear() + 1;
  while (new Date(Date.UTC(anio, 1, 29)).getUTCMonth() !== 1) anio += 1;
  return anio;
}

// Mensaje de error del campo, o null si el campo quedó bien.
function errorDe(schema, datos, campo) {
  const resultado = schema.safeParse(datos);
  if (resultado.success) return null;
  return resultado.error.issues.find((issue) => issue.path[0] === campo)?.message ?? null;
}

const pago = { transmisionId: "1", tipo: "ADELANTO", monto: "50000", medio: "TRANSFERENCIA" };
const devolucion = { transmisionId: "1", monto: "50000", medio: "TRANSFERENCIA" };
const gasto = { transmisionId: "1", categoria: "PEAJE", monto: "3000" };
const acuerdo = { auspiciadorId: "1", transmisionId: "1", tipo: "CANJE", descripcion: "Pantallas LED" };

test("fechaExiste: días que no existen en su mes", () => {
  for (const texto of ["2026-02-30", "2026-02-29", "2026-04-31", "2026-13-01", "2026-00-10", "2026-11-00"]) {
    assert.equal(fechaExiste(texto), false, texto);
  }
});

test("fechaExiste: días reales, incluido el 29 de febrero en año bisiesto", () => {
  for (const texto of ["2024-02-29", "2028-02-29", "2026-02-28", "2026-12-31", "2026-11-20T10:00:00Z"]) {
    assert.equal(fechaExiste(texto), true, texto);
  }
});

test("pago: rechaza el 30 de febrero y acepta el 29 de febrero de un año bisiesto", () => {
  assert.equal(errorDe(crearPagoSchema, { ...pago, fecha: "2026-02-30" }, "fecha"), "La fecha no es válida");
  assert.equal(errorDe(crearPagoSchema, { ...pago, fecha: "2026-02-29" }, "fecha"), "La fecha no es válida");
  assert.equal(crearPagoSchema.parse({ ...pago, fecha: "2024-02-29" }).fecha.toISOString(), "2024-02-29T00:00:00.000Z");
});

test("devolución: rechaza el 30 de febrero y acepta el 29 de febrero de un año bisiesto", () => {
  assert.equal(errorDe(crearDevolucionSchema, { ...devolucion, fecha: "2026-02-30" }, "fecha"), "La fecha no es válida");
  assert.equal(crearDevolucionSchema.safeParse({ ...devolucion, fecha: "2024-02-29" }).success, true);
});

test("gasto: rechaza el 30 de febrero y acepta el 29 de febrero de un año bisiesto", () => {
  assert.equal(errorDe(crearGastoSchema, { ...gasto, fecha: "2026-02-30" }, "fecha"), "La fecha no es válida");
  assert.equal(crearGastoSchema.safeParse({ ...gasto, fecha: "2024-02-29" }).success, true);
});

test("acuerdo: rechaza el 30 de febrero y acepta el 29 de febrero de un año bisiesto futuro", () => {
  const anio = proximoBisiesto();
  assert.equal(
    errorDe(crearAcuerdoSchema, { ...acuerdo, fechaComprometida: `${anio}-02-30` }, "fechaComprometida"),
    "La fecha comprometida no es válida"
  );
  assert.equal(crearAcuerdoSchema.safeParse({ ...acuerdo, fechaComprometida: `${anio}-02-29` }).success, true);
});

test("recepción de aporte: rechaza el 30 de febrero y acepta el 29 de febrero de un año bisiesto", () => {
  assert.equal(
    errorDe(recepcionSchema, { fechaRecepcion: "2026-02-30" }, "fechaRecepcion"),
    "La fecha de recepción no es válida"
  );
  assert.equal(recepcionSchema.safeParse({ fechaRecepcion: "2024-02-29" }).success, true);
});

test("se siguen rechazando el formato DD-MM-AAAA, el campo vacío y las fechas futuras", () => {
  assert.equal(errorDe(crearPagoSchema, { ...pago, fecha: "15-11-2026" }, "fecha"), "La fecha no es válida");
  assert.equal(errorDe(crearPagoSchema, { ...pago, fecha: "" }, "fecha"), "La fecha no es válida");
  assert.equal(errorDe(crearPagoSchema, pago, "fecha"), "La fecha no es válida");
  assert.equal(
    errorDe(crearGastoSchema, { ...gasto, fecha: "2999-01-01" }, "fecha"),
    "La fecha del gasto no puede ser futura"
  );
});
