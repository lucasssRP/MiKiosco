import Link from "next/link";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { FormularioRecuperar } from "./FormularioRecuperar";

export default function OlvideMiContrasena() {
  return (
    <TarjetaPublica titulo="Olvidé mi contraseña">
      <FormularioRecuperar />
      <p>
        <Link href="/ingresar" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
          Volver a Ingresar
        </Link>
      </p>
    </TarjetaPublica>
  );
}
