import { Panel } from "./Panel";
import "./summary.css";
import { Check, Download, FileText, Clock3 } from "lucide-react";
import { order, rub, steps, type Snapshot } from "../domain/model";

export function Summary({ view: v }: { view: Snapshot }) {
  return (
    <div className="summary" aria-live="polite">
      <Panel className="hero">
        <div className="kicker">
          <i /> {v.matched} из {v.items.length} подобрано
        </div>
        <h2>{v.title}</h2>
        <p>{v.info}</p>
        <ol>
          {steps.map((s, i) => (
            <li
              key={s}
              aria-current={v.stage === i ? "step" : undefined}
              className={v.stage < i ? "future" : ""}
            >
              <b>{v.stage > i ? <Check /> : i + 1}</b>
              {s}
            </li>
          ))}
        </ol>
      </Panel>
      <Panel className="invoice">
        <div className="row">
          <span className="file">
            <FileText />
            {v.invoice
              ? "Счёт № " + order.invoice.number
              : "Предварительная сумма"}
          </span>
          {v.invoice && (
            <span className={v.paid ? "badge green" : "badge"}>
              {v.paid ? "Оплачен" : "Не оплачен"}
            </span>
          )}
        </div>
        <strong>{v.matched ? rub(v.total) : "Цена уточняется"}</strong>
        <p>
          {v.paid
            ? "За 9 позиций. Остальная позиция в счёт не входит."
            : v.matched
              ? "За " +
                v.matched +
                " " +
                (v.matched === 4 ? "позиции" : "позиций") +
                ". После подбора остальных товаров итог может измениться."
              : "Стоимость появится после подбора товаров."}
        </p>
        {v.invoice ? (
          <a
            className="primary"
            href={order.invoice.url}
            download={order.invoice.filename}
          >
            <Download />
            Скачать счёт <span>PDF</span>
          </a>
        ) : (
          <div className="waiting">
            <Clock3 />
            Счёт ещё не выставлен
          </div>
        )}
      </Panel>
    </div>
  );
}
