import type { ReactNode } from "react";

// Caja del lado derecho de la libreta (detalle, alta, edición).
export function Panel({ titulo, children }: { titulo?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex w-full max-w-4xl flex-col gap-6 p-6 lg:p-8">
      {titulo && <h1 className="text-4xl font-bold break-words">{titulo}</h1>}
      {children}
    </div>
  );
}
