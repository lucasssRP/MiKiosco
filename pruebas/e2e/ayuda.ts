import { expect, type Page } from "@playwright/test";

// Ayudas para las pruebas de punta a punta. Todo lo que crean empieza con "PRUEBA".

// Crea una cuenta nueva (email único) y su kiosco, y deja la página en el inicio.
export async function crearCuentaConKiosco(page: Page) {
  const email = `prueba-e2e-${Date.now()}-${Math.floor(Math.random() * 1e6)}@mikiosco.test`;
  await page.goto("/crear-cuenta");
  await page.getByLabel("Email").filter({ visible: true }).fill(email);
  await page.locator("input[name=contrasena]").fill("Prueba-12345");
  await page.locator("input[name=contrasena_repetida]").fill("Prueba-12345");
  await page.getByRole("button", { name: "Crear cuenta" }).filter({ visible: true }).click();

  await expect(page.getByRole("heading", { name: "¡Bienvenido!" }).filter({ visible: true })).toBeVisible();
  await page.getByLabel("Nombre del kiosco").filter({ visible: true }).fill("PRUEBA Kiosco E2E");
  await page.getByLabel("Nombre del kiosco").filter({ visible: true }).press("Enter");
  await expect(page.getByRole("heading", { name: "Lo que te deben" })).toBeVisible();
  return email;
}

export async function crearCliente(page: Page, datos: { nombre: string; telefono?: string; nota?: string }) {
  await page.getByRole("link", { name: "Nuevo cliente" }).filter({ visible: true }).click();
  await page.getByLabel("Nombre o apodo").filter({ visible: true }).fill(datos.nombre);
  if (datos.telefono) await page.getByRole("textbox", { name: /^Teléfono/ }).filter({ visible: true }).fill(datos.telefono);
  if (datos.nota) await page.getByLabel("Nota (opcional)").filter({ visible: true }).fill(datos.nota);
  await page.getByLabel("Nombre o apodo").filter({ visible: true }).press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: datos.nombre }).filter({ visible: true })).toBeVisible();
}

export function listaClientes(page: Page) {
  return page.getByRole("list", { name: "Clientes" }).filter({ visible: true });
}

export function totalTeDeben(page: Page) {
  return page.getByTestId("total-te-deben");
}

// Anota un fiado o un pago desde la ficha del cliente, guardando con Enter.
export async function anotar(page: Page, tipo: "fiado" | "pago", monto: string, nota?: string) {
  const boton = tipo === "fiado" ? "Anotar fiado" : "Registrar pago";
  // En computadora el inicio (a la izquierda) también tiene "Anotar fiado": usamos el de la cuenta.
  await page.getByRole("main").getByRole(tipo === "fiado" ? "link" : "button", { name: boton }).filter({ visible: true }).click();
  const formulario = page.getByRole("form", { name: boton }).filter({ visible: true });
  await expect(formulario.getByLabel("Monto en pesos")).toBeFocused();
  await formulario.getByLabel("Monto en pesos").fill(monto);
  if (nota) await formulario.getByLabel(tipo === "fiado" ? "Qué se llevó (opcional)" : "Nota (opcional)").fill(nota);
  await formulario.getByLabel("Monto en pesos").press("Enter");
  await expect(formulario).toBeHidden();
}

export function saldoCliente(page: Page) {
  return page.getByTestId("saldo-cliente").filter({ visible: true });
}

export function movimientos(page: Page) {
  return page.getByTestId("movimiento").filter({ visible: true });
}
