// Inicio. La lista de clientes la muestra el layout; en computadora, a la derecha va esta ayuda
// hasta que elijas un cliente. En el celular no se ve.
export default function Inicio() {
  return (
    <div className="hidden flex-1 flex-col items-center justify-center gap-2 p-8 text-center lg:flex">
      <p className="text-21 font-bold">Elegí un cliente de la lista</p>
      <p className="max-w-md text-gris">
        Ahí vas a ver cuánto te debe, sus movimientos, y vas a poder anotar un fiado o registrar un pago.
      </p>
    </div>
  );
}
