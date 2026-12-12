import { Aviso } from "@/components/Aviso";

// Provisorio (paso 3.1): en el paso 3.2 acá va el formulario para ingresar.
export default function Ingresar() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 p-8 text-center">
      <h1 className="text-5xl font-bold">Ingresar</h1>
      <Aviso tipo="info" titulo="Acá va a estar el formulario para ingresar." />
    </main>
  );
}
