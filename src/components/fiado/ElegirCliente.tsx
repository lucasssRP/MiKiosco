"use client";

import { useState } from "react";
import type { ClienteConSaldo } from "@/lib/datos/clientes";
import { coincideBusqueda } from "@/lib/saldos";
import { BuscadorClientes } from "./BuscadorClientes";
import { FilasClientes } from "./FilasClientes";

// "Anotar fiado" desde el inicio: primero elegís a quién. Es la misma lista y el mismo buscador.
export function ElegirCliente({ clientes }: { clientes: ClienteConSaldo[] }) {
  const [busqueda, setBusqueda] = useState("");
  return (
    <>
      <BuscadorClientes valor={busqueda} alCambiar={setBusqueda} />
      <FilasClientes
        clientes={clientes.filter((c) => coincideBusqueda(c, busqueda))}
        hrefDe={(c) => `/clientes/${c.id}/fiado`}
        vacio={
          clientes.length === 0
            ? "Todavía no tenés clientes. Creá uno para poder anotarle."
            : "No hay clientes que coincidan con la búsqueda."
        }
      />
    </>
  );
}
