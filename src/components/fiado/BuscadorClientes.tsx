import { IconoBuscar } from "@/components/Iconos";

export function BuscadorClientes({
  valor,
  alCambiar,
  autoFocus,
}: {
  valor: string;
  alCambiar: (texto: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <div className="px-5 pt-3.5 pb-2.5">
      <label className="flex h-12.5 items-center gap-2.5 rounded-xl border-[1.5px] border-borde px-3.5 text-gris focus-within:border-azul focus-within:outline-2 focus-within:outline-azul">
        <IconoBuscar className="size-5" />
        <input
          type="search"
          aria-label="Buscar cliente"
          placeholder="Buscar cliente"
          title="Por nombre o teléfono"
          autoFocus={autoFocus}
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          className="h-full min-w-0 flex-1 bg-transparent text-tinta outline-none placeholder:text-gris"
        />
      </label>
    </div>
  );
}
