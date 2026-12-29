import { BotonLink, claseBoton } from "@/components/Botones";
import { IconoWhatsApp } from "@/components/Iconos";
import { telefonoParaWhatsApp } from "@/lib/whatsapp";

// Por qué no se le puede mandar un recordatorio a este cliente (null = se puede).
export function motivoSinRecordatorio(telefono: string | null, saldoCentavos: number): string | null {
  const numero = telefonoParaWhatsApp(telefono);
  if (!numero.ok) return numero.motivo;
  return saldoCentavos <= 0 ? "No te debe nada, no hay nada que recordarle." : null;
}

// Botón "Recordar por WhatsApp" de la cuenta. Si no se puede, queda desactivado y explica por qué.
export function RecordarPorWhatsApp({
  clienteId,
  telefono,
  saldoCentavos,
}: {
  clienteId: string;
  telefono: string | null;
  saldoCentavos: number;
}) {
  const motivo = motivoSinRecordatorio(telefono, saldoCentavos);
  const contenido = (
    <>
      <IconoWhatsApp />
      Recordar por WhatsApp
    </>
  );
  if (!motivo) {
    return (
      <BotonLink href={`/clientes/${clienteId}/whatsapp`} variante="whatsapp" tamano="mediano" className="w-full">
        {contenido}
      </BotonLink>
    );
  }
  return (
    <div className="flex flex-col gap-1.5">
      <button type="button" disabled aria-describedby="motivo-whatsapp" className={claseBoton("whatsapp", "mediano", "w-full")}>
        {contenido}
      </button>
      <p id="motivo-whatsapp" className="text-13 text-gris">
        {motivo}
      </p>
    </div>
  );
}
