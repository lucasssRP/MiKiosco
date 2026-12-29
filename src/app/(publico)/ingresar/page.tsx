import Link from "next/link";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { FormularioIngresar } from "./FormularioIngresar";

export default function Ingresar() {
  return (
    <TarjetaPublica titulo="Ingresar">
      <FormularioIngresar />
      <p>
        <Link href="/olvide-mi-contrasena" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
          Olvidé mi contraseña
        </Link>
      </p>
      <p>
        ¿No tenés cuenta?{" "}
        <Link href="/crear-cuenta" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
          Crear cuenta
        </Link>
      </p>
    </TarjetaPublica>
  );
}
