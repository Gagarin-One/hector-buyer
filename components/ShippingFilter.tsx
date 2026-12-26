import { ChevronDown, Truck } from "lucide-react";
import type { Snapshot } from "../domain/model";

export function shippingLabel(eta: string | null) {
  return eta?.replace(" после оплаты", "").replace("-", "–") || "Уточняется";
}

type Props = {
  items: Snapshot["items"];
  value: string;
  onChange: (value: string) => void;
};

export function ShippingFilter({ items, value, onChange }: Props) {
  const options = [
    ...new Set(items.map((item) => shippingLabel(item.shippingEta))),
  ];
  return (
    <label className="shipping" data-active={!!value}>
      <Truck aria-hidden />
      <select
        aria-label="Срок отгрузки после оплаты"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Все сроки</option>
        {options.map((label) => (
          <option key={label} value={label}>
            {label}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden />
    </label>
  );
}
