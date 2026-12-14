import { Suspense } from "react";
import { PanelClientes } from "@/components/fiado/PanelClientes";

// Pantalla principal de la libreta: lista de clientes a la izquierda y, a la derecha,
// lo que elijas (detalle de un cliente, alta, edición). En pantallas chicas (más adelante,
// celular) las dos partes quedan una debajo de la otra.
export default function LayoutLibreta({ children }: LayoutProps<"/">) {
  return (
    <div className="grid flex-1 grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <aside className="border-b-2 border-gray-200 lg:border-b-0 lg:border-r-2">
        <Suspense fallback={<p className="p-6 text-xl">Cargando clientes…</p>}>
          <PanelClientes />
        </Suspense>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
