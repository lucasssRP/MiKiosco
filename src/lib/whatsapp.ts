// Recordatorio por WhatsApp: arma un link wa.me con el mensaje ya escrito.
// No usa ningún servicio: el link abre WhatsApp (web o app) y el dueño toca "Enviar".

export type ResultadoTelefono = { ok: true; numero: string } | { ok: false; motivo: string };

// Convierte un teléfono argentino como lo escribe la gente al formato que pide WhatsApp:
// 54 + 9 + código de área (sin 0) + número (sin 15). Por ejemplo:
// "11 5555-0000", "011 15 5555-0000" y "+54 9 11 5555 0000" → "5491155550000".
export function telefonoParaWhatsApp(telefono: string | null | undefined): ResultadoTelefono {
  let cifras = (telefono ?? "").replace(/\D/g, "");
  if (!cifras) return { ok: false, motivo: "Este cliente no tiene teléfono. Agregalo en “Editar” para poder mandarle un recordatorio." };

  if (cifras.startsWith("00")) cifras = cifras.slice(2); // 0054...
  if (cifras.startsWith("54")) {
    cifras = cifras.slice(2);
    if (cifras.startsWith("9")) cifras = cifras.slice(1);
  }
  if (cifras.startsWith("0")) cifras = cifras.slice(1);

  // Con el "15" del celular quedan 12 cifras: se lo sacamos (el código de área tiene 2 a 4 cifras).
  if (cifras.length === 12) {
    for (const largoArea of [2, 3, 4]) {
      if (cifras.slice(largoArea, largoArea + 2) === "15") {
        cifras = cifras.slice(0, largoArea) + cifras.slice(largoArea + 2);
        break;
      }
    }
  }

  if (cifras.length !== 10) {
    return {
      ok: false,
      motivo: "El teléfono no parece un celular argentino completo. Cargalo con código de área, por ejemplo: 11 5555-0000.",
    };
  }
  return { ok: true, numero: `549${cifras}` };
}

export function mensajeRecordatorio(nombreCliente: string, nombreKiosco: string, saldoTexto: string): string {
  return `¡Hola ${nombreCliente}! Te escribo de ${nombreKiosco} para recordarte que tenés un saldo pendiente de ${saldoTexto}. Cuando puedas, pasá a saldarlo. ¡Gracias!`;
}

export function linkWhatsApp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
