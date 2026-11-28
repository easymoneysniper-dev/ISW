// Compras de equipos de un mes. Incluye las de equipos que ahora están dados de baja.
// La usa EquiposPage.jsx en la pestaña "Compras mensuales".
import { useCallback, useState } from "react";
import { obtenerCompras } from "../../../services/equipoService";
import { useFetch } from "../../../hooks/useFetch";
import { fechaDia, mesActual, pesos } from "../../../utils/formato";
import Card from "../../../components/ui/Card";
import Campo from "../../../components/ui/Campo";
import Boton from "../../../components/ui/Boton";
import Alerta from "../../../components/ui/Alerta";
import Badge from "../../../components/ui/Badge";
import DataTable from "../../../components/ui/DataTable";
import { ESTADOS_EQUIPO, tonoEstadoEquipo } from "../inventario.utils";

function ResultadoCompras({ mes }) {
  const cargar = useCallback(() => obtenerCompras(mes), [mes]);
  const { datos, cargando, error } = useFetch(cargar);

  if (cargando) return <p role="status">Cargando compras…</p>;
  if (error) return <Alerta tipo="error">{error}</Alerta>;

  return (
    <>
      <div className="ui-cifras" aria-live="polite">
        <div className="ui-cifra">
          <span>{datos.cantidad === 1 ? "Equipo comprado" : "Equipos comprados"}</span>
          <strong>{datos.cantidad}</strong>
        </div>
        <div className="ui-cifra"><span>Total de compras</span><strong>{pesos(datos.total)}</strong></div>
      </div>
      <DataTable
        titulo={`Compras de equipos de ${mes}`}
        datos={datos.equipos}
        vacio="No hay compras registradas para este mes."
        columnas={[
          { titulo: "Fecha de compra", render: (e) => fechaDia(e.fechaCompra) },
          { titulo: "Equipo", campo: "nombre" },
          { titulo: "Serie", render: (e) => e.numeroSerie || "Sin serie" },
          { titulo: "Estado actual", render: (e) => <Badge tono={tonoEstadoEquipo(e.estado)}>{ESTADOS_EQUIPO[e.estado]}</Badge> },
          { titulo: "Precio de compra", numero: true, render: (e) => pesos(e.precioCompra) },
        ]}
      />
    </>
  );
}

export default function ComprasEquipos() {
  const [mes, setMes] = useState(mesActual);
  const [revision, setRevision] = useState(0);
  const mesValido = /^\d{4}-(0[1-9]|1[0-2])$/.test(mes);

  return (
    <Card
      titulo="Compras mensuales de equipos"
      acciones={<Boton variante="secundario" onClick={() => setRevision((v) => v + 1)} disabled={!mesValido}>Actualizar reporte</Boton>}
    >
      <div className="ui-filtros">
        <Campo etiqueta="Mes de compra">
          <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} required />
        </Campo>
      </div>
      {mesValido
        ? <ResultadoCompras key={`${mes}-${revision}`} mes={mes} />
        : <p className="ui-vacio">Selecciona un mes para consultar las compras.</p>}
    </Card>
  );
}
