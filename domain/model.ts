import data from "./order.json" with { type: "json" };
export const order = data;
export const steps = [
  "Заявка принята",
  "Подбор товаров",
  "Счёт готов",
  "Отгрузка",
];
export const scenarios = [
  {
    name: "Заявка принята",
    stage: 0,
    count: 0,
    paid: false,
    title: "Получили вашу заявку",
    info: "Проверим список и уточним наличие у поставщиков. От вас пока ничего не требуется.",
  },
  {
    name: "Идёт подбор",
    stage: 1,
    count: 4,
    paid: false,
    title: "Подбираем товары",
    info: "Уточняем цены и сроки у поставщиков. Когда подготовим предложение, здесь появится счёт.",
  },
  {
    name: "Счёт готов",
    stage: 2,
    count: data.processedCount,
    paid: false,
    title: "Счёт на 9 позиций готов",
    info: "Проверьте подобранные товары и скачайте счёт. Для оставшейся позиции уточняем цену и срок.",
  },
  {
    name: "Оплата получена",
    stage: 2,
    count: data.processedCount,
    paid: true,
    title: "Готовим товары к отгрузке",
    info: "Получили оплату за 9 позиций. Комплектуем заказ. Последнюю позицию согласуем отдельно.",
  },
  {
    name: "Отгрузка",
    stage: 3,
    count: data.processedCount,
    paid: true,
    title: "Отгружаем 9 позиций",
    info: "Передаём оплаченные товары в доставку. Продолжаем подбор последней позиции. От вас ничего не требуется.",
  },
];
export const initial = 2;
export function snapshot(index: number) {
  const state = scenarios[index];
  const items = data.items.map((item, i) =>
    i < state.count && item.status === "matched"
      ? item
      : {
          ...item,
          status: "pending",
          supplierName: null,
          supplierSku: null,
          unitPriceKopecks: null,
          lineTotalKopecks: null,
          shippingEta: null,
        },
  );
  const matched = items.filter((item) => item.status === "matched").length;
  const total = items.reduce(
    (sum, item) => sum + (item.lineTotalKopecks ?? 0),
    0,
  );
  return {
    ...state,
    items,
    matched,
    total,
    pending: items.length - matched,
    invoice: state.stage >= 2,
  };
}
export type Snapshot = ReturnType<typeof snapshot>;
const money = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
export function rub(value: number) {
  return (
    money.format(value / 100).replace(/(\d)(?=(\d{3})+(?!\d))/g, "$1 ") + " ₽"
  );
}
