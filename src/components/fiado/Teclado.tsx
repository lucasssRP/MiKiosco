import { IconoBorrar } from "@/components/Iconos";

const TECLAS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0"];
const clase =
  "flex h-(--alto-tecla) cursor-pointer touch-manipulation items-center justify-center rounded-[14px] text-24 font-semibold select-none active:brightness-90";

// Teclado de números en la pantalla. En la computadora con mouse no se muestra: se escribe con el
// teclado de verdad. No le saca el cursor al monto, así Enter sigue guardando.
export function Teclado({ alTocar }: { alTocar: (tecla: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2 px-5 lg:pointer-fine:hidden" onMouseDown={(e) => e.preventDefault()}>
      {TECLAS.map((t) => (
        <button key={t} type="button" onClick={() => alTocar(t)} className={`${clase} bg-tecla`}>
          {t}
        </button>
      ))}
      <button type="button" aria-label="Borrar" onClick={() => alTocar("borrar")} className={`${clase} bg-tecla-borrar text-azul`}>
        <IconoBorrar className="size-6.5" />
      </button>
    </div>
  );
}
