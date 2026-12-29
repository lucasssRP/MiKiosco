import Link from "next/link";
import { MensajeFormulario } from "@/components/Formulario";
import { TarjetaPublica } from "@/components/TarjetaPublica";

export default function LinkVencido() {
  return (
    <TarjetaPublica titulo="El link no funcionó">
      <MensajeFormulario tipo="error">
        El link venció, ya se usó o se abrió en otro navegador. Los links duran una hora y sirven una sola vez.
        Abrilo en el mismo navegador donde lo pediste.
      </MensajeFormulario>
      <p className="flex flex-col gap-2">
        <Link href="/olvide-mi-contrasena" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
          Pedir un link nuevo para cambiar la contraseña
        </Link>
        <Link href="/ingresar" className="inline-flex min-h-11 items-center font-semibold text-azul underline">
          Volver a Ingresar
        </Link>
      </p>
    </TarjetaPublica>
  );
}
