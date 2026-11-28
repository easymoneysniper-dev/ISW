// Pantalla de equipos: inventario general y compras mensuales.
// Gestiona el Jefe de Área Técnica; el Dueño solo consulta.
import { useState } from "react";
import { listarEquipos, listarKits } from "../../../services/equipoService";
import { useSesion } from "../../../hooks/useSesion";
import { useFetch } from "../../../hooks/useFetch";
import { fechaDia, pesos } from "../../../utils/formato";
import CabeceraPagina from "../../../components/ui/CabeceraPagina";
import Card from "../../../components/ui/Card";
import Campo from "../../../components/ui/Campo";
import Boton from "../../../components/ui/Boton";
import Alerta from "../../../components/ui/Alerta";
import Badge from "../../../components/ui/Badge";
import DataTable from "../../../components/ui/DataTable";
import Pestanas from "../../../components/ui/Pestanas";
import EquipoForm from "./EquipoForm";
import ComprasEquipos from "./ComprasEquipos";
import { ESTADOS_EQUIPO, TIPOS_EQUIPO, tonoEstadoEquipo } from "../inventario.utils";

const cargar = () => Promise.all([listarEquipos(), listarKits()]);

// Junta los textos del equipo para buscar por cualquiera de ellos.
const textoDe = (equipo) =>
  [equipo.nombre, TIPOS_EQUIPO[equipo.tipo], equipo.marca, equipo.modelo, equipo.numeroSerie, equipo.kit?.nombre]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("es");

export default function EquiposPage() {
  const { usuario } = useSesion();
  const puedeEditar = ["JEFE_TECNICO", "ADMIN_DESARROLLO"].includes(usuario.rol);
  const { datos, cargando, error, recargar } = useFetch(cargar);
  const [ficha, setFicha] = useState(null); // null = cerrada, {} = nuevo, equipo = editar
  const [mensaje, setMensaje] = useState("");
  const [vista, setVista] = useState("inventario");
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState("");
  const [equipos, kits] = datos ?? [[], []];

  const buscado = busqueda.trim().toLocaleLowerCase("es");
  const visibles = equipos.filter((e) => (!estado || e.estado === estado) && textoDe(e).includes(buscado));

  function abrir(equipo) {
    setFicha(equipo);
    setMensaje("");
  }

  function guardado() {
    setMensaje(ficha?.id ? "Equipo actualizado correctamente." : "Equipo registrado. Su compra ya está incluida en el reporte mensual.");
    setFicha(null);
    recargar();
  }

  const inventario = (
    <>
      <Alerta tipo="exito">{mensaje}</Alerta>

      {puedeEditar && ficha !== null && (
        <EquipoForm key={ficha.id ?? "nuevo"} equipo={ficha.id ? ficha : null} kits={kits}
          onGuardado={guardado} onCancelar={() => setFicha(null)} />
      )}

      <Card
        titulo="Inventario general"
        acciones={<>
          <Boton variante="secundario" onClick={recargar} disabled={cargando || ficha !== null}>Actualizar</Boton>
          {puedeEditar && (
            <Boton onClick={() => abrir({})} disabled={cargando || !!error || ficha !== null}>Registrar equipo</Boton>
          )}
        </>}
      >
        <div className="ui-filtros">
          <Campo etiqueta="Buscar equipo">
            <input type="search" placeholder="Nombre, tipo, marca, modelo, serie o kit" value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)} />
          </Campo>
          <Campo etiqueta="Filtrar por estado">
            <select value={estado} onChange={(e) => setEstado(e.target.value)}>
              <option value="">Todos los estados</option>
              {Object.entries(ESTADOS_EQUIPO).map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
          </Campo>
        </div>

        <Alerta tipo="error">{error}</Alerta>
        {cargando ? <p role="status">Cargando inventario…</p> : !error && (
          <>
            <p className="ui-vacio" role="status">
              Mostrando {visibles.length} de {equipos.length} {equipos.length === 1 ? "equipo" : "equipos"}
            </p>
            <DataTable
              titulo="Inventario de equipos"
              datos={visibles}
              vacio={equipos.length ? "No hay equipos que coincidan con los filtros." : "Todavía no hay equipos registrados."}
              columnas={[
                { titulo: "Equipo", render: (e) => (
                  <><strong>{e.nombre}</strong><small>{[TIPOS_EQUIPO[e.tipo], e.marca, e.modelo].filter(Boolean).join(" · ")}</small></>
                ) },
                { titulo: "Serie", render: (e) => e.numeroSerie || "Sin serie" },
                { titulo: "Compra", render: (e) => <>{pesos(e.precioCompra)}<small>{fechaDia(e.fechaCompra)}</small></> },
                { titulo: "Estado", render: (e) => (
                  <>
                    <Badge tono={tonoEstadoEquipo(e.estado)}>{ESTADOS_EQUIPO[e.estado]}</Badge>
                    {e.fechaBaja && <small>Baja: {fechaDia(e.fechaBaja)}</small>}
                  </>
                ) },
                { titulo: "Kit / repuesto", render: (e) => e.kit?.nombre || "Repuesto suelto" },
                ...(puedeEditar ? [{ titulo: "Acciones", render: (e) => (
                  <Boton variante="secundario" onClick={() => abrir(e)} disabled={ficha !== null}
                    aria-label={`Editar ${e.nombre}`}>Editar</Boton>
                ) }] : []),
              ]}
            />
          </>
        )}
      </Card>
    </>
  );

  return (
    <section className="ui-pagina">
      <CabeceraPagina
        volver={{ href: "#/inventario", texto: "Inventario y kits" }}
        titulo="Equipos"
        descripcion="Consulta las fichas y mantén al día el estado de los equipos."
        extra={<Badge tono="info">{puedeEditar ? "Gestión de equipos" : "Solo consulta"}</Badge>}
      />

      <Pestanas
        activa={vista}
        onCambiar={setVista}
        pestanas={[
          { clave: "inventario", titulo: "Inventario", contenido: inventario },
          { clave: "compras", titulo: "Compras mensuales", contenido: <ComprasEquipos /> },
        ]}
      />
    </section>
  );
}
