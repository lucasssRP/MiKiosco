import { expect, test } from "@playwright/test";
import { anotar, crearCliente, crearCuentaConKiosco, movimientos, saldoCliente, totalTeDeben } from "./ayuda";

test("anular un movimiento pide confirmación y motivo, y lo deja tachado", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Eli" });
  await anotar(page, "fiado", "1.500", "Compra grande");
  await anotar(page, "fiado", "300", "Anotado por error");
  await anotar(page, "pago", "700");
  await expect(saldoCliente(page)).toHaveText("$ 1.100");

  const erroneo = movimientos(page).filter({ hasText: "Anotado por error" });
  const ventana = page.getByRole("dialog", { name: "Anular movimiento" });

  // "No, volver" no anula nada.
  await erroneo.getByRole("button", { name: "Anular" }).click();
  await expect(ventana).toBeVisible();
  await expect(ventana).toContainText("Fiado de $ 300");
  await ventana.getByRole("button", { name: "No, volver" }).click();
  await expect(ventana).toBeHidden();
  await expect(saldoCliente(page)).toHaveText("$ 1.100");

  // Sin motivo no se puede (el navegador lo pide), y con motivo se anula con Enter.
  await erroneo.getByRole("button", { name: "Anular" }).click();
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
  await expect(erroneo.locator(".line-through")).toBeVisible();
  await expect(erroneo.getByRole("button", { name: "Anular" })).toHaveCount(0);
  await expect(movimientos(page)).toHaveCount(3);

  // Un pago anulado vuelve a sumar a la deuda.
  const pago = movimientos(page).filter({ hasText: "Pago $ 700" });
  await pago.getByRole("button", { name: "Anular" }).click();
  await ventana.getByLabel("Motivo").fill("No pagó, era otro cliente");
  await ventana.getByRole("button", { name: "Sí, anular" }).click();
  await expect(saldoCliente(page)).toHaveText("$ 1.500");
  await expect(page.getByText("Fiado en total $ 1.500 · Pagó $ 0").filter({ visible: true })).toBeVisible();

  // Después de recargar, todo sigue igual (lo guardó la base).
  await page.reload();
  await expect(saldoCliente(page)).toHaveText("$ 1.500");
  await expect(page.locator("[data-testid=movimiento][data-anulado=si]").filter({ visible: true })).toHaveCount(2);
});
