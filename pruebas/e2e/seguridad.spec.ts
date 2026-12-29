import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { anotar, crearCliente, crearCuentaConKiosco } from "./ayuda";

test("la web no se puede mostrar adentro de otra página y no pide nada afuera", async ({ page, request }) => {
  const encabezados = (await request.get("/ingresar")).headers();
  expect(encabezados["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(encabezados["content-security-policy"]).toContain("default-src 'self'");
  expect(encabezados["x-frame-options"]).toBe("DENY");
  expect(encabezados["x-powered-by"]).toBeUndefined();

  // Que la protección no trabe nada de la propia web.
  const trabados: string[] = [];
  page.on("console", (m) => {
    if (/Content Security Policy/i.test(m.text())) trabados.push(m.text());
  });
  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Ana", telefono: "11 5555-0000" });
  await anotar(page, "fiado", "1.500");
  expect(trabados).toEqual([]);
});

test("la copia de la libreta trae solo lo propio y pide haber ingresado", async ({ page, browser, request }) => {
  const sinSesion = await request.get("/kiosco/copia", { maxRedirects: 0 });
  expect(sinSesion.status()).toBe(307);
  expect(sinSesion.headers()["location"]).toContain("/ingresar");

  await crearCuentaConKiosco(page);
  await crearCliente(page, { nombre: "PRUEBA Ana" });
  await anotar(page, "fiado", "1.500,50", "Pan");

  const contextoAjeno = await browser.newContext();
  const ajeno = await contextoAjeno.newPage();
  await crearCuentaConKiosco(ajeno);
  await crearCliente(ajeno, { nombre: "PRUEBA Ajeno" });
  await contextoAjeno.close();

  await page.goto("/kiosco");
  const espera = page.waitForEvent("download");
  await page.getByRole("link", { name: "Descargar copia" }).filter({ visible: true }).click();
  const descarga = await espera;
  expect(descarga.suggestedFilename()).toMatch(/^mikiosco-\d{4}-\d{2}-\d{2}\.csv$/);
  const texto = await readFile(await descarga.path(), "utf8");
  expect(texto).toMatch(/"PRUEBA Ana";.*;Fiado;1500,50;"";"Pan"/);
  expect(texto).not.toContain("Ajeno");
});

test("cambiar la contraseña desde Mi kiosco deja afuera a la anterior", async ({ page, browser }) => {
  const email = await crearCuentaConKiosco(page);

  await page.goto("/kiosco");
  await page.getByRole("link", { name: "Cambiar contraseña" }).filter({ visible: true }).click();
  await page.locator("input[name=contrasena]").filter({ visible: true }).fill("Nueva-67890");
  await page.locator("input[name=contrasena_repetida]").filter({ visible: true }).fill("Nueva-67890");
  await page.getByRole("button", { name: "Guardar contraseña" }).filter({ visible: true }).click();
  await expect(page.getByText("Listo, cambiaste tu contraseña. En tus otros dispositivos")).toBeVisible();

  // Este dispositivo sigue adentro.
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Lo que te deben" })).toBeVisible();

  const otro = await (await browser.newContext()).newPage();
  const ingresar = async (contrasena: string) => {
    await otro.getByLabel("Email").filter({ visible: true }).fill(email);
    await otro.locator("input[name=contrasena]").fill(contrasena);
    await otro.getByRole("button", { name: "Ingresar" }).filter({ visible: true }).click();
  };
  await otro.goto("/ingresar");
  await ingresar("Prueba-12345");
  await expect(otro.getByText("El email o la contraseña no son correctos.")).toBeVisible();
  await ingresar("Nueva-67890");
  await expect(otro.getByRole("heading", { name: "Lo que te deben" })).toBeVisible();
  await otro.context().close();
});
