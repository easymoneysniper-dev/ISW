// Reglas del formulario de equipos (React Hook Form + Zod).
// Son las mismas del backend (backend/src/schemas/equipo.schema.js). "ubicacion" solo existe en
// el formulario: datosDelEquipo() la convierte en kitId o nuevoKitNombre antes de enviar.
import { z } from "zod";

const precioValido = (valor) => /^\d{1,14}$/.test(valor) && BigInt(valor) > 0n;

const fechaValida = (valor) => {
  const fecha = new Date(`${valor}T00:00:00.000Z`);
  return valor.slice(0, 4) !== "0000" && !Number.isNaN(fecha.getTime()) && fecha.toISOString().slice(0, 10) === valor;
};

export const equipoSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(1, "El nombre es obligatorio")
      .max(150, "El nombre no puede superar los 150 caracteres"),
    tipo: z.enum(["CAMARA", "TRIPODE", "MICROFONO", "SWITCH", "OTRO"], { message: "Selecciona el tipo de equipo" }),
    marca: z.string().trim().max(100, "La marca no puede superar los 100 caracteres"),
    modelo: z.string().trim().max(100, "El modelo no puede superar los 100 caracteres"),
    numeroSerie: z.string().trim().max(150, "El número de serie no puede superar los 150 caracteres"),
    precioCompra: z
      .string()
      .trim()
      .refine(precioValido, "El precio debe ser mayor que cero, en pesos enteros (máximo 14 dígitos)"),
    fechaCompra: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Ingresa la fecha de compra")
      .refine(fechaValida, "La fecha de compra no existe"),
    estado: z.enum(["DISPONIBLE", "DANADO", "EN_REPARACION", "PERDIDO", "DADO_DE_BAJA"], { message: "Selecciona el estado" }),
    ubicacion: z.enum(["suelto", "existente", "nuevo"]),
    kitId: z.string(),
    nuevoKitNombre: z.string().trim().max(150, "El nombre no puede superar los 150 caracteres"),
  })
  .superRefine((datos, ctx) => {
    if (datos.ubicacion === "existente" && !datos.kitId) {
      ctx.addIssue({ code: "custom", path: ["kitId"], message: "Selecciona un kit" });
    }
    if (datos.ubicacion === "nuevo" && !datos.nuevoKitNombre) {
      ctx.addIssue({ code: "custom", path: ["nuevoKitNombre"], message: "Escribe el nombre del nuevo kit" });
    }
  });

// Arma lo que espera el backend: sin "ubicacion" y con kitId o nuevoKitNombre según la ubicación.
export function datosDelEquipo({ ubicacion, kitId, nuevoKitNombre, ...datos }) {
  return {
    ...datos,
    kitId: ubicacion === "existente" ? Number(kitId) : null,
    nuevoKitNombre: ubicacion === "nuevo" ? nuevoKitNombre : null,
  };
}
