import { Suspense } from "react";
import { BarraPrivada } from "@/components/BarraPrivada";
import { PanelClientes } from "@/components/fiado/PanelClientes";
import { ZonaLista } from "@/components/fiado/ZonaLista";

// Marco de la libreta.
// - Celular: una pantalla por vez. En el inicio se ve la lista; en las demás, solo esa pantalla.
// - Computadora: la lista a la izquierda y, a la derecha, lo que elijas. Cada lado se desplaza por separado.
export default function LayoutLibreta({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col lg:h-dvh lg:flex-none">
      <BarraPrivada enLibreta />
      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Suspense fallback={null}>
          <ZonaLista>
            <Suspense fallback={<p className="p-5">Cargando clientes…</p>}>
              <PanelClientes />
            </Suspense>
          </ZonaLista>
        </Suspense>
        <main className="flex min-w-0 flex-col lg:col-start-2 lg:row-start-1 lg:overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
