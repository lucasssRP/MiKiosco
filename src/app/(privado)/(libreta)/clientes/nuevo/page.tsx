import { FormularioCliente } from "@/components/fiado/FormularioCliente";
import { Panel } from "@/components/fiado/Panel";
import {
  LARGO_MAXIMO_NOMBRE_CLIENTE,
  LARGO_MAXIMO_NOTA_CLIENTE,
  LARGO_MAXIMO_TELEFONO,
} from "@/lib/datos/clientes";

export const metadata = { title: "Nuevo cliente · MiKiosco" };

export default function NuevoCliente() {
  return (
    <Panel titulo="Nuevo cliente">
      <FormularioCliente
        largos={{ nombre: LARGO_MAXIMO_NOMBRE_CLIENTE, telefono: LARGO_MAXIMO_TELEFONO, nota: LARGO_MAXIMO_NOTA_CLIENTE }}
      />
    </Panel>
  );
}
