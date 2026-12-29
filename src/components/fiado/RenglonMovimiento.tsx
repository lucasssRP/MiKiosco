"use client";

import { useActionState, useLayoutEffect, useRef, useState } from "react";
import { Boton } from "@/components/Botones";
import { Campo, MensajeFormulario } from "@/components/Formulario";
import { anular, type EstadoMovimiento } from "@/lib/acciones/movimientos";

type Props = {
  id: string;
  dia: string;
  anio: number | null;
  titulo: string;
  detalle: string | null;
  monto: string;
  esPago: boolean;
  anulacion: string | null; // Si está anulado, por qué.
  resumen: string;
  fechaCompleta: string;
  largoMotivo: number;
};

const claseRenglon = "flex min-h-16 w-full items-center border-b border-renglon py-2 text-left";

// Un renglón de la cuenta. Al tocarlo se abre el detalle, con la opción de anularlo.
export function RenglonMovimiento(props: Props) {
  const { dia, anio, titulo, detalle, monto, esPago, anulacion } = props;
  const ventana = useRef<HTMLDialogElement>(null);
  const anulado = anulacion !== null;

  const contenido = (
    <>
      <span className="flex w-18 shrink-0 flex-col text-center text-14 text-gris">
        {dia}
        {anio && <span className="text-13">{anio}</span>}
      </span>
      <span className="flex min-w-0 flex-1 flex-col pr-3 pl-3.5">
        <span className={`font-semibold break-words ${anulado ? "text-gris line-through" : ""}`}>{titulo}</span>
        {(anulacion ?? detalle) && <span className="text-13 break-words text-gris">{anulacion ?? detalle}</span>}
      </span>
      <span
        className={`shrink-0 pr-5 text-17 font-bold whitespace-nowrap ${anulado ? "text-gris line-through" : esPago ? "text-verde" : ""}`}
      >
        {monto}
      </span>
    </>
  );

  return (
    <li data-testid="movimiento" data-anulado={anulado ? "si" : "no"}>
      {anulado ? (
        <div className={claseRenglon}>{contenido}</div>
      ) : (
        <>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => ventana.current?.showModal()}
            className={`${claseRenglon} cursor-pointer hover:bg-azul-suave focus-visible:bg-azul-suave`}
          >
            {contenido}
          </button>
          <VentanaMovimiento ventana={ventana} {...props} />
        </>
      )}
    </li>
  );
}

// Detalle del movimiento y anulación, en dos pasos para no anular sin querer.
// Anular no borra: el movimiento queda tachado y deja de contar en el saldo.
function VentanaMovimiento({
  ventana,
  id,
  titulo,
  detalle,
  resumen,
  fechaCompleta,
  largoMotivo,
}: Props & { ventana: React.RefObject<HTMLDialogElement | null> }) {
  const [anulando, setAnulando] = useState(false);
  const [estado, accion, enviando] = useActionState<EstadoMovimiento, FormData>(async (anterior, datos) => {
    const resultado = await anular(anterior, datos);
    if (resultado.exito) ventana.current?.close();
    return resultado;
  }, {});

  // Si salís de la pantalla con la ventana abierta, que no siga abierta al volver.
  useLayoutEffect(() => {
    const actual = ventana.current;
    return () => actual?.close();
  }, [ventana]);

  return (
    <dialog
      ref={ventana}
      aria-label={anulando ? "Anular movimiento" : "Detalle del movimiento"}
      onClose={() => setAnulando(false)}
      className="m-auto w-[calc(100%-2.5rem)] max-w-md rounded-2xl p-5 text-tinta backdrop:bg-tinta/50"
    >
      <h2 className="text-21 leading-tight font-bold">{anulando ? "¿Anular este movimiento?" : resumen}</h2>
      <p className="mt-1 text-gris">
        {anulando ? `${resumen} del ${fechaCompleta}` : fechaCompleta}
        {detalle && ` · ${titulo}`}
      </p>

      {anulando ? (
        <form action={accion} className="mt-4 flex flex-col gap-4">
          <p className="text-15">No se borra: queda tachado y deja de contar en el saldo. No se puede deshacer.</p>
          {estado.error && <MensajeFormulario tipo="error">{estado.error}</MensajeFormulario>}
          <input type="hidden" name="movimiento_id" value={id} />
          <Campo
            etiqueta="Motivo"
            name="motivo"
            required
            autoFocus
            autoComplete="off"
            maxLength={largoMotivo}
            placeholder="Ej.: lo anoté dos veces"
          />
          <Boton type="submit" variante="peligro" tamano="mediano" disabled={enviando}>
            {enviando ? "Anulando…" : "Sí, anular"}
          </Boton>
          <Boton variante="secundario" tamano="mediano" onClick={() => ventana.current?.close()}>
            No, volver
          </Boton>
        </form>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          <Boton variante="peligro" tamano="mediano" onClick={() => setAnulando(true)}>
            Anular este movimiento
          </Boton>
          <Boton variante="secundario" tamano="mediano" onClick={() => ventana.current?.close()}>
            Cerrar
          </Boton>
        </div>
      )}
    </dialog>
  );
}
