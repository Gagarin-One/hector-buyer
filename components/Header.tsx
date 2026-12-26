import { Panel } from "./Panel";
import "./header.css";
import {
  Building2,
  ChevronDown,
  SlidersHorizontal,
  X,
  Copy,
  Check,
} from "lucide-react";
import { useRef, useState } from "react";
import { order, scenarios } from "../domain/model";
export function Header({
  index,
  select,
}: {
  index: number;
  select: (n: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [message, set] = useState("");
  const p = order.payer;
  const fields = [
    ["Плательщик", p.name],
    ["ИНН", p.inn],
    ["КПП", p.kpp],
    ["Адрес", p.address],
    ["Электронная почта", p.email],
  ];
  async function copy() {
    try {
      await navigator.clipboard.writeText(
        fields.map((x) => x.join(": ")).join("\n"),
      );
      set("Скопировано");
    } catch {
      set("Выделите реквизиты вручную");
    }
  }
  return (
    <header>
      <nav>
        <strong>
          <img src="/mark.svg" alt="" width="34" height="34" />
          Гектор
        </strong>
        <span className="caption">Кабинет покупателя</span>
        <label className="demo">
          <SlidersHorizontal />
          Демо · {scenarios[index].name}
          <ChevronDown />
          <select
            aria-label="Демонстрация этапов"
            value={index}
            onChange={(e) => select(Number(e.target.value))}
          >
            {scenarios.map((s, i) => (
              <option key={i} value={i}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="company"
          onClick={() => {
            set("");
            ref.current?.showModal();
          }}
          aria-label={p.name + " — реквизиты покупателя"}
          aria-haspopup="dialog"
        >
          <Building2 />
          <span>{p.name}</span>
          <ChevronDown />
        </button>
      </nav>
      <dialog
        aria-labelledby="dialog-title"
        ref={ref}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <Panel>
          <div className="row">
            <h2 id="dialog-title">Реквизиты покупателя</h2>
            <button aria-label="Закрыть" onClick={() => ref.current?.close()}>
              <X />
            </button>
          </div>
          <dl>
            {fields.map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>{p.note}</p>
          <button className="primary" onClick={copy} aria-live="polite">
            {message === "Скопировано" ? <Check /> : <Copy />}
            {message || "Скопировать реквизиты"}
          </button>
        </Panel>
      </dialog>
    </header>
  );
}
