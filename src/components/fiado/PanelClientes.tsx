import { listarClientes } from "@/lib/datos/clientes";
import { exigirKiosco } from "@/lib/datos/kioscos";
import { ListaClientes } from "./ListaClientes";

// Parte del servidor: busca los clientes con su saldo y se los pasa a la lista.
export async function PanelClientes() {
  const [kiosco, clientes] = await Promise.all([exigirKiosco(), listarClientes()]);
  return <ListaClientes nombreKiosco={kiosco.nombre} clientes={clientes} />;
}
