"use client";
import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { initial, order, snapshot } from "../domain/model";
import { Header } from "../components/Header";
import { Summary } from "../components/Summary";
import { Items } from "../components/Items";
export default function Page() {
  const [index, select] = useState(initial);
  const view = snapshot(index);
  return (
    <>
      <Header index={index} select={select} />
      <main>
        <div className="heading">
          <h1>Заявка № {order.number}</h1>
          <span>
            <CircleHelp /> Учебные данные · Счёт не для оплаты
          </span>
        </div>
        <Summary view={view} />
        <Items key={index} view={view} />
      </main>
    </>
  );
}
