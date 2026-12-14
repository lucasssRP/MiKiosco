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
      <p className="flex flex-col gap-2 text-lg">
        <Link href="/olvide-mi-contrasena" className="font-semibold text-blue-800 underline">
          Pedir un link nuevo para cambiar la contraseña
        </Link>
        <Link href="/ingresar" className="font-semibold text-blue-800 underline">
          Volver a Ingresar
        </Link>
      </p>
    </TarjetaPublica>
  );
}
