import { claseBoton } from "@/components/Botones";
import { IconoWhatsApp } from "@/components/Iconos";
import { formatearPesos } from "@/lib/montos";
import { linkWhatsApp, mensajeRecordatorio, telefonoParaWhatsApp } from "@/lib/whatsapp";

// Botón "Recordar por WhatsApp": abre WhatsApp con el mensaje ya escrito (nombre y saldo).
// Si no se puede (sin teléfono, teléfono incompleto o no debe nada), queda desactivado y explica por qué.
export function RecordarPorWhatsApp({
  nombreCliente,
  nombreKiosco,
  telefono,
  saldoCentavos,
}: {
  nombreCliente: string;
  nombreKiosco: string;
  telefono: string | null;
  saldoCentavos: number;
}) {
  const numero = telefonoParaWhatsApp(telefono);
  const motivo = !numero.ok ? numero.motivo : saldoCentavos <= 0 ? "No te debe nada, no hay nada que recordarle." : null;

  if (motivo || !numero.ok) {
    return (
      <div className="flex flex-col gap-1.5">
        <button type="button" disabled aria-describedby="motivo-whatsapp" className={claseBoton("whatsapp", "mediano", "w-full")}>
          <IconoWhatsApp />
          Recordar por WhatsApp
        </button>
        <p id="motivo-whatsapp" className="text-13 text-gris">
          {motivo}
        </p>
      </div>
    );
  }

  const mensaje = mensajeRecordatorio(nombreCliente, nombreKiosco, formatearPesos(saldoCentavos));
  return (
    <a
      href={linkWhatsApp(numero.numero, mensaje)}
      target="_blank"
      rel="noopener noreferrer"
      className={claseBoton("whatsapp", "mediano", "w-full")}
    >
      <IconoWhatsApp />
      Recordar por WhatsApp
    </a>
  );
}
