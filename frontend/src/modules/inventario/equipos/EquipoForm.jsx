// Formulario para registrar o editar un equipo (React Hook Form + Zod).
// Lo usa EquiposPage.jsx. Avisa al padre con onGuardado para que recargue la lista.
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { equipoSchema, datosDelEquipo } from "../../../schemas/equipo.schema";
import { guardarEquipo } from "../../../services/equipoService";
import { useAccion } from "../../../hooks/useAccion";
import Card from "../../../components/ui/Card";
import Campo from "../../../components/ui/Campo";
import Boton from "../../../components/ui/Boton";
import Alerta from "../../../components/ui/Alerta";
import { ESTADOS_EQUIPO, TIPOS_EQUIPO } from "../inventario.utils";

export default function EquipoForm({ equipo, kits, onGuardado, onCancelar }) {
  const { ejecutar, guardando, error } = useAccion();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(equipoSchema),
    defaultValues: {
      nombre: equipo?.nombre ?? "",
      tipo: equipo?.tipo ?? "",
      marca: equipo?.marca ?? "",
      modelo: equipo?.modelo ?? "",
      numeroSerie: equipo?.numeroSerie ?? "",
      precioCompra: equipo ? String(equipo.precioCompra) : "",
      fechaCompra: equipo?.fechaCompra.slice(0, 10) ?? "",
      estado: equipo?.estado ?? "DISPONIBLE",
      ubicacion: equipo?.kitId ? "existente" : "suelto",
      kitId: equipo?.kitId ? String(equipo.kitId) : "",
      nuevoKitNombre: "",
    },
  });

  const ubicacion = useWatch({ control, name: "ubicacion" });

  async function onSubmit(datos) {
    const guardado = await ejecutar(() => guardarEquipo(datosDelEquipo(datos), equipo?.id));
    if (guardado) onGuardado(guardado);
  }

  return (
    <Card titulo={equipo ? `Editar ${equipo.nombre}` : "Registrar equipo"}>
      <p className="ui-vacio">Los campos con * son obligatorios. Los precios van en pesos chilenos.</p>
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={guardando} className="ui-fieldset">
          <div className="ui-formulario">
            <Campo etiqueta="Nombre *" error={errors.nombre?.message}>
              <input type="text" maxLength={150} autoFocus {...register("nombre")} />
            </Campo>
            <Campo etiqueta="Tipo *" error={errors.tipo?.message}>
              <select {...register("tipo")}>
                <option value="">Selecciona el tipo</option>
                {Object.entries(TIPOS_EQUIPO).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Número de serie" error={errors.numeroSerie?.message}>
              <input type="text" maxLength={150} placeholder="Opcional" {...register("numeroSerie")} />
            </Campo>
            <Campo etiqueta="Marca" error={errors.marca?.message}>
              <input type="text" maxLength={100} {...register("marca")} />
            </Campo>
            <Campo etiqueta="Modelo" error={errors.modelo?.message}>
              <input type="text" maxLength={100} {...register("modelo")} />
            </Campo>
            <Campo etiqueta="Precio de compra (CLP) *" error={errors.precioCompra?.message}>
              <input type="number" min="1" step="1" {...register("precioCompra")} />
            </Campo>
            <Campo etiqueta="Fecha de compra *" error={errors.fechaCompra?.message}>
              <input type="date" {...register("fechaCompra")} />
            </Campo>
            <Campo
              etiqueta="Estado"
              ayuda="Al marcarlo «Dado de baja» se guarda la fecha de la baja para el reporte mensual."
              error={errors.estado?.message}
            >
              <select {...register("estado")}>
                {Object.entries(ESTADOS_EQUIPO).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </Campo>
            <Campo etiqueta="Ubicación en inventario">
              <select {...register("ubicacion")}>
                <option value="suelto">Repuesto suelto</option>
                <option value="existente" disabled={!kits.length}>Dentro de un kit existente</option>
                <option value="nuevo">Dentro de un nuevo kit</option>
              </select>
            </Campo>
            {ubicacion === "existente" && (
              <Campo etiqueta="Kit *" error={errors.kitId?.message}>
                <select {...register("kitId")}>
                  <option value="">Selecciona un kit</option>
                  {kits.map((kit) => <option key={kit.id} value={kit.id}>{kit.nombre}</option>)}
                </select>
              </Campo>
            )}
            {ubicacion === "nuevo" && (
              <Campo etiqueta="Nombre del nuevo kit *" ayuda="El kit se crea al guardar este equipo."
                error={errors.nuevoKitNombre?.message}>
                <input type="text" maxLength={150} {...register("nuevoKitNombre")} />
              </Campo>
            )}
          </div>
        </fieldset>

        <Alerta tipo="error">{error}</Alerta>
        <div className="ui-botones">
          <Boton type="submit" cargando={guardando}>{equipo ? "Guardar cambios" : "Registrar equipo"}</Boton>
          <Boton variante="secundario" onClick={onCancelar} disabled={guardando}>Cancelar</Boton>
        </div>
      </form>
    </Card>
  );
}
