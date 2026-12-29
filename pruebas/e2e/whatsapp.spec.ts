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

  // Con deuda: link a wa.me con el mensaje.
  await anotar(page, "fiado", "18.500");
  const link = page.getByRole("link", { name: "Recordar por WhatsApp" }).filter({ visible: true });
  const href = await link.getAttribute("href");
  const url = new URL(href!);
  expect(url.origin + url.pathname).toBe("https://wa.me/5491155550000");
  const texto = url.searchParams.get("text")!.replaceAll("\u00a0", " ");
  expect(texto).toContain("PRUEBA Juan");
  expect(texto).toContain("PRUEBA Kiosco E2E");
  expect(texto).toContain("$ 18.500");
  await expect(link).toHaveAttribute("target", "_blank");
});
