// Fechas de un día (AAAA-MM-DD) que usan los esquemas de finanzas.
// new Date() corre al mes siguiente los días que no existen (30 de febrero queda como 2 de marzo),
// por eso antes de convertir el texto se revisa que ese día exista en ese mes.
const { z } = require("zod");

// ¿Existe el día del texto? Solo revisa los que empiezan con AAAA-MM-DD; el resto lo valida new Date().
function fechaExiste(texto) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto);
  if (!partes) return true;

  const [anio, mes, dia] = partes.slice(1).map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

// Igual que z.coerce.date(), pero un día que no existe responde el mismo mensaje de fecha no válida.
function fechaQueExiste(mensaje) {
  return z
    .any()
    .refine((valor) => typeof valor !== "string" || fechaExiste(valor), { message: mensaje })
    .pipe(z.coerce.date({ message: mensaje }));
}

module.exports = { fechaExiste, fechaQueExiste };
