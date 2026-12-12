import { Suspense } from "react";
import { exigirUsuario } from "@/lib/sesion";

async function UsuarioActual() {
  const usuario = await exigirUsuario();
  return <span className="text-lg text-gray-700">{usuario.email}</span>;
}

// Marco de todas las páginas privadas: barra de arriba con el nombre de la app y el usuario.
export default function LayoutPrivado({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-gray-200 px-8 py-4">
        <p className="text-2xl font-bold">MiKiosco</p>
        <Suspense fallback={null}>
          <UsuarioActual />
        </Suspense>
      </header>
      {children}
    </>
  );
}
