import { salir } from "@/lib/acciones/cuenta";
import { claseBoton } from "./Botones";

// Botón "Salir": cierra la sesión en el servidor y te lleva a "Ingresar".
export function BotonSalir({ className = "" }: { className?: string }) {
  return (
    <form action={salir}>
      <button type="submit" className={claseBoton("secundario", "chico", className)}>
        Salir
      </button>
    </form>
  );
}
