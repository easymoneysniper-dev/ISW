// Reglas del formulario de inicio de sesión (React Hook Form + Zod).
// Son las mismas del backend (backend/src/schemas/auth.schema.js).
import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Escribe tu correo")
    .max(254, "El correo es demasiado largo"),
  password: z
    .string()
    .min(1, "Escribe tu contraseña")
    // bcrypt solo usa los primeros 72 bytes de la contraseña.
    .refine((valor) => new TextEncoder().encode(valor).length <= 72, "La contraseña es demasiado larga"),
});
