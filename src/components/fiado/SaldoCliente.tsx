import type { Saldo } from "@/lib/saldos";
import { formatearPesos } from "@/lib/montos";

// Recuadro grande con lo que debe el cliente (o si está al día, o tiene saldo a favor).
export function SaldoCliente({ saldo }: { saldo: Saldo }) {
  const { saldoCentavos } = saldo;
  const [titulo, color] =
    saldoCentavos > 0
      ? ["Te debe", "border-red-700 bg-red-50 text-red-900"]
      : saldoCentavos < 0
        ? ["Tiene a favor", "border-green-700 bg-green-50 text-green-900"]
        : ["Está al día", "border-gray-300 bg-gray-50 text-gray-900"];

  return (
    <div className={`rounded-2xl border-4 p-6 ${color}`}>
      <p className="text-2xl">{titulo}</p>
      <p className="text-5xl font-bold" data-testid="saldo-cliente">
        {formatearPesos(Math.abs(saldoCentavos))}
      </p>
      <p className="mt-2 text-lg">
        Fiado en total {formatearPesos(saldo.totalFiadoCentavos)} · Pagó {formatearPesos(saldo.totalPagadoCentavos)}
      </p>
    </div>
  );
}
