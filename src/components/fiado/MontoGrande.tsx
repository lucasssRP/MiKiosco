import type { ComponentProps } from "react";
import { formatearPesos } from "@/lib/montos";

// El monto principal de una pantalla. Si es muy largo se achica, para que entre en un renglón.
export function MontoGrande({ centavos, className = "", ...resto }: { centavos: number } & ComponentProps<"p">) {
  const texto = formatearPesos(centavos);
  return (
    <p
      className={`leading-[1.1] font-extrabold tracking-[-0.02em] whitespace-nowrap ${texto.length > 10 ? "text-40" : "text-56"} ${className}`}
      {...resto}
    >
      {texto}
    </p>
  );
}
