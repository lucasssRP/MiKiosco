import Link from "next/link";
import { Suspense } from "react";
import { BotonSalir } from "@/components/BotonSalir";
import { exigirUsuario } from "@/lib/sesion";

async function UsuarioActual() {
  const usuario = await exigirUsuario();
  return <span className="min-w-0 truncate text-15 text-gris">{usuario.email}</span>;
}

// Barra de arriba con el nombre de la app, el email del usuario y el botón "Salir".
// En la libreta se ve solo en computadora: en el celular, "Salir" está en "Mi kiosco".
export function BarraPrivada({ enLibreta = false }: { enLibreta?: boolean }) {
  return (
    <header
      className={`${enLibreta ? "hidden lg:flex" : "flex"} items-center justify-between gap-4 border-b border-renglon px-5 py-2`}
    >
      <p className="text-19 font-bold text-azul">MiKiosco</p>
      <div className="flex min-w-0 items-center gap-4">
        <Suspense fallback={null}>
          <UsuarioActual />
        </Suspense>
        {enLibreta && (
          <Link href="/kiosco" className="flex min-h-11 items-center text-15 font-semibold whitespace-nowrap text-azul hover:underline">
            Mi kiosco
          </Link>
        )}
        <BotonSalir />
      </div>
    </header>
  );
}
