import { expect, test } from "@playwright/test";
import { anotar, crearCliente, crearCuentaConKiosco } from "./ayuda";

test("Recordar por WhatsApp arma el link con nombre y saldo, o explica por qué no se puede", async ({ page }) => {
  await crearCuentaConKiosco(page);

  // Sin teléfono: desactivado con explicación.
  await crearCliente(page, { nombre: "PRUEBA Sin Tel" });
  await anotar(page, "fiado", "500");
  const desactivado = page.getByRole("button", { name: "Recordar por WhatsApp" }).filter({ visible: true });
  await expect(desactivado).toBeDisabled();
  await expect(page.getByText("Este cliente no tiene teléfono").filter({ visible: true })).toBeVisible();

  // Con teléfono pero sin deuda: desactivado.
  await crearCliente(page, { nombre: "PRUEBA Juan", telefono: "011 15 5555-0000" });
  await expect(page.getByRole("button", { name: "Recordar por WhatsApp" }).filter({ visible: true })).toBeDisabled();
  await expect(page.getByText("No te debe nada").filter({ visible: true })).toBeVisible();

  // Con deuda: se arma el mensaje y se abre wa.me. La app no manda nada sola.
  await anotar(page, "fiado", "18.500", "Compra grande");
  await page.getByRole("link", { name: "Recordar por WhatsApp" }).filter({ visible: true }).click();
  const link = page.getByRole("link", { name: "Abrir WhatsApp" }).filter({ visible: true });
  await expect(link).toHaveAttribute("target", "_blank");
  const leerMensaje = async () => {
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.origin + url.pathname).toBe("https://wa.me/5491155550000");
    return url.searchParams.get("text")!.replaceAll("\u00a0", " ");
  };
  expect(await leerMensaje()).toContain("Hola PRUEBA Juan, ¿cómo va?");
  expect(await leerMensaje()).toContain("*$ 18.500*");
  expect(await leerMensaje()).toContain("PRUEBA Kiosco E2E");
  expect(await leerMensaje()).not.toContain("alias");

  // Tono, detalle y cambiarlo a mano.
  await page.getByRole("button", { name: "Más firme" }).filter({ visible: true }).click();
  await page.getByLabel("Incluir el detalle de lo que llevó").filter({ visible: true }).check();
  expect(await leerMensaje()).toContain("esta semana");
  expect(await leerMensaje()).toContain("Compra grande, $ 18.500");
  await page.getByRole("button", { name: "Cambiar el mensaje" }).filter({ visible: true }).click();
  await page.getByRole("textbox", { name: "Mensaje" }).filter({ visible: true }).fill("Hola, te escribo del kiosco");
  expect(await leerMensaje()).toBe("Hola, te escribo del kiosco");

  // Cargar el alias: se valida, se guarda y después aparece en el mensaje.
  await page.getByRole("link", { name: "Cargar mi alias" }).filter({ visible: true }).click();
  const alias = page.getByLabel("Tu alias para transferencias").filter({ visible: true });
  await alias.fill("con espacios");
  await alias.press("Enter");
  await expect(page.locator("p[role=alert]").filter({ visible: true })).toContainText("sin espacios");
  await alias.fill("prueba.kiosco");
  await alias.press("Enter");
  await expect(page.getByText("Listo, guardamos tu alias.").filter({ visible: true })).toBeVisible();
  await page.getByRole("link", { name: /PRUEBA Juan/ }).filter({ visible: true }).click();
  await page.getByRole("link", { name: "Recordar por WhatsApp" }).filter({ visible: true }).click();
  await expect(page.getByLabel("Incluir mi alias para transferir").filter({ visible: true })).toBeChecked();
  await expect(page.getByTestId("mensaje").filter({ visible: true })).toContainText("prueba.kiosco");
  expect(await leerMensaje()).toContain("*prueba.kiosco*");
});
