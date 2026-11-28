// Formulario para crear o modificar un kit (React Hook Form + Zod).
// Lo usa KitsPage.jsx. Avisa al padre con onGuardado para que recargue la lista.
import { useController, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { kitSchema } from "../../../schemas/kit.schema";
import { guardarKit } from "../../../services/kitService";
import { useAccion } from "../../../hooks/useAccion";
import Card from "../../../components/ui/Card";
import Campo from "../../../components/ui/Campo";
import Boton from "../../../components/ui/Boton";
import Alerta from "../../../components/ui/Alerta";
import DataTable from "../../../components/ui/DataTable";
import Badge from "../../../components/ui/Badge";
import { CATEGORIAS_KIT, ESTADOS_EQUIPO, TIPOS_EQUIPO, faltantes, tonoEstadoEquipo } from "../inventario.utils";

export default function KitForm({ kit, equipos, onGuardado, onCancelar }) {
  const { ejecutar, guardando, error } = useAccion();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(kitSchema),
    defaultValues: {
      nombre: kit?.nombre ?? "",
      categoria: kit?.categoria ?? "ANTIGUO",
      enCondiciones: kit?.enCondiciones ?? false,
      equipoIds: kit?.equipos.map((e) => e.id) ?? [],
      aceptarAdvertencia: false,
    },
  });

  // La selección de equipos se maneja con casillas dentro de la tabla.
  const { field: seleccion } = useController({ name: "equipoIds", control });
  const [enCondiciones, aceptaAdvertencia] = useWatch({ control, name: ["enCondiciones", "aceptarAdvertencia"] });

  // Los equipos que ya son de este kit se muestran aunque no estén disponibles.
  const elegibles = equipos.filter((e) => (kit && e.kitId === kit.id) || (e.estado === "DISPONIBLE" && !e.kitId));
  const elegidos = elegibles.filter((e) => seleccion.value.includes(e.id));
  const falta = faltantes(elegidos).map((tipo) => TIPOS_EQUIPO[tipo].toLowerCase());
  const exigeAceptar = enCondiciones && falta.length > 0;

  function alternar(id) {
    seleccion.onChange(
      seleccion.value.includes(id) ? seleccion.value.filter((elegido) => elegido !== id) : [...seleccion.value, id]
    );
  }

  async function onSubmit(datos) {
    const guardado = await ejecutar(() =>
      guardarKit({ ...datos, aceptarAdvertencia: exigeAceptar && datos.aceptarAdvertencia }, kit?.id)
    );
    if (guardado) onGuardado(guardado);
  }

  return (
    <Card titulo={kit ? `Modificar ${kit.nombre}` : "Crear kit"}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset disabled={guardando} className="ui-fieldset">
          <div className="ui-formulario">
            <Campo etiqueta="Nombre del kit *" error={errors.nombre?.message}>
              <input type="text" maxLength={150} autoFocus {...register("nombre")} />
            </Campo>
            <Campo
              etiqueta="Clasificación *"
              ayuda="Define el recargo sobre el precio base de cada transmisión."
              error={errors.categoria?.message}
            >
              <select {...register("categoria")}>
                {Object.entries(CATEGORIAS_KIT).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </Campo>
          </div>

          <h3 className="ui-subtitulo">Equipos del kit ({seleccion.value.length} seleccionados)</h3>
          <DataTable
            titulo="Equipos disponibles para el kit"
            datos={elegibles}
            vacio="No hay equipos disponibles sin kit. Registra o libera equipos en la pantalla Equipos."
            columnas={[
              { titulo: "Incluir", render: (e) => (
                <input type="checkbox" checked={seleccion.value.includes(e.id)} onChange={() => alternar(e.id)}
                  aria-label={`Incluir ${e.nombre}`} />
              ) },
              { titulo: "Equipo", render: (e) => <><strong>{e.nombre}</strong><small>{[e.marca, e.modelo].filter(Boolean).join(" · ")}</small></> },
              { titulo: "Tipo", render: (e) => TIPOS_EQUIPO[e.tipo] },
              { titulo: "Serie", render: (e) => e.numeroSerie || "Sin serie" },
              { titulo: "Estado", render: (e) => <Badge tono={tonoEstadoEquipo(e.estado)}>{ESTADOS_EQUIPO[e.estado]}</Badge> },
            ]}
          />
          <Alerta tipo="error">{errors.equipoIds?.message}</Alerta>

          <label className="ui-casilla ui-casilla-separada">
            <input type="checkbox" {...register("enCondiciones")} />
            El kit está en condiciones de salir a terreno
          </label>

          {falta.length > 0 && (
            <Alerta tipo="advertencia">
              A este kit le falta: <strong>{falta.join(", ")}</strong>.
              {enCondiciones && (
                <label className="ui-casilla ui-casilla-separada">
                  <input type="checkbox" {...register("aceptarAdvertencia")} />
                  Acepto la advertencia y lo marco en condiciones de salir igual
                </label>
              )}
            </Alerta>
          )}
        </fieldset>

        <Alerta tipo="error">{error}</Alerta>
        <div className="ui-botones">
          <Boton type="submit" cargando={guardando} disabled={exigeAceptar && !aceptaAdvertencia}>
            {kit ? "Guardar cambios" : "Crear kit"}
          </Boton>
          <Boton variante="secundario" onClick={onCancelar} disabled={guardando}>Cancelar</Boton>
        </div>
      </form>
    </Card>
  );
}
