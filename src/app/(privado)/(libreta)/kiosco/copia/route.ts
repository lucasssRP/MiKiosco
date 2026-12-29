import { obtenerCopia } from "@/lib/datos/copia";
import { fechaParaArchivo } from "@/lib/fechas";

// Descarga la copia de la libreta. obtenerCopia verifica la sesión: sin ingresar, manda a "Ingresar".
export async function GET() {
  const copia = await obtenerCopia();
  return new Response(copia, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="mikiosco-${fechaParaArchivo(new Date())}.csv"`,
      "Cache-Control": "private, no-store", // Son datos privados: que nadie los guarde en el camino.
    },
  });
}
