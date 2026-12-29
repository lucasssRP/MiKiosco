import Link from "next/link";
import type { ReactNode } from "react";
import type { ClienteConSaldo } from "@/lib/datos/clientes";
import { DIAS_DE_ATRASO, textoHaceDias } from "@/lib/fechas";
import { formatearPesos } from "@/lib/montos";
import { Cuaderno } from "./Cuaderno";

type Props = {
  clientes: ClienteConSaldo[];
  hrefDe: (c: ClienteConSaldo) => string; // A dónde lleva tocar un cliente.
  elegido?: (c: ClienteConSaldo) => boolean;
  vacio: string; // Qué decir si no hay ninguno.
  children?: ReactNode; // Algo más para mostrar abajo de la lista.
};

// Clientes como renglones de un cuaderno: días sin pagar en el margen, nombre y cuánto debe.
export function FilasClientes({ clientes, hrefDe, elegido, vacio, children }: Props) {
  return (
    <Cuaderno renglon="alto">
      <div className="flex h-8 items-center border-b border-renglon text-13 text-gris">
        <span className="w-18 text-center">Sin pagar</span>
        <span className="flex-1 pl-3.5">Cliente</span>
        <span className="pr-5">Debe</span>
      </div>
      {clientes.length === 0 ? (
        <p className="border-b border-renglon py-5 pr-5 pl-21.5">{vacio}</p>
      ) : (
        <ul aria-label="Clientes">
          {clientes.map((c) => (
            <Fila key={c.id} cliente={c} href={hrefDe(c)} elegido={elegido?.(c) ?? false} />
          ))}
        </ul>
      )}
      {children}
    </Cuaderno>
  );
}

function Fila({ cliente, href, elegido }: { cliente: ClienteConSaldo; href: string; elegido: boolean }) {
  const { saldoCentavos, diasSinPagar, diasUltimoFiado } = cliente;
  const atrasado = diasSinPagar !== null && diasSinPagar >= DIAS_DE_ATRASO;
  const colorDeuda = atrasado ? "text-rojo" : saldoCentavos > 0 ? "" : saldoCentavos < 0 ? "text-verde" : "text-gris";
  return (
    <li>
      <Link
        href={href}
        aria-current={elegido ? "page" : undefined}
        className={`flex min-h-18 items-center border-b border-renglon py-2 hover:bg-azul-suave focus-visible:bg-azul-suave ${elegido ? "bg-azul-suave" : ""}`}
      >
        <span className={`w-18 shrink-0 text-center text-18 font-bold ${atrasado ? "text-rojo" : "text-gris"}`}>
          {diasSinPagar === null ? "–" : diasSinPagar === 0 ? "hoy" : `${diasSinPagar} d`}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5 pr-3 pl-3.5">
          <span className="truncate text-17 font-semibold">{cliente.nombre}</span>
          <span className="text-13 text-gris">
            {diasUltimoFiado === null ? "Sin fiados" : `Último fiado ${textoHaceDias(diasUltimoFiado)}`}
            {!cliente.activo && " (archivado)"}
          </span>
        </span>
        <span className={`flex shrink-0 flex-col items-end pr-5 text-19 font-bold whitespace-nowrap ${colorDeuda}`}>
          {saldoCentavos < 0 && <span className="text-13 font-semibold">A favor </span>}
          {formatearPesos(Math.abs(saldoCentavos))}
        </span>
      </Link>
    </li>
  );
}
