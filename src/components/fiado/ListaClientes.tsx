"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { BotonLink } from "@/components/Botones";
import type { ClienteConSaldo } from "@/lib/datos/clientes";
import { formatearPesos } from "@/lib/montos";
import { coincideBusqueda, totalLoQueTeDeben } from "@/lib/saldos";

// Lista de clientes: total "Lo que te deben", buscador, y clientes por mayor deuda.
// El buscador filtra al instante en el navegador (un kiosco tiene pocos cientos de clientes).
export function ListaClientes({ nombreKiosco, clientes }: { nombreKiosco: string; clientes: ClienteConSaldo[] }) {
  const [busqueda, setBusqueda] = useState("");
  const [verArchivados, setVerArchivados] = useState(false);
  const ruta = usePathname();

  const total = totalLoQueTeDeben(clientes.map((c) => c.saldoCentavos));
  const totalArchivados = totalLoQueTeDeben(clientes.filter((c) => !c.activo).map((c) => c.saldoCentavos));
  const cantidadArchivados = clientes.filter((c) => !c.activo).length;

  const visibles = useMemo(
    () => clientes.filter((c) => (verArchivados || c.activo) && coincideBusqueda(c, busqueda)),
    [clientes, verArchivados, busqueda],
  );

  return (
    <div className="flex flex-col gap-5 p-6">
      <div className="rounded-2xl bg-gray-900 p-6 text-white">
        <p className="text-lg text-gray-300">{nombreKiosco}</p>
        <p className="text-xl">Lo que te deben</p>
        <p className="text-5xl font-bold" data-testid="total-te-deben">
          {formatearPesos(total)}
        </p>
        {totalArchivados > 0 && (
          <p className="mt-2 text-base text-gray-300">
            Incluye {formatearPesos(totalArchivados)} de clientes archivados.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-lg font-semibold">Buscar cliente</span>
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Nombre o teléfono"
            className="w-full rounded-xl border-2 border-gray-400 px-4 py-3 text-xl focus:border-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
          />
        </label>
        <BotonLink href="/clientes/nuevo">+ Nuevo cliente</BotonLink>
      </div>

      {cantidadArchivados > 0 && (
        <label className="flex items-center gap-3 text-lg">
          <input
            type="checkbox"
            checked={verArchivados}
            onChange={(e) => setVerArchivados(e.target.checked)}
            className="size-5"
          />
          Mostrar archivados ({cantidadArchivados})
        </label>
      )}

      {clientes.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-6 text-xl text-gray-700">
          Todavía no anotaste ningún cliente. Tocá <strong>+ Nuevo cliente</strong> para empezar.
        </p>
      ) : visibles.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-6 text-xl text-gray-700">No hay clientes que coincidan con la búsqueda.</p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Clientes">
          {visibles.map((c) => (
            <FilaCliente key={c.id} cliente={c} elegido={ruta.startsWith(`/clientes/${c.id}`)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function FilaCliente({ cliente, elegido }: { cliente: ClienteConSaldo; elegido: boolean }) {
  const { saldoCentavos } = cliente;
  const colorSaldo = saldoCentavos > 0 ? "text-red-800" : saldoCentavos < 0 ? "text-green-800" : "text-gray-600";
  return (
    <li>
      <Link
        href={`/clientes/${cliente.id}`}
        aria-current={elegido ? "page" : undefined}
        className={`flex items-center justify-between gap-4 rounded-xl border-2 px-4 py-3 text-xl hover:bg-blue-50 focus:outline-none focus:ring-4 focus:ring-blue-200 ${
          elegido ? "border-blue-700 bg-blue-50" : "border-gray-200"
        }`}
      >
        <span className="min-w-0 truncate font-semibold">
          {cliente.nombre}
          {!cliente.activo && <span className="ml-2 text-base font-normal text-gray-600">(archivado)</span>}
        </span>
        <span className={`shrink-0 font-bold ${colorSaldo}`}>
          {saldoCentavos < 0 ? `A favor ${formatearPesos(-saldoCentavos)}` : formatearPesos(saldoCentavos)}
        </span>
      </Link>
    </li>
  );
}
