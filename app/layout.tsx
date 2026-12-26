import "./style.css";
export const metadata = {
  title: "Заявка № 853933 · Гектор",
  description: "Кабинет покупателя — состав заявки, подбор товаров и счёт",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
