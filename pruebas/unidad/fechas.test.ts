import { test } from "node:test";
import assert from "node:assert/strict";
import { formatearFecha } from "../../src/lib/fechas.ts";

test("muestra las fechas en hora de Argentina", () => {
  assert.equal(formatearFecha("2026-12-14T23:20:00Z"), "14/12/2026 20:20");
  assert.equal(formatearFecha("2026-01-01T02:05:00Z"), "31/12/2025 23:05");
});
