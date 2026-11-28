// Reglas del formulario de kits (React Hook Form + Zod).
// Son las mismas del backend (backend/src/schemas/kit.schema.js).
import { z } from "zod";

export const kitSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(1, "El nombre es obligatorio")
    .max(150, "El nombre no puede superar los 150 caracteres"),
  categoria: z.enum(["NUEVO", "INTERMEDIO", "ANTIGUO"], { message: "Elige la clasificación del kit" }),
  enCondiciones: z.boolean(),
  equipoIds: z
    .array(z.number().int().positive())
    .min(1, "Elige al menos un equipo para el kit")
    .max(50, "Un kit no puede tener más de 50 equipos"),
  // true = acepta que al kit le falten equipos básicos.
  aceptarAdvertencia: z.boolean(),
});
