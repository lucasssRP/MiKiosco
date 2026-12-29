import { expect, test, type Page } from "@playwright/test";
import { crearCliente, crearCuentaConKiosco, listaClientes, movimientos, saldoCliente, totalTeDeben } from "./ayuda";

// La app como se usa en el celular: pantalla chica, dedo y sin teclado físico.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

async function teclear(page: Page, teclas: string[]) {
  for (const t of teclas) await page.getByRole("button", { name: t, exact: true }).filter({ visible: true }).tap();
}

test("en el celular se ve una pantalla por vez y se anota con el teclado de la pantalla", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Ana" });
  await expect(listaClientes(page)).toHaveCount(0); // en la cuenta no se ve la lista
  await page.getByRole("link", { name: "Volver" }).filter({ visible: true }).tap();
  await expect(listaClientes(page).getByRole("link")).toHaveCount(1);

  // Desde el inicio, "Anotar fiado" pide primero elegir el cliente.
  await page.getByRole("link", { name: "Anotar fiado" }).filter({ visible: true }).tap();
  await expect(page.getByText("¿A quién le anotás?")).toBeVisible();
  await page.getByLabel("Buscar cliente").filter({ visible: true }).fill("ana");
  await listaClientes(page).getByRole("link", { name: /Ana/ }).tap();

  await expect(page.getByText("para PRUEBA Ana").filter({ visible: true })).toBeVisible();
  const monto = page.getByLabel("Monto en pesos").filter({ visible: true });
  await teclear(page, ["3", "6", "00", "Borrar", "Borrar", "00"]);
  await expect(monto).toHaveValue(/3\.600$/);
  await page.getByRole("button", { name: "+ $ 500" }).filter({ visible: true }).tap();
  await expect(page.getByText("Va a deber $ 4.100").filter({ visible: true })).toBeVisible();
  await page.getByLabel("Qué se llevó (opcional)").filter({ visible: true }).fill("Pan");
  await page.getByRole("button", { name: "Guardar fiado" }).filter({ visible: true }).tap();

  await expect(saldoCliente(page)).toHaveText("$ 4.100");
  await expect(movimientos(page)).toHaveCount(1);
  await expect(movimientos(page)).toContainText("Pan");

  // Con el "atrás" del teléfono no reaparece el monto ya guardado.
  await page.goBack();
  await expect(monto).toHaveValue("");
  await page.goForward();

  await page.getByRole("link", { name: "Volver" }).filter({ visible: true }).tap();
  await expect(totalTeDeben(page)).toHaveText("$ 4.100");
  await expect(listaClientes(page).getByRole("link")).toContainText(["hoy"]);
});
