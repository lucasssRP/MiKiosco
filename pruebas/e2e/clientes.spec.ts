import { expect, test } from "@playwright/test";
import { crearCliente, crearCuentaConKiosco, listaClientes, totalTeDeben } from "./ayuda";

test("crear, editar, buscar y archivar clientes", async ({ page }) => {
  await crearCuentaConKiosco(page);
  await expect(totalTeDeben(page)).toHaveText("$ 0");
  await expect(page.getByText("Todavía no anotaste ningún cliente").filter({ visible: true })).toBeVisible();

  // El nombre es obligatorio.
  await page.getByRole("link", { name: "+ Nuevo cliente" }).filter({ visible: true }).click();
  await expect(page.getByLabel("Nombre o apodo").filter({ visible: true })).toBeFocused();
  await page.getByLabel("Nombre o apodo").filter({ visible: true }).fill("   ");
  await page.getByRole("button", { name: "Guardar cliente" }).filter({ visible: true }).click();
  await expect(page.getByRole("alert").filter({ hasNotText: "Nuevo cliente" })).toHaveText("Escribí el nombre o apodo del cliente.");

  await page.getByRole("link", { name: "Cancelar" }).filter({ visible: true }).click();
  await crearCliente(page, { nombre: "PRUEBA José Pérez", telefono: "11 5555-0000", nota: "Paga los viernes" });
  await expect(page.getByText("Tel.: 11 5555-0000").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("Paga los viernes").filter({ visible: true })).toBeVisible();
  await expect(page.getByText("Está al día").filter({ visible: true })).toBeVisible();
  await expect(page.getByTestId("saldo-cliente")).toHaveText("$ 0");
  await expect(page.getByText("Todavía no hay movimientos.").filter({ visible: true })).toBeVisible();
  await crearCliente(page, { nombre: "PRUEBA La del 3ro" });

  const lista = listaClientes(page);
  await expect(lista.getByRole("link")).toHaveCount(2);

  // Editar.
  await page.getByRole("link", { name: "Editar" }).filter({ visible: true }).click();
  await page.getByLabel("Nombre o apodo").filter({ visible: true }).fill("PRUEBA La del 3ro B");
  await page.getByRole("textbox", { name: /^Teléfono/ }).filter({ visible: true }).fill("351 15 555-1234");
  await page.getByRole("button", { name: "Guardar cambios" }).filter({ visible: true }).click();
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
  await expect(page.getByRole("heading", { name: "Editar a PRUEBA José Pérez" })).toBeVisible();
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
