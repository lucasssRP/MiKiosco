import Link from "next/link";
import { TarjetaPublica } from "@/components/TarjetaPublica";
import { FormularioCrearCuenta } from "./FormularioCrearCuenta";

export default function CrearCuenta() {
  return (
    <TarjetaPublica titulo="Crear cuenta">
      <FormularioCrearCuenta />
      <p className="text-lg">
        ¿Ya tenés cuenta?{" "}
        <Link href="/ingresar" className="font-semibold text-blue-800 underline">
          Ingresar
        </Link>
      </p>
    </TarjetaPublica>
  );
}
