import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { snapshot, order, initial, scenarios } from "../domain/model.ts";
test("Контрольный расчёт по строкам", () => {
  const v = snapshot(initial);
  assert.equal(v.total, 13178600);
  assert.equal(v.total, order.totalKopecks);
  assert.equal(v.matched, 9);
  assert.equal(v.pending, 1);
  assert.equal(v.paid, false);
  for (const i of v.items)
    assert.equal(
      i.lineTotalKopecks,
      i.unitPriceKopecks === null ? null : i.quantity * i.unitPriceKopecks,
    );
});
test("Счёт и цены соответствуют этапу", () => {
  scenarios.forEach((s, i) => {
    const v = snapshot(i);
    assert.equal(v.items.length, 10);
    assert.equal(v.matched, s.count);
    if (v.invoice) assert.equal(v.total, order.totalKopecks);
    if (v.paid) assert.ok(v.invoice);
    for (const x of v.items.filter((x) => x.status === "pending"))
      assert.deepEqual(
        [
          x.supplierName,
          x.supplierSku,
          x.unitPriceKopecks,
          x.lineTotalKopecks,
          x.shippingEta,
        ],
        Array(5).fill(null),
      );
  });
  assert.equal(
    readFileSync("public" + order.invoice.url)
      .subarray(0, 5)
      .toString(),
    "%PDF-",
  );
});
