// Se muestra a la derecha de la lista cuando el cliente no existe (o es de otro kiosco).
export default function ClienteNoEncontrado() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-3xl font-bold">No encontramos ese cliente</p>
      <p className="text-xl text-gray-700">Elegí uno de la lista.</p>
    </div>
  );
}
