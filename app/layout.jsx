import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  title: "Анализ данных об экономике Омской области",
  description:
    "Исследование экономики Омской области по данным статистики, реестров, вакансий и OpenStreetMap",
};
export default function Layout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
