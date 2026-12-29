"use client";

import Link from "next/link";
import { useState } from "react";
import { claseBoton } from "@/components/Botones";
import { claseCampo } from "@/components/Formulario";
import { IconoWhatsApp } from "@/components/Iconos";
import { linkWhatsApp, mensajeRecordatorio, type TonoMensaje } from "@/lib/whatsapp";
import { BotonOpcion } from "./BotonOpcion";
import { BarraInferior } from "./Pantalla";

const TONOS: { tono: TonoMensaje; texto: string }[] = [
  { tono: "amable", texto: "Amable" },
  { tono: "cortito", texto: "Cortito" },
  { tono: "firme", texto: "Más firme" },
];

type Props = {
  numero: string;
  nombreCliente: string;
  nombreKiosco: string;
  saldoTexto: string;
  alias: string | null;
  detalle: string[];
};

// Armar el recordatorio: elegís el tono y qué incluir, lo podés cambiar a mano y se abre el chat
// con el mensaje escrito. La app no manda nada: el "enviar" lo tocás vos en WhatsApp.
export function ArmarRecordatorio({ numero, nombreCliente, nombreKiosco, saldoTexto, alias, detalle }: Props) {
  const [tono, setTono] = useState<TonoMensaje>("amable");
  const [conAlias, setConAlias] = useState(alias !== null);
  const [conDetalle, setConDetalle] = useState(false);
  const [aMano, setAMano] = useState<string | null>(null); // Texto cambiado a mano (null = el armado).

  const armado = mensajeRecordatorio(tono, {
    nombreCliente,
    nombreKiosco,
    saldoTexto,
    alias: conAlias ? alias : null,
    detalle: conDetalle ? detalle : [],
  });
  const mensaje = aMano ?? armado;

  // Elegir otra opción vuelve al mensaje armado.
  function elegir(cambio: () => void) {
    setAMano(null);
    cambio();
  }

  return (
    <>
      <div className="flex flex-col gap-2 px-5 pt-2 pb-5">
        <p id="tono" className="text-14 font-semibold">
          Cómo se lo decís
        </p>
        <div role="group" aria-labelledby="tono" className="flex gap-2">
          {TONOS.map((t) => (
            <BotonOpcion key={t.tono} elegido={tono === t.tono} onClick={() => elegir(() => setTono(t.tono))}>
              {t.texto}
            </BotonOpcion>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 bg-verde-suave px-5 py-7">
        {aMano === null ? (
          <p
            data-testid="mensaje"
            className="rounded-[18px] rounded-br-sm bg-white p-4.5 text-18 leading-[1.45] break-words whitespace-pre-line"
          >
            <ConNegrita texto={mensaje} />
          </p>
        ) : (
          <textarea
            aria-label="Mensaje"
            autoFocus
            rows={9}
            value={aMano}
            onChange={(e) => setAMano(e.target.value)}
            className={`${claseCampo} field-sizing-content min-h-40 rounded-[18px] p-4.5 text-18 leading-[1.45]`}
          />
        )}
        <button
          type="button"
          onClick={() => setAMano(aMano === null ? armado : null)}
          className="h-11 cursor-pointer self-end rounded-xl bg-white px-4 text-15 font-semibold text-verde hover:bg-tecla"
        >
          {aMano === null ? "Cambiar el mensaje" : "Volver al original"}
        </button>
      </div>

      <div className="flex flex-col gap-1 p-5">
        {alias ? (
          <Casilla marcada={conAlias} alCambiar={(v) => elegir(() => setConAlias(v))}>
            Incluir mi alias para transferir
          </Casilla>
        ) : (
          <Link href="/kiosco" className="flex min-h-11 items-center font-semibold text-verde underline">
            Cargar mi alias para transferir
          </Link>
        )}
        <Casilla marcada={conDetalle} alCambiar={(v) => elegir(() => setConDetalle(v))}>
          Incluir el detalle de lo que llevó
        </Casilla>
      </div>

      <p className="mt-auto px-5 text-center text-14 text-gris">Se abre el chat con el mensaje escrito. Vos lo enviás.</p>
      <BarraInferior className="mt-0! bg-white">
        <a
          href={linkWhatsApp(numero, mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className={claseBoton("pago", "grande", "w-full")}
        >
          <IconoWhatsApp />
          Abrir WhatsApp
        </a>
      </BarraInferior>
    </>
  );
}

function Casilla({
  marcada,
  alCambiar,
  children,
}: {
  marcada: boolean;
  alCambiar: (marcada: boolean) => void;
  children: string;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" checked={marcada} onChange={(e) => alCambiar(e.target.checked)} className="size-6 accent-verde" />
      {children}
    </label>
  );
}

// Muestra los *asteriscos* como negrita, igual que WhatsApp.
function ConNegrita({ texto }: { texto: string }) {
  return texto.split(/\*([^*\n]+)\*/).map((parte, i) => (i % 2 ? <strong key={i}>{parte}</strong> : parte));
}
