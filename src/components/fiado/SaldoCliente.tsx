import { MontoGrande } from "./MontoGrande";

// Lo que debe el cliente en grande (o si está al día, o tiene saldo a favor).
export function SaldoCliente({ saldoCentavos, pagos }: { saldoCentavos: number; pagos: string }) {
  const [titulo, color] =
    saldoCentavos > 0
      ? ["Te debe", "text-azul"]
      : saldoCentavos < 0
        ? ["Tiene a favor", "text-verde"]
        : ["Está al día", "text-verde"];
  return (
    <div className="px-5 pt-2 pb-5 text-gris">
      <p>{titulo}</p>
      <MontoGrande centavos={Math.abs(saldoCentavos)} className={color} data-testid="saldo-cliente" />
      <p className="text-15">{pagos}</p>
    </div>
  );
}
