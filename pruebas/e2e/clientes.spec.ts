import { expect, test } from "@playwright/test";
import { crearCliente, crearCuentaConKiosco, listaClientes, movimientos, saldoCliente, totalTeDeben } from "./ayuda";

test("crear, editar, buscar y archivar clientes", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await expect(totalTeDeben(page)).toHaveText("$ 0");
  await expect(page.getByText("Todavía no anotaste ningún cliente").filter({ visible: true })).toBeVisible();

  // El nombre es obligatorio.
  await page.getByRole("link", { name: "Nuevo cliente" }).filter({ visible: true }).click();
  await expect(page.getByLabel("Nombre o apodo").filter({ visible: true })).toBeFocused();
  await page.getByLabel("Nombre o apodo").filter({ visible: true }).fill("   ");
  await page.getByRole("button", { name: "Guardar cliente" }).filter({ visible: true }).click();
  await expect(page.locator("p[role=alert]").filter({ visible: true })).toHaveText("Escribí el nombre o apodo del cliente.");

  await page.getByRole("link", { name: "Volver" }).filter({ visible: true }).click();
  await crearCliente(page, { nombre: "PRUEBA José Pérez", telefono: "11 5555-0000" });
  await expect(page.getByText("11 5555-0000").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("Está al día").filter({ visible: true })).toBeVisible();
  await expect(page.getByTestId("saldo-cliente")).toHaveText("$ 0");
  await expect(page.getByText("Todavía no hay nada anotado.").filter({ visible: true })).toBeVisible();
  await crearCliente(page, { nombre: "PRUEBA La del 3ro" });

  const lista = listaClientes(page);
  await expect(lista.getByRole("link")).toHaveCount(2);

  // Editar.
  await page.getByRole("link", { name: "Editar" }).filter({ visible: true }).click();
  await page.getByLabel("Nombre o apodo").filter({ visible: true }).fill("PRUEBA La del 3ro B");
  await page.getByRole("textbox", { name: /^Teléfono/ }).filter({ visible: true }).fill("351 15 555-1234");
  await page.getByLabel("Nota (opcional)").filter({ visible: true }).fill("Paga los viernes");
  await page.getByRole("button", { name: "Guardar cambios" }).filter({ visible: true }).click();
  await expect(page.getByText("Paga los viernes").filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "PRUEBA La del 3ro B" }).filter({ visible: true })).toBeVisible();
  await expect(lista.getByRole("link", { name: /PRUEBA La del 3ro B/ })).toBeVisible();

  // Buscador: sin tildes ni mayúsculas, y por teléfono.
  const buscador = page.getByLabel("Buscar cliente").filter({ visible: true });
  await buscador.fill("jose");
  await expect(lista.getByRole("link")).toHaveCount(1);
  await expect(lista.getByRole("link", { name: /José Pérez/ })).toBeVisible();
  await buscador.fill("555-1234");
  await expect(lista.getByRole("link")).toHaveCount(1);
  await expect(lista.getByRole("link", { name: /La del 3ro/ })).toBeVisible();
  await buscador.fill("nadie así");
  await expect(page.getByText("No hay clientes que coincidan").filter({ visible: true })).toBeVisible();
  await buscador.fill("");

  // Archivar: desaparece de la lista salvo con el filtro, y se puede volver a activar.
  await lista.getByRole("link", { name: /José Pérez/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "PRUEBA José Pérez" })).toBeVisible();
  await page.getByRole("link", { name: "Editar" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { name: "Editar cliente" })).toBeVisible();
  await page.getByRole("button", { name: "Archivar cliente" }).filter({ visible: true }).click();
  await expect(page.getByText("Cliente archivado.").filter({ visible: true })).toBeVisible();
  await expect(lista.getByRole("link")).toHaveCount(1);
  await page.getByLabel("Mostrar archivados (1)").filter({ visible: true }).check();
  await expect(lista.getByRole("link")).toHaveCount(2);
  await expect(lista.getByRole("link", { name: /José Pérez.*\(archivado\)/ })).toBeVisible();

  await page.getByRole("button", { name: "Volver a activar" }).filter({ visible: true }).click();
  await expect(page.getByText("Cliente archivado.").filter({ visible: true })).toBeHidden();
  await expect(lista.getByRole("link")).toHaveCount(2);
  await expect(page.getByText(/Mostrar archivados/).filter({ visible: true })).toBeHidden();
});

test("un cliente que no existe muestra 'no encontrado'", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await page.goto("/clientes/00000000-0000-4000-8000-000000000000");
  await expect(page.getByText("No encontramos ese cliente").filter({ visible: true })).toBeVisible();
  await page.goto("/clientes/cualquier-cosa/editar");
  await expect(page.getByText("No encontramos ese cliente").filter({ visible: true })).toBeVisible();
});

test("cliente nuevo con tope y deuda del cuaderno, que queda como primer fiado", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await page.getByRole("link", { name: "Nuevo cliente" }).filter({ visible: true }).click();
  const campo = (nombre: string) => page.getByLabel(nombre).filter({ visible: true });
  await campo("Nombre o apodo").fill("PRUEBA Gabi");
  await campo("Hasta cuánto le fiás").pressSequentially("10000");
  await expect(campo("Hasta cuánto le fiás")).toHaveValue(/10\.000$/);

  // Con un error no se pierde lo escrito.
  await campo("Deuda del cuaderno").fill("mucho");
  await campo("Deuda del cuaderno").press("Enter");
  await expect(page.locator("p[role=alert]").filter({ visible: true })).toContainText("Deuda del cuaderno: El monto no se entiende");
  await expect(campo("Nombre o apodo")).toHaveValue("PRUEBA Gabi");
  await campo("Deuda del cuaderno").fill("7500");
  await campo("Deuda del cuaderno").press("Enter");

  await expect(saldoCliente(page)).toHaveText("$ 7.500");
  await expect(movimientos(page)).toHaveCount(1);
  await expect(movimientos(page)).toContainText("Deuda del cuaderno");
  await expect(totalTeDeben(page)).toHaveText("$ 7.500");

  // El tope avisa cuando está cerca y cuando se pasa, pero deja guardar.
  await page.getByRole("main").getByRole("link", { name: "Anotar fiado" }).filter({ visible: true }).click();
  const fiado = page.getByRole("form", { name: "Anotar fiado" }).filter({ visible: true });
  await fiado.getByRole("button", { name: "+ $ 1.000" }).click();
  await expect(fiado.getByText("Está cerca de su tope de $ 10.000")).toBeVisible();
  await fiado.getByRole("button", { name: "+ $ 2.000" }).click();
  await expect(fiado.getByText("Se pasa de su tope de $ 10.000")).toBeVisible();
  await fiado.getByRole("button", { name: "Guardar fiado" }).click();
  await expect(saldoCliente(page)).toHaveText("$ 10.500");

  // El tope se puede sacar desde Editar; la deuda del cuaderno no aparece ahí.
  await page.getByRole("link", { name: "Editar" }).filter({ visible: true }).click();
  await expect(campo("Hasta cuánto le fiás")).toHaveValue(/10\.000$/);
  await expect(campo("Deuda del cuaderno")).toHaveCount(0);
});
