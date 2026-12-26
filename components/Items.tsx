import { ShippingFilter, shippingLabel } from "./ShippingFilter";
import { Panel } from "./Panel";
import "./items.css";
import { useState } from "react";
import { Clock3, Search, X, CornerDownRight } from "lucide-react";
import { rub, type Snapshot } from "../domain/model";
export function Items({ view: v }: { view: Snapshot }) {
  const [query, search] = useState("");
  const [pending, toggle] = useState(false);
  const [eta, setEta] = useState("");
  const items = v.items.filter(
    (i) =>
      (!pending || !i.supplierName) &&
      (!eta || shippingLabel(i.shippingEta) === eta) &&
      [i.clientName, i.supplierName, i.supplierSku]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <Panel className="items">
      <div className="tools">
        <h2>Состав заявки</h2>
        <div className="filters">
          <button aria-pressed={!pending} onClick={() => toggle(false)}>
            Все <b>{v.items.length}</b>
          </button>
          <button aria-pressed={pending} onClick={() => toggle(true)}>
            В подборе <b>{v.pending}</b>
          </button>
        </div>
        <ShippingFilter items={v.items} value={eta} onChange={setEta} />
        <label className="search">
          <Search />
          <input
            aria-label="Поиск по названию или артикулу"
            placeholder="Название или артикул"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {query && (
            <button aria-label="Очистить поиск" onClick={() => search("")}>
              <X />
            </button>
          )}
        </label>
      </div>
      <table>
        <thead>
          <tr>
            {[
              "Ваша заявка",
              "Предложение поставщика",
              "Кол-во",
              "Цена за ед.",
              "Сумма",
              "Отгрузка после оплаты",
            ].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id}>
              <td>
                <div className="requested">
                  <small>{String(i.id).padStart(2, "0")}</small>
                  <div>
                    <em>Ваша заявка</em>
                    {i.clientName}
                  </div>
                </div>
              </td>
              <td>
                {i.supplierName ? (
                  <>
                    <em>
                      <CornerDownRight />
                      Предложение поставщика
                    </em>
                    {i.supplierName}
                    <small>{i.supplierSku}</small>
                  </>
                ) : (
                  <span className="pending">
                    <Clock3 />
                    Подбираем товар
                  </span>
                )}
              </td>
              <td>
                <em>Кол-во</em>
                {i.quantity} {i.unit}
              </td>
              {i.unitPriceKopecks !== null && i.lineTotalKopecks !== null ? (
                <>
                  <td>
                    <em>Цена за ед.</em>
                    {rub(i.unitPriceKopecks)}
                  </td>
                  <td>
                    <em>Сумма</em>
                    <b>{rub(i.lineTotalKopecks)}</b>
                  </td>
                  <td>
                    <em>Отгрузка после оплаты</em>
                    {shippingLabel(i.shippingEta)}
                  </td>
                </>
              ) : (
                <td className="unknown" colSpan={3}>
                  Уточняем цену и срок. В сумму не входит.
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {!items.length && (
        <div className="empty" role="status">
          Ничего не найдено
          <button
            onClick={() => {
              search("");
              setEta("");
              toggle(false);
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
    </Panel>
  );
}
