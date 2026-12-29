"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { Boton, BotonLink } from "@/components/Botones";
import { Campo, MensajeFormulario } from "@/components/Formulario";
import { anotar, type EstadoMovimiento } from "@/lib/acciones/movimientos";

type Tipo = "fiado" | "pago";

const TEXTOS: Record<Tipo, { boton: string; titulo: string; guardar: string; atajo: string }> = {
  fiado: { boton: "Anotar fiado", titulo: "Anotar fiado", guardar: "Guardar fiado", atajo: "f" },
  pago: { boton: "Registrar pago", titulo: "Registrar pago", guardar: "Guardar pago", atajo: "p" },
};

// Botones "Anotar fiado" y "Registrar pago". Al tocarlos aparece el formulario con el
// cursor en el monto: escribís, Enter y listo. Escape cancela.
// Atajos de teclado: F abre "Anotar fiado" y P abre "Registrar pago".
export function AnotarMovimiento({ clienteId, largoNota }: { clienteId: string; largoNota: number }) {
  const router = useRouter();
  const [tipo, setTipo] = useState<Tipo | null>(null);
  const [estado, accion, enviando] = useActionState<EstadoMovimiento, FormData>(async (anterior, datos) => {
    const resultado = await anotar(anterior, datos);
    if (resultado.exito) setTipo(null);
    return resultado;
  }, {});

  useEffect(() => {
    function alApretar(e: KeyboardEvent) {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const destino = e.target as HTMLElement | null;
      if (destino?.closest("input, textarea, select, [contenteditable=true], dialog")) return;
      const tecla = e.key.toLowerCase();
      if (tecla === "f" || tecla === "p") {
        e.preventDefault();
        if (tecla === "f") router.push(`/clientes/${clienteId}/fiado`);
        else setTipo("pago");
      }
    }
    window.addEventListener("keydown", alApretar);
    return () => window.removeEventListener("keydown", alApretar);
  }, [clienteId, router]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2.5">
        <BotonLink href={`/clientes/${clienteId}/fiado`} variante="fiado" className="flex-1 px-2 text-17">
          Anotar fiado
        </BotonLink>
        {(["pago"] as const).map((t) => (
          <Boton
            key={t}
            variante={t}
            aria-expanded={tipo === t}
            aria-keyshortcuts={TEXTOS[t].atajo.toUpperCase()}
            className="flex-1 px-2 text-17"
            onClick={() => setTipo(t)}
          >
            {TEXTOS[t].boton}
          </Boton>
        ))}
      </div>

      {estado.exito && !tipo && <MensajeFormulario tipo="exito">{estado.exito}</MensajeFormulario>}

      {tipo && (
        <form
          key={tipo}
          action={accion}
          onKeyDown={(e) => e.key === "Escape" && setTipo(null)}
          className={`flex flex-col gap-4 rounded-2xl border-4 p-5 ${
            tipo === "fiado" ? "border-red-700 bg-red-50" : "border-green-700 bg-green-50"
          }`}
          aria-label={TEXTOS[tipo].titulo}
        >
          <h2 className="text-2xl font-bold">{TEXTOS[tipo].titulo}</h2>
          {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
          <input type="hidden" name="tipo" value={tipo} />
          <input type="hidden" name="cliente_id" value={clienteId} />
          <Campo
            etiqueta="Monto en pesos"
            name="monto"
            inputMode="decimal"
            autoComplete="off"
            autoFocus
            required
            placeholder="Por ejemplo: 18.500"
          />
          <Campo etiqueta="Nota (opcional)" name="nota" autoComplete="off" maxLength={largoNota} placeholder="Por ejemplo: pan y leche" />
          <div className="flex gap-2.5">
            <Boton type="submit" variante={tipo} disabled={enviando} className="min-w-48 flex-1">
              {enviando ? "Guardando…" : TEXTOS[tipo].guardar}
            </Boton>
            <Boton variante="secundario" onClick={() => setTipo(null)}>
              Cancelar
            </Boton>
          </div>
          <p className="text-base text-gray-700">Enter guarda · Escape cancela</p>
        </form>
      )}
    </div>
  );
}
