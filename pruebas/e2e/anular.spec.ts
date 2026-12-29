import { expect, test, type Locator } from "@playwright/test";
import { anotar, crearCliente, crearCuentaConKiosco, movimientos, saldoCliente, totalTeDeben } from "./ayuda";

test("anular un movimiento pide confirmación y motivo, y lo deja tachado", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Eli" });
  await anotar(page, "fiado", "1.500", "Compra grande");
  await anotar(page, "fiado", "300", "Anotado por error");
  await anotar(page, "pago", "700");
  await expect(saldoCliente(page)).toHaveText("$ 1.100");

  const erroneo = movimientos(page).filter({ hasText: "Anotado por error" });
  const detalle = page.getByRole("dialog", { name: "Detalle del movimiento" });
  const ventana = page.getByRole("dialog", { name: "Anular movimiento" });
  const abrirAnular = async (movimiento: Locator) => {
    await movimiento.getByRole("button").click();
    await detalle.getByRole("button", { name: "Anular este movimiento" }).click();
  };


  // "No, volver" no anula nada.
  await abrirAnular(erroneo);
  await expect(ventana).toBeVisible();
  await expect(ventana).toContainText("Fiado de $ 300");
  await ventana.getByRole("button", { name: "No, volver" }).click();
  await expect(ventana).toBeHidden();
  await expect(saldoCliente(page)).toHaveText("$ 1.100");

  // Sin motivo no se puede (el navegador lo pide), y con motivo se anula con Enter.
  await abrirAnular(erroneo);
  const motivo = ventana.getByLabel("Motivo");
  await expect(motivo).toBeFocused();
  await ventana.getByRole("button", { name: "Sí, anular" }).click();
  await expect(ventana).toBeVisible();
  await motivo.fill("Lo anoté dos veces");
  await motivo.press("Enter");
  await expect(ventana).toBeHidden();

  await expect(saldoCliente(page)).toHaveText("$ 800");
  await expect(totalTeDeben(page)).toHaveText("$ 800");
  await expect(erroneo).toHaveAttribute("data-anulado", "si");
  await expect(erroneo).toContainText("Anulado");
  await expect(erroneo).toContainText("Lo anoté dos veces");
  await expect(erroneo.locator(".line-through")).toHaveCount(2); // el texto y el monto
  await expect(erroneo.getByRole("button")).toHaveCount(0);
  await expect(movimientos(page)).toHaveCount(3);

  // Un pago anulado vuelve a sumar a la deuda.
  const pago = movimientos(page).filter({ hasText: "− $ 700" });
  await abrirAnular(pago);
  await ventana.getByLabel("Motivo").fill("No pagó, era otro cliente");
  await ventana.getByRole("button", { name: "Sí, anular" }).click();
  await expect(saldoCliente(page)).toHaveText("$ 1.500");
  await expect(page.getByText("Todavía no hizo ningún pago").filter({ visible: true })).toBeVisible();

  // Después de recargar, todo sigue igual (lo guardó la base).
  await page.reload();
  await expect(saldoCliente(page)).toHaveText("$ 1.500");
  await expect(page.locator("[data-testid=movimiento][data-anulado=si]").filter({ visible: true })).toHaveCount(2);
});
