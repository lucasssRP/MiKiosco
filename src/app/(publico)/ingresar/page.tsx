import Link from "next/link";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { FormularioIngresar } from "./FormularioIngresar";

export default function Ingresar() {
  return (
    <TarjetaPublica titulo="Ingresar">
      <FormularioIngresar />
      <p className="text-lg">
        <Link href="/olvide-mi-contrasena" className="font-semibold text-blue-800 underline">
          Olvidé mi contraseña
        </Link>
      </p>
      <p className="text-lg">
        ¿No tenés cuenta?{" "}
        <Link href="/crear-cuenta" className="font-semibold text-blue-800 underline">
          Crear cuenta
        </Link>
      </p>
    </TarjetaPublica>
  );
}
