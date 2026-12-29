"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { BotonLink } from "@/components/Botones";
import { IconoMas, IconoNuevoCliente, IconoSiguiente } from "@/components/Iconos";
import type { ClienteConSaldo } from "@/lib/datos/clientes";
import { formatearPesos } from "@/lib/montos";
import { coincideBusqueda, totalLoQueTeDeben } from "@/lib/saldos";
import { BuscadorClientes } from "./BuscadorClientes";
import { FilasClientes } from "./FilasClientes";
import { MontoGrande } from "./MontoGrande";
import { BarraInferior } from "./Pantalla";

// Inicio: total "Lo que te deben", buscador, y clientes por mayor deuda.
// El buscador filtra al instante en el navegador (un kiosco tiene pocos cientos de clientes).
export function ListaClientes({ nombreKiosco, clientes }: { nombreKiosco: string; clientes: ClienteConSaldo[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [verArchivados, setVerArchivados] = useState(false);
  const ruta = usePathname();

  const total = totalLoQueTeDeben(clientes.map((c) => c.saldoCentavos));
  const totalArchivados = totalLoQueTeDeben(clientes.filter((c) => !c.activo).map((c) => c.saldoCentavos));
  const conDeuda = clientes.filter((c) => c.saldoCentavos > 0).length;
  const cantidadArchivados = clientes.filter((c) => !c.activo).length;

  const visibles = useMemo(
    () => clientes.filter((c) => (verArchivados || c.activo) && coincideBusqueda(c, busqueda)),
    [clientes, verArchivados, busqueda],
  );

  return (
    <>
      <header className="flex flex-col gap-3.5 bg-azul px-5 pt-5 pb-6 text-white">
        <div className="flex items-center justify-between gap-3">
          <Link href="/kiosco" className="flex min-h-11 min-w-0 items-center gap-1 font-semibold" title="Mi kiosco">
            <span className="truncate">{nombreKiosco}</span>
            <IconoSiguiente className="size-4" />
          </Link>
          <Link
            href="/clientes/nuevo"
            className="flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-white px-3.5 text-15 font-semibold text-azul hover:bg-azul-suave"
          >
            <IconoNuevoCliente className="size-5" />
            Nuevo cliente
          </Link>
        </div>
        <div>
          <h1 className="font-medium">Lo que te deben</h1>
          <MontoGrande centavos={total} data-testid="total-te-deben" />
          <p className="text-15">
            {conDeuda === 0 ? "Nadie te debe nada" : conDeuda === 1 ? "1 cliente con deuda" : `${conDeuda} clientes con deuda`}
          </p>
          {totalArchivados > 0 && (
            <p className="text-13">Incluye {formatearPesos(totalArchivados)} de clientes archivados.</p>
          )}
        </div>
      </header>

      <BuscadorClientes valor={busqueda} alCambiar={setBusqueda} />

      <FilasClientes
        clientes={visibles}
        hrefDe={(c) => `/clientes/${c.id}`}
        elegido={(c) => ruta.startsWith(`/clientes/${c.id}`)}
        vacio={
          clientes.length === 0
            ? "Todavía no anotaste ningún cliente. Tocá “Nuevo cliente” para empezar."
            : "No hay clientes que coincidan con la búsqueda."
        }
      >
        {cantidadArchivados > 0 && (
          <label className="flex min-h-14 items-center gap-3 border-b border-renglon pr-5 pl-21.5 text-15">
            <input
              type="checkbox"
              checked={verArchivados}
              onChange={(e) => setVerArchivados(e.target.checked)}
              className="size-6 accent-azul"
            />
            Mostrar archivados ({cantidadArchivados})
          </label>
        )}
      </FilasClientes>

      <BarraInferior className="border-t border-renglon bg-white">
        <BotonLink href="/anotar" variante="fiado" className="w-full">
          <IconoMas />
          Anotar fiado
        </BotonLink>
      </BarraInferior>
    </>
  );
}
