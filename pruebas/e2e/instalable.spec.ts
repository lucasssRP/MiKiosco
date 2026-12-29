import { expect, test } from "@playwright/test";

// El celular pide la ficha de la app y los íconos sin sesión: no pueden terminar en "Ingresar".
test("la app se puede instalar: la ficha y los íconos se ven sin haber ingresado", async ({ page, request }) => {
  await page.goto("/ingresar");
  const ficha = await page.locator('link[rel="manifest"]').getAttribute("href");
  const icono = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");

  const respuesta = await request.get(ficha!, { maxRedirects: 0 });
  expect(respuesta.status()).toBe(200);
  const datos = await respuesta.json();
  expect(datos).toMatchObject({ name: "MiKiosco", start_url: "/", display: "standalone" });

  for (const src of [icono!, ...datos.icons.map((i: { src: string }) => i.src)]) {
    const imagen = await request.get(src, { maxRedirects: 0 });
    expect(imagen.status(), src).toBe(200);
    expect(imagen.headers()["content-type"], src).toContain("image/png");
  }
});
