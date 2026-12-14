// Inicio: a la izquierda está la lista; a la derecha, una ayuda hasta que elijas un cliente.
export default function Inicio() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-3xl font-bold">Elegí un cliente de la lista</p>
      <p className="max-w-xl text-xl text-gray-700">
        Ahí vas a ver cuánto te debe, sus movimientos, y vas a poder anotar un fiado o registrar un pago.
      </p>
    </div>
  );
}
