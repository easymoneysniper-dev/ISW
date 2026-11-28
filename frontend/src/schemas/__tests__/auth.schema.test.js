// Pruebas unitarias del esquema de inicio de sesión. Se corren con: npm run test:run
import { describe, it, expect } from "vitest";
import { loginSchema } from "../auth.schema";

const ingreso = { email: "contador@empresa.cl", password: "clave-de-prueba" };

// Devuelve el mensaje de error de un campo, o undefined si no hay error.
function mensajeDe(datos, campo) {
  const resultado = loginSchema.safeParse(datos);
  return resultado.error?.issues.find((issue) => issue.path.includes(campo))?.message;
}

describe("Pruebas unitarias: loginSchema (Zod)", () => {
  it("acepta un correo y una contraseña", () => {
    expect(loginSchema.safeParse(ingreso).success).toBe(true);
  });

  it("exige el correo", () => {
    expect(mensajeDe({ ...ingreso, email: "  " }, "email")).toBe("Escribe tu correo");
  });

  it("exige la contraseña", () => {
    expect(mensajeDe({ ...ingreso, password: "" }, "password")).toBe("Escribe tu contraseña");
  });

  it("rechaza una contraseña de más de 72 bytes", () => {
    expect(mensajeDe({ ...ingreso, password: "ñ".repeat(37) }, "password")).toBe("La contraseña es demasiado larga");
  });
});
