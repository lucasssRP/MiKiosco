import "server-only";
import { notFound, redirect } from "next/navigation";
import { calcularSaldo } from "../saldos";
import { obtenerCliente } from "./clientes";
import { listarMovimientos } from "./movimientos";

// Para las pantallas "Anotar fiado" y "Registrar pago": el cliente con su saldo.
// Si no existe, muestra "no encontrado". Si está archivado, vuelve a su cuenta (ahí se puede activar).
export async function obtenerClienteParaAnotar(id: string) {
  const [cliente, movimientos] = await Promise.all([obtenerCliente(id), listarMovimientos(id)]);
  if (!cliente) notFound();
  if (!cliente.activo) redirect(`/clientes/${cliente.id}`);
  return { cliente, saldoCentavos: calcularSaldo(movimientos).saldoCentavos };
}
