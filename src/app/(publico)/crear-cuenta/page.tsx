import Link from "next/link";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { FormularioCrearCuenta } from "./FormularioCrearCuenta";

export default function CrearCuenta() {
  return (
    <TarjetaPublica titulo="Crear cuenta">
      <FormularioCrearCuenta />
      <p>
        ¿Ya tenés cuenta?{" "}
        <Link href="/ingresar" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
          Ingresar
        </Link>
      </p>
    </TarjetaPublica>
  );
}
