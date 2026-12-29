"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BotonLink } from "@/components/Botones";

// Botones "Anotar fiado" y "Registrar pago" de la cuenta.
// En la computadora también con el teclado: F para fiado y P para pago.
export function BotonesCuenta({ clienteId }: { clienteId: string }) {
  const router = useRouter();
  const fiado = `/clientes/${clienteId}/fiado`;
  const pago = `/clientes/${clienteId}/pago`;

  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      const destino = e.target as HTMLElement | null;
      if (destino?.closest("input, textarea, select, [contenteditable=true], dialog")) return;
      const ruta = { f: fiado, p: pago }[e.key.toLowerCase()];
      if (!ruta) return;
      e.preventDefault();
      router.push(ruta);
    }
    window.addEventListener("keydown", alApretar);
    return () => window.removeEventListener("keydown", alApretar);
  }, [router, fiado, pago]);

  return (
    <div className="flex gap-2.5">
      <BotonLink href={fiado} variante="fiado" tamano="mitad" aria-keyshortcuts="F">
        Anotar fiado
      </BotonLink>
      <BotonLink href={pago} variante="pago" tamano="mitad" aria-keyshortcuts="P">
        Registrar pago
      </BotonLink>
    </div>
  );
}
