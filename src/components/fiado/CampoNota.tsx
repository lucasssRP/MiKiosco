"use client";

import { useState } from "react";
import { claseCampo } from "@/components/Formulario";

// Nota opcional de un movimiento. Si al guardar hay un error, no se pierde lo escrito.
export function CampoNota({ etiqueta, largoMaximo }: { etiqueta: string; largoMaximo: number }) {
  const [nota, setNota] = useState("");
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-14 font-semibold">{etiqueta}</span>
      <input
        name="nota"
        autoComplete="off"
        maxLength={largoMaximo}
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        className={`${claseCampo} h-12 rounded-xl px-3.5 text-16`}
      />
    </label>
  );
}
