import Link from "next/link";

// Página para direcciones que no existen.
export default function NoEncontrado() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-4xl font-bold">No encontramos esta página</h1>
      <Link href="/" className="text-xl font-semibold text-blue-800 underline">
        Volver al inicio
      </Link>
    </main>
  );
}
