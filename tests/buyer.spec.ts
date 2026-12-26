import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { readFileSync } from "node:fs";
import data from "../domain/order.json" with { type: "json" };
test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("h1")).toContainText(data.number);
});
test("Этапы, суммы и загрузка исходного счёта", async ({ page }) => {
  const demo = page.locator(".demo select");
  await expect(demo).toHaveValue("2");
  for (const [index, count] of [0, 4, 9, 9, 9].entries()) {
    await demo.selectOption(String(index));
    await expect(page.locator(".pending")).toHaveCount(10 - count);
    await expect(page.locator("tbody tr")).toHaveCount(10);
    await expect(page.locator("li[aria-current=step]")).toHaveText(
      [
        "1Заявка принята",
        "2Подбор товаров",
        "3Счёт готов",
        "3Счёт готов",
        "4Отгрузка",
      ][index],
    );
    const invoice = page.locator("a[download]");
    await expect(invoice).toHaveCount(index < 2 ? 0 : 1);
    await expect(page.locator(".invoice strong")).toHaveText(
      ["Цена уточняется", "54 734 ₽", "131 786 ₽", "131 786 ₽", "131 786 ₽"][
        index
      ],
    );
    if (index >= 2) {
      await expect(page.locator(".badge")).toHaveText(
        index === 2 ? "Не оплачен" : "Оплачен",
      );
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        invoice.click(),
      ]);
      expect(file.suggestedFilename()).toBe(data.invoice.filename);
      expect(
        readFileSync(await file.path()).equals(
          readFileSync("public" + data.invoice.url),
        ),
      ).toBeTruthy();
    }
  }
  await page.reload();
  await expect(demo).toHaveValue("2");
});
test("Позиции, поиск и пересечение фильтров", async ({ page }) => {
  const rows = page.locator("tbody tr");
  const search = page.locator(".search input");
  const eta = page.locator(".shipping select");
  for (const [index, item] of data.items.entries()) {
    const row = rows.nth(index);
    for (const value of [
      item.clientName,
      item.supplierName,
      item.supplierSku,
      item.quantity + " " + item.unit,
    ])
      if (value) await expect(row).toContainText(value);
    if (!item.supplierName) await expect(row).not.toContainText("₽");
  }
  for (const [index, count] of [10, 7, 2, 1].entries()) {
    await eta.selectOption({ index });
    await expect(rows).toHaveCount(count);
  }
  await page.getByText("В подборе", { exact: false }).first().click();
  await expect(rows).toHaveCount(1);
  await eta.selectOption({ index: 1 });
  await page.getByText("Сбросить фильтры").click();
  await expect(rows).toHaveCount(10);
  for (const q of ["sinIKon", " demo-001 ", "Ду110, 3 м"]) {
    await search.fill(q);
    await expect(rows).toHaveCount(1);
    await page.getByLabel("Очистить поиск").click();
  }
  await search.fill("demo-009");
  await eta.selectOption({ index: 2 });
  await expect(rows).toHaveCount(1);
  await expect(page.locator(".invoice strong")).toHaveText("131 786 ₽");
  await page.locator(".demo select").selectOption("0");
  await expect(search).toHaveValue("");
  await expect(eta).toHaveValue("");
});
test("Реквизиты, клавиатура и доступность", async ({ page }) => {
  const company = page.locator(".company");
  const modal = page.getByRole("dialog");
  const audit = async () =>
    expect(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id),
    ).toEqual([]);
  await audit();
  await company.focus();
  await page.keyboard.press("Enter");
  await expect(modal).toBeVisible();
  for (const val of [
    data.payer.inn,
    data.payer.kpp,
    data.payer.address,
    data.payer.email,
    data.payer.name,
  ])
    await expect(modal).toContainText(val);
  await audit();
  await page.keyboard.press("Escape");
  await expect(company).toBeFocused();
  await company.click();
  await page.getByLabel("Закрыть").click();
  await expect(modal).toBeHidden();
  await company.click();
  await page.mouse.click(2, 2);
  await expect(modal).toBeHidden();
});
test("Адаптивность в том числе на границах медиазапросов", async ({ page }) => {
  for (const width of [
    320, 359, 360, 375, 390, 430, 580, 581, 640, 700, 701, 740, 760, 761, 768,
    820, 900, 901, 920, 980, 981, 1024, 1051, 1081, 1152, 1280, 1440, 1920,
  ]) {
    await page.setViewportSize({ width, height: width === 820 ? 390 : 850 });
    const errors = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          "body,nav,.tools,.items,.summary,.hero,.invoice,td,li,.search,.shipping,button",
        ),
      )
        .filter((x) => x.scrollWidth > x.clientWidth + 1)
        .map((x) => x.className || x.tagName),
    );
    expect(errors, String(width)).toEqual([]);
  }
});
test("Копирование и отказ в доступе к буферу", async ({ page, isMobile }) => {
  const company = page.locator(".company");
  await page.setViewportSize({ width: 820, height: 390 });
  if (isMobile) await company.tap();
  else await company.click();
  const copy = page.locator("dialog .primary");
  // Изолируем системный буфер обмена пользователя.
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (s: string) => {
          document.body.dataset.copied = s;
        },
      },
    }),
  );
  await copy.click();
  await expect(copy).toHaveText("Скопировано");
  const text = await page.locator("body").getAttribute("data-copied");
  for (const part of [
    data.payer.inn,
    data.payer.kpp,
    data.payer.name,
    data.payer.address,
    data.payer.email,
  ])
    expect(text).toContain(part);
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await copy.click();
  await expect(copy).toContainText("вручную");
  await page.getByLabel("Закрыть").click();
  await expect(page.getByRole("dialog")).toBeHidden();
});
