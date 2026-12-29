import { BotonLink } from "@/components/Botones";

// Se muestra cuando el cliente no existe (o es de otro kiosco).
export default function ClienteNoEncontrado() {
  return (
    <div className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-4 p-8 text-center lg:min-h-0">
      <p className="text-21 font-bold">No encontramos ese cliente</p>
      <BotonLink href="/" variante="secundario" tamano="mediano">
        Volver a la lista
      </BotonLink>
    </div>
  );
}
