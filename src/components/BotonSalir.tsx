import { salir } from "@/lib/acciones/cuenta";

// Botón "Salir": cierra la sesión en el servidor y te lleva a "Ingresar".
export function BotonSalir() {
  return (
    <form action={salir}>
      <button
        type="submit"
        className="rounded-xl border-2 border-gray-700 px-5 py-2 text-lg font-semibold hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-gray-300"
      >
        Salir
      </button>
    </form>
  );
}
