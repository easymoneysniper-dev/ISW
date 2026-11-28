// Pruebas unitarias del esquema de kits. Se corren con: npm run test:run
import { describe, it, expect } from "vitest";
import { kitSchema } from "../kit.schema";

const kitBasico = {
  nombre: "Kit cancha 1",
  categoria: "NUEVO",
  enCondiciones: true,
  equipoIds: [1, 2, 3, 4],
  aceptarAdvertencia: false,
};

// Devuelve el mensaje de error de un campo, o undefined si no hay error.
function mensajeDe(datos, campo) {
  const resultado = kitSchema.safeParse(datos);
  return resultado.error?.issues.find((issue) => issue.path.includes(campo))?.message;
}

describe("Pruebas unitarias: kitSchema (Zod)", () => {
  it("acepta un kit con nombre, clasificación y equipos", () => {
    expect(kitSchema.safeParse(kitBasico).success).toBe(true);
  });

  it("exige el nombre del kit", () => {
    expect(mensajeDe({ ...kitBasico, nombre: "   " }, "nombre")).toBe("El nombre es obligatorio");
  });

  it("rechaza una clasificación que no existe", () => {
    expect(mensajeDe({ ...kitBasico, categoria: "VIEJO" }, "categoria")).toBe("Elige la clasificación del kit");
  });

  it("exige al menos un equipo", () => {
    expect(mensajeDe({ ...kitBasico, equipoIds: [] }, "equipoIds")).toBe("Elige al menos un equipo para el kit");
  });

  it("no deja más de 50 equipos", () => {
    const muchos = Array.from({ length: 51 }, (_, i) => i + 1);
    expect(mensajeDe({ ...kitBasico, equipoIds: muchos }, "equipoIds")).toBe("Un kit no puede tener más de 50 equipos");
  });
});
