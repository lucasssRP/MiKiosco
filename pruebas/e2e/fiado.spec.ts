import { expect, test } from "@playwright/test";
import {
  anotar,
  crearCliente,
  crearCuentaConKiosco,
  listaClientes,
  movimientos,
  saldoCliente,
  totalTeDeben,
} from "./ayuda";

test("anotar fiados y pagos actualiza el saldo, el total y el orden", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Ana" });
  await anotar(page, "fiado", "2.000");
  await crearCliente(page, { nombre: "PRUEBA Beto" });

  await anotar(page, "fiado", "18.500", "Pan y leche");
  await expect(saldoCliente(page)).toHaveText("$ 18.500");
  await expect(page.getByText("Te debe", { exact: true }).filter({ visible: true })).toBeVisible();
  await expect(totalTeDeben(page)).toHaveText("$ 20.500");

  // Beto debe más que Ana: queda primero en la lista.
  const filas = listaClientes(page).getByRole("link");
  await expect(filas.nth(0)).toContainText("PRUEBA Beto");
  await expect(filas.nth(0)).toContainText("$ 18.500");
  await expect(filas.nth(1)).toContainText("PRUEBA Ana");

  await anotar(page, "pago", "5000,50");
  await expect(saldoCliente(page)).toHaveText("$ 13.499,50");
  await expect(page.getByText("Pagó por última vez hoy").filter({ visible: true })).toBeVisible();
  await expect(totalTeDeben(page)).toHaveText("$ 15.499,50");

  // Historial: el más nuevo primero.
  await expect(movimientos(page)).toHaveCount(2);
  await expect(movimientos(page).nth(0)).toContainText("− $ 5.000,50");
  await expect(movimientos(page).nth(1)).toContainText("+ $ 18.500");
  await expect(movimientos(page).nth(1)).toContainText("Pan y leche");

  await expect(movimientos(page).nth(0)).toContainText("Pagó en efectivo");

  // Paga de más: queda saldo a favor, que no resta de lo que te deben los demás.
  await anotar(page, "pago", "14.000");
  await expect(page.getByText("Tiene a favor").filter({ visible: true })).toBeVisible();
  await expect(saldoCliente(page)).toHaveText("$ 500,50");
  await expect(totalTeDeben(page)).toHaveText("$ 2.000");
  await expect(filas.nth(1)).toContainText("A favor $ 500,50");
});

test("el monto se valida y se puede anotar solo con el teclado", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Carla" });

  // Atajo F: abre "Anotar fiado" con el cursor en el monto.
  await page.getByRole("heading", { level: 1, name: "PRUEBA Carla" }).click();
  await page.keyboard.press("f");
  const formulario = page.getByRole("form", { name: "Anotar fiado" }).filter({ visible: true });
  const monto = formulario.getByLabel("Monto en pesos");
  await expect(monto).toBeFocused();

  for (const [texto, error] of [
    ["0", "El monto tiene que ser mayor que cero."],
    ["abc", "El monto no se entiende"],
    ["20.000.000", "El monto máximo es $ 10.000.000"],
  ] as const) {
    await monto.fill(texto);
    await monto.press("Enter");
    await expect(formulario.getByRole("alert")).toContainText(error);
  }

  // Escape cancela sin guardar.
  await monto.press("Escape");
  await expect(formulario).toBeHidden();
  await expect(page.getByText("Todavía no hay nada anotado.").filter({ visible: true })).toBeVisible();

  // Al volver a entrar empieza de cero: no aparece el monto anterior.
  await page.keyboard.press("f");
  await expect(monto).toBeFocused();
  await expect(monto).toHaveValue("");
  await page.keyboard.type("1250");
  await expect(monto).toHaveValue(/1\.250$/);
  await monto.press("Enter");
  await expect(saldoCliente(page)).toHaveText("$ 1.250");

  // Atajo P: registrar pago.
  await page.keyboard.press("p");
  const pago = page.getByRole("form", { name: "Registrar pago" }).filter({ visible: true });
  await pago.getByLabel("Monto en pesos").fill("250");
  await pago.getByLabel("Monto en pesos").press("Enter");
  await expect(saldoCliente(page)).toHaveText("$ 1.000");
});

test("a un cliente archivado no se le puede anotar", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Dani" });
  await anotar(page, "fiado", "300");
  await page.getByRole("link", { name: "Editar" }).filter({ visible: true }).click();
  await page.getByRole("button", { name: "Archivar cliente" }).filter({ visible: true }).click();
  await expect(page.getByText("Cliente archivado.").filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Anotar fiado" }).filter({ visible: true })).toHaveCount(0);
  // Lo que debe sigue contando en el total, con la aclaración.
  await expect(totalTeDeben(page)).toHaveText("$ 300");
  await expect(page.getByText("Incluye $ 300 de clientes archivados.").filter({ visible: true })).toBeVisible();
});

test("registrar pago: la mitad, por transferencia, y después todo", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Fede" });
  await anotar(page, "fiado", "9.000");

  const abrirPago = () => page.getByRole("main").getByRole("link", { name: "Registrar pago" }).filter({ visible: true }).click();
  const pago = page.getByRole("form", { name: "Registrar pago" }).filter({ visible: true });
  const opcion = (nombre: string | RegExp) => pago.getByRole("button", { name: nombre });

  await abrirPago();
  await expect(opcion("Efectivo")).toHaveAttribute("aria-pressed", "true");
  await opcion("La mitad").click();
  await expect(pago.getByText("Queda debiendo $ 4.500")).toBeVisible();
  await opcion("Transferencia").click();
  await opcion("Guardar pago").click();
  await expect(saldoCliente(page)).toHaveText("$ 4.500");
  await expect(movimientos(page).nth(0)).toContainText("Pagó por transferencia");

  // Al volver empieza de cero, también el medio de pago.
  await abrirPago();
  await expect(opcion("Efectivo")).toHaveAttribute("aria-pressed", "true");
  await opcion(/^Paga todo: \$\s4\.500$/).click();
  await expect(pago.getByText("Queda al día")).toBeVisible();
  await opcion("Guardar pago").click();
  await expect(page.getByText("Está al día").filter({ visible: true })).toBeVisible();
  await expect(movimientos(page).nth(0)).toContainText("Pagó todo");
  await expect(movimientos(page).nth(0)).toContainText("Pago en efectivo");
});
