import { FormularioCliente } from "@/components/fiado/FormularioCliente";
import { Pantalla } from "@/components/fiado/Pantalla";
import { ReiniciarAlSalir } from "@/components/ReiniciarAlSalir";
import {
  LARGO_MAXIMO_NOMBRE_CLIENTE,
  LARGO_MAXIMO_NOTA_CLIENTE,
  LARGO_MAXIMO_TELEFONO,
} from "@/lib/datos/clientes";

export const metadata = { title: "Nuevo cliente · MiKiosco" };

export default function NuevoCliente() {
  return (
    <Pantalla volverA="/" titulo="Nuevo cliente">
      <ReiniciarAlSalir>
        <FormularioCliente
          largos={{ nombre: LARGO_MAXIMO_NOMBRE_CLIENTE, telefono: LARGO_MAXIMO_TELEFONO, nota: LARGO_MAXIMO_NOTA_CLIENTE }}
        />
      </ReiniciarAlSalir>
    </Pantalla>
  );
}
