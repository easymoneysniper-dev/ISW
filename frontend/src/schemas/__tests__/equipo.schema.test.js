// Pruebas unitarias del esquema de equipos. Se corren con: npm run test:run
import { describe, it, expect } from "vitest";
import { equipoSchema, datosDelEquipo } from "../equipo.schema";

const camara = {
  nombre: "Cámara Sony 1",
  tipo: "CAMARA",
  marca: "Sony",
  modelo: "PXW-Z90",
  numeroSerie: "",
  precioCompra: "1250000",
  fechaCompra: "2026-11-02",
  estado: "DISPONIBLE",
  ubicacion: "suelto",
  kitId: "",
  nuevoKitNombre: "",
};

// Devuelve el mensaje de error de un campo, o undefined si no hay error.
function mensajeDe(datos, campo) {
  const resultado = equipoSchema.safeParse(datos);
  return resultado.error?.issues.find((issue) => issue.path.includes(campo))?.message;
}

describe("Pruebas unitarias: equipoSchema (Zod)", () => {
  it("acepta un equipo suelto con sus datos obligatorios", () => {
    expect(equipoSchema.safeParse(camara).success).toBe(true);
  });

  it("exige elegir el tipo", () => {
    expect(mensajeDe({ ...camara, tipo: "" }, "tipo")).toBe("Selecciona el tipo de equipo");
  });

  it("rechaza un precio de 0 o con decimales", () => {
    const mensaje = "El precio debe ser mayor que cero, en pesos enteros (máximo 14 dígitos)";
    expect(mensajeDe({ ...camara, precioCompra: "0" }, "precioCompra")).toBe(mensaje);
    expect(mensajeDe({ ...camara, precioCompra: "1500.5" }, "precioCompra")).toBe(mensaje);
  });

  it("rechaza una fecha que no existe", () => {
    expect(mensajeDe({ ...camara, fechaCompra: "2026-02-30" }, "fechaCompra")).toBe("La fecha de compra no existe");
  });

  it("pide el kit cuando va dentro de un kit existente", () => {
    expect(mensajeDe({ ...camara, ubicacion: "existente" }, "kitId")).toBe("Selecciona un kit");
  });

  it("pide el nombre cuando va dentro de un kit nuevo", () => {
    expect(mensajeDe({ ...camara, ubicacion: "nuevo" }, "nuevoKitNombre")).toBe("Escribe el nombre del nuevo kit");
  });
});

describe("Pruebas unitarias: datosDelEquipo", () => {
  it("quita la ubicación y envía el kit elegido como número", () => {
    const datos = datosDelEquipo({ ...camara, ubicacion: "existente", kitId: "3", nuevoKitNombre: "Kit nuevo" });
    expect(datos.ubicacion).toBeUndefined();
    expect(datos.kitId).toBe(3);
    expect(datos.nuevoKitNombre).toBeNull();
  });

  it("envía el nombre del kit nuevo y ningún kit existente", () => {
    const datos = datosDelEquipo({ ...camara, ubicacion: "nuevo", kitId: "3", nuevoKitNombre: "Kit regiones" });
    expect(datos.kitId).toBeNull();
    expect(datos.nuevoKitNombre).toBe("Kit regiones");
  });
});
