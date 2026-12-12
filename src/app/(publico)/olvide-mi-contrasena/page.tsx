import Link from "next/link";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { FormularioRecuperar } from "./FormularioRecuperar";

export default function OlvideMiContrasena() {
  return (
    <TarjetaPublica titulo="Olvidé mi contraseña">
      <FormularioRecuperar />
      <p className="text-lg">
        <Link href="/ingresar" className="font-semibold text-blue-800 underline">
          Volver a Ingresar
        </Link>
      </p>
    </TarjetaPublica>
  );
}
