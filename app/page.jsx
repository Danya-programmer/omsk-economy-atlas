"use client";
import { useState, useEffect } from "react";
import {
  Layers,
  ArrowDown,
  ArrowUpRight,
  Download,
  Users,
  ChartNoAxesCombined,
  BriefcaseBusiness,
  Building2,
  MapPin,
  Search,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Printer,
} from "lucide-react";
import data from "../stats.json";
import retail from "../retail.json";
import geo from "../map.json";
import jobs from "../jobs.json";
const { rows, firms } = jobs;
const sections = [
  "Обзор",
  "Территории",
  "Бизнес",
  "Госсектор",
  "Рынок труда",
  "Источники",
];
const fmt = (x, n = 0) =>
  x.toLocaleString("ru-RU", {
    minimumFractionDigits: n,
    maximumFractionDigits: n,
  });
const [total, ...areas] = retail;
const growth = (r) => 100 * (r[2] / r[1] - 1);
const share = (r, i = 2) => (r[i] / total[i]) * 100;
const diff = (r) => (r[2] - r[1]) / 1e6;
const hhi = (i) => areas.reduce((s, r) => s + (share(r, i) / 100) ** 2, 0);
const colors = [
  "#067f79",
  "#27b8a1",
  "#84d7ba",
  "#457fc1",
  "#90b9e6",
  "#eab46b",
  "#ee896d",
  "#8c81c2",
  "#b1aada",
  "#dae3e8",
];
const types = {
  school: "Школы",
  kindergarten: "Детские сады",
  hospital: "Больницы",
  pharmacy: "Аптеки",
  library: "Библиотеки",
};
const sources = {
  ...data.sources,
  11: ["hh.ru • региональная сводка, все профессии", data.sources[11][1]],
  29: ["ФНС • поиск в ЕГРЮЛ по ИНН", "https://egrul.nalog.ru/"],
  34: [
    "OpenStreetMap France • Омская область, PBF",
    "https://download.openstreetmap.fr/extracts/russia/siberian_federal_district/",
  ],
  35: [
    "Законодательное собрание • исполнение бюджета",
    "https://omskparlament.ru/novosti/v-oblastnom-parlamente-sostoyalis-publichnye-slushaniya-po-ispolneniyu-oblastnogo-byudzheta-za-2025-/",
  ],
  36: [
    "Гарант • расходы по разделам бюджета",
    "https://base.garant.ru/414685052/3e22e51c74db8e0b182fad67b502e640/",
  ],
  37: [
    "АиФ • расходы на образование",
    "https://omsk.aif.ru/money/omskiy-byudzhet-poluchil-nalogov-bolshe-srednego-po-strane",
  ],
  38: [
    "Overpass • границы районов OpenStreetMap",
    "https://overpass-turbo.eu/",
  ],
};
function Cite({ ids }) {
  return (
    <small>
      Источники{" "}
      {ids.split(" ").map((i) => (
        <a
          key={i}
          href={sources[i][1]}
          title={sources[i][0]}
          target="_blank"
          rel="noreferrer"
        >
          [{i}]{" "}
        </a>
      ))}
    </small>
  );
}
function Csv({ id }) {
  return (
    <a className="btn" href={"/" + id + ".csv"} download>
      <Download size={16} /> CSV
    </a>
  );
}
function Toggle({ items, val, set }) {
  return (
    <div className="toggle">
      {items.map((n, i) => (
        <button key={i} aria-pressed={i === val} onClick={() => set(i)}>
          {n}
        </button>
      ))}
    </div>
  );
}
function Bars({ list, max = 100, d = 1, unit = "%", highlight = -1 }) {
  return (
    <div className="bars">
      {list.map(([n, v], i) => (
        <div key={n} className={highlight === i ? "focus" : ""}>
          <div className="line">
            <span>{n}</span>
            <b>
              {fmt(v, d)}
              {unit}
            </b>
          </div>
          <div className="track">
            <div style={{ width: (v / max) * 100 + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
function Chart({ list, heads }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {heads.map((n, i) => (
              <th key={i}>{n}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Atlas({ hero = false, selected = 0, onPick, layer = 0 }) {
  const [hover, setHover] = useState(null);
  const chosen = hover ?? selected;
  const shade = (r) =>
    ["#bde9dc", "#8ddbc8", "#5ac6b4", "#29ae9e", "#09857e", "#075753"][
      [0.5, 1, 2, 4, 10, Infinity].findIndex((x) => r[2] / 1e6 < x)
    ];
  return (
    <div className={hero ? "heroMap" : "atlas"}>
      <svg
        viewBox={hero ? "-90 -15 655 590" : "-18 0 510 565"}
        aria-label="Муниципальные территории Омской области"
      >
        <g
          transform={
            hero ? "translate(-42 24) scale(1.23 .91)" : "translate(0 0)"
          }
        >
          {hero && (
            <g transform="translate(0 10)" fill="#09565c" stroke="#09565c">
              {geo.regions.map((p, i) => (
                <path key={i} d={p} />
              ))}
            </g>
          )}
          {geo.regions.map((p, i) => (
            <path
              key={i}
              className="district"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onPick(i)}
              d={p}
              stroke={hero ? "#c2fff0" : "white"}
              strokeWidth="1.25"
              fill={
                i === chosen ? "#ffbf64" : layer ? "#d1ebe5" : shade(areas[i])
              }
            >
              <title>
                {areas[i][0]+" · "+fmt(areas[i][2] / 1e6, 2)+" млрд ₽"}
              </title>
            </path>
          ))}
          <g pointerEvents="none" fill="none">
            <path
              d={geo.river}
              stroke={hero ? "#edffff" : "#499ede"}
              strokeWidth="2.6"
            />
            {!hero && layer === 1 && (
              <path d={geo.roads} stroke="#765322" strokeWidth="1.35" />
            )}
          </g>
          {layer === 2 &&
            geo.poi.map(([name, t, lat, lon, id]) => (
              <a
                key={id}
                href={"https://www.openstreetmap.org/node/" + id}
                target="_blank"
                rel="noreferrer"
              >
                <circle
                  cx={(lon - 70.3583036) * 70 + 18}
                  cy={(58.5757191 - lat) * 103 + 15}
                  r="2.3"
                  fill="#e17043"
                >
                  <title>
                    {name+" · "+lat+", "+lon}
                  </title>
                </circle>
              </a>
            ))}
          {geo.places
            .filter(([n]) =>
              [
                "Омск",
                "Усть-Ишим",
                "Тара",
                "Исилькуль",
                "Калачинск",
                "Большеречье",
                "Тюкалинск",
              ].includes(n),
            )
            .map(([n, x, y], i) => (
              <g
                key={n}
                pointerEvents="none"
                transform={
                  "translate(" +
                  x +
                  " " +
                  y +
                  ")" +
                  (hero ? " scale(.82 1.1)" : "")
                }
              >
                <circle
                  r={i ? 4.7 : 9}
                  fill={i ? "#133e46" : "#ffb643"}
                  stroke="white"
                  strokeWidth="2.5"
                />
                {!i && (
                  <circle r="16" stroke="#ffce72" strokeWidth="2" fill="none" />
                )}
                <text
                  x={n === "Исилькуль" ? -9 : i ? 9 : 0}
                  y={i ? 5 : -24}
                  textAnchor={
                    n === "Исилькуль" ? "end" : i ? "start" : "middle"
                  }
                  fontSize={i ? 16 : 25}
                  fontWeight="750"
                  stroke={hero ? "#104449" : "white"}
                  strokeWidth="4"
                  paintOrder="stroke"
                  fill={hero ? "white" : "#153434"}
                >
                  {n}
                </text>
              </g>
            ))}
        </g>
      </svg>
      {hero && (
        <a className="credit" href="https://www.openstreetmap.org/copyright">
          © OpenStreetMap contributors
        </a>
      )}
    </div>
  );
}
function Overview() {
  const [mode, set] = useState(0);
  let start = 0;
  const bg =
    "conic-gradient(" +
    data.structure
      .map(([, v], i) => colors[i] + " " + start + "% " + (start += v) + "%")
      .join(",") +
    ")";
  return (
    <section id="s0">
      <div className="grid">
        <article>
          <div className="line">
            <h3>Структура ВРП</h3>
            <Toggle items={["График", "Таблица"]} val={mode} set={set} />
          </div>
          <p className="sub">Доля отраслей в экономике области, 2024 год</p>
          {mode ? (
            <Chart
              list={data.structure.map(([n, v]) => [
                n.replace(/[¹²³]/g, ""),
                fmt(v, 1),
              ])}
              heads={["Вид деятельности", "Доля, %"]}
            />
          ) : (
            <div className="donutBox">
              <div className="donut" style={{ background: bg }}>
                <div>
                  <strong>1 412,6</strong>млрд ₽
                </div>
              </div>
              <div>
                {data.structure.map(([n, v], i) => (
                  <div className="legend" key={n}>
                    <i style={{ background: colors[i] }} />
                    {
                      [
                        "Обработка",
                        "Недвижимость",
                        "Торговля",
                        "Транспорт",
                        "Сельское хоз. и др.",
                        "Госуправление и др.",
                        "Строительство",
                        "Образование",
                        "Здравоохранение",
                        "Прочие",
                      ][i]
                    }
                    <b>{fmt(v, 1)}%</b>
                  </div>
                ))}
              </div>
            </div>
          )}
          <p>
            Из каждых 100 рублей добавленной стоимости почти 30 создаёт
            обработка. Вместе с недвижимостью и торговлей её доля достигает
            53,6%.
          </p>
          <Cite ids="01 03 20" />
        </article>
        <article>
          <h3>ВРП на душу населения</h3>
          <p className="sub">
            Выбранные регионы СФО, тыс. ₽ на человека за 2024 год
          </p>
          <div className="bench line">
            Среднее по СФО <b>985,7</b>
          </div>
          <Bars
            list={data.peers
              .filter((_, i) => i !== 1)
              .map(([n, v]) => [
                n === "Кузбасс" ? "Кемеровская область" : n,
                v,
              ])}
            max={1100}
            unit=""
            highlight={2}
          />
          <p>
            Омская область на 20,9% ниже среднего по округу. В расчёт среднего
            входит и сама область. ВРП на жителя характеризует объём
            производства, а доходы населения измеряют отдельно.
          </p>
          <Cite ids="02" />
        </article>
      </div>
      <article>
        <h3>Цены объясняют большую часть номинального роста</h3>
        <p>
          ВРП увеличился с 1 231,7 млрд ₽ в 2023 году до 1 412,6 млрд ₽ в
          2024-м. В текущих ценах это +14,7%, в сопоставимых ценах +3,9%. Из
          этих двух темпов можно восстановить изменение цен на весь региональный
          продукт.
        </p>
        <aside>Дефлятор ВРП = (1 412,6 / 1 231,7) / 1,039 = 1,104</aside>
        <p>
          Рост цен на произведённую продукцию составил около 10,4%. У
          потребительской корзины иной состав, поэтому для оценки покупательной
          способности нужен индекс потребительских цен.
        </p>
        <Cite ids="01 14" />
      </article>
    </section>
  );
}
function Directory({ list, heads, search, render, id }) {
  const [q, set] = useState(""),
    [page, move] = useState(0);
  const filtered = list.filter((r) =>
    r.join(" ").toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <div className="tools">
        <label>
          <Search size={17} />
          <input
            aria-label={search}
            placeholder={search}
            value={q}
            onChange={(e) => {
              set(e.target.value);
              move(0);
            }}
          />
        </label>
        <Csv id={id} />
      </div>
      <Chart
        heads={heads}
        list={filtered.slice(page * 8, page * 8 + 8).map(render)}
      />
      <div className="line foot">
        <span>
          {filtered.length
            ? page * 8 +
              1 +
              "–" +
              Math.min(filtered.length, page * 8 + 8) +
              " из " +
              filtered.length
            : "Совпадений нет"}
        </span>
        <div>
          <button
            aria-label="Назад"
            disabled={!page}
            onClick={() => move(page - 1)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Далее"
            disabled={page * 8 + 8 >= filtered.length}
            onClick={() => move(page + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </>
  );
}
function Title({ i, children }) {
  return (
    <div className="heading">
      <span>
        0{i} / {sections[i]}
      </span>
      <h2>{children}</h2>
    </div>
  );
}
function Territory({ selected, pick }) {
  const [layer, change] = useState(0),
    [sort, order] = useState(0);
  const r = areas[selected],
    by = [(r) => r[2], growth, diff];
  return (
    <section id="s1">
      <Title i={1}>Где растут продажи продовольствия</Title>
      <article className="geo">
        <div>
          <Toggle
            items={["Продажи", "Дороги", "Объекты"]}
            val={layer}
            set={change}
          />
          <Atlas selected={selected} onPick={pick} layer={layer} />
        </div>
        <div>
          <h3>
            {
              [
                "Продажи в 2025 году",
                "Основные автодороги",
                "Объекты на карте",
              ][layer]
            }
          </h3>
          <p>
            {
              [
                "Чем темнее район, тем больше оборот. Выбранная территория выделена золотым.",
                "Показаны дороги трёх классов OSM — trunk, primary и secondary. Синим обозначены Иртыш и Омь. Карта показывает связи между территориями, для расчёта времени поездки нужны скорости и маршруты.",
                "Оранжевые точки открывают карточки OSM. Учитываются только именованные узлы пяти типов. Контуры зданий исключены.",
              ][layer]
            }
          </p>
          {!layer && (
            <div className="scale">
              <div />
              0　 0,5　 1　 2　 4　 10+ млрд ₽
            </div>
          )}
          <select
            aria-label="Территория"
            value={selected}
            onChange={(e) => pick(+e.target.value)}
          >
            {areas.map(([n], i) => (
              <option value={i} key={n}>
                {n}
                {i ? " район" : ""}
              </option>
            ))}
          </select>
          <Chart
            heads={["Показатель", "Значение"]}
            list={[
              ["Продажи за 2024 год", fmt(r[1] / 1e6, 3) + " млрд ₽"],
              ["Продажи за 2025 год", fmt(r[2] / 1e6, 3) + " млрд ₽"],
              ["Темп прироста", fmt(growth(r), 1) + "%"],
              ["Доля в продажах области", fmt(share(r), 2) + "%"],
              [
                "Доля в приросте области",
                fmt((diff(r) / diff(total)) * 100, 2) + "%",
              ],
            ]}
          />
          <p>
            Омск и Омский район учитываются отдельно. Продажи отражают место
            покупки. Покупатель может жить в другом районе.
          </p>
          <Cite ids="08 09 31 34 38" />
        </div>
      </article>
      <article>
        <div className="line">
          <h3>Омск и 32 района</h3>
          <Toggle
            items={["Оборот", "Темп", "Прирост"]}
            val={sort}
            set={order}
          />
        </div>
        <p className="sub">
          Сортировка по убыванию выбранного показателя. Оборот и прирост в млн
          ₽.
        </p>
        <Directory
          key={sort}
          id="retail"
          search="Найти район или город"
          heads={[
            "Территория",
            "2024",
            "2025",
            "Темп, %",
            "Прирост",
            "Доля, %",
          ]}
          list={[...areas].sort((a, b) => by[sort](b) - by[sort](a))}
          render={(r) => [
            <a key="a" href="#s1" onClick={() => pick(areas.indexOf(r))}>
              {r[0]}
            </a>,
            fmt(r[1] / 1000, 1),
            fmt(r[2] / 1000, 1),
            fmt(growth(r), 1),
            fmt(diff(r) * 1000, 1),
            fmt(share(r), 2),
          ]}
        />
      </article>
      <div className="grid">
        <article>
          <h3>Районы дали 51,4% прироста</h3>
          <p>
            В области продажи выросли на {fmt(diff(total), 2)} млрд ₽. Из них на
            Омск пришлось {fmt(diff(areas[0]), 2)} млрд ₽. За пределами города
            крупнейший вклад внёс Омский район, почти 2 млрд ₽.
          </p>
          <Bars
            list={[
              ["За пределами Омска", 30.78],
              ["Вся область", growth(total)],
              ["Омск", growth(areas[0])],
            ]}
            max={34}
            highlight={0}
          />
          <p>
            Суммы указаны в текущих ценах, без табака и скрытой деятельности. По
            ним нельзя отделить изменение цен от изменения объёма покупок.
          </p>
          <Cite ids="08 09" />
        </article>
        <article>
          <h3>Концентрация продаж снизилась</h3>
          <p>
            Доля города упала с 77,38% до 73,94%. Проверим, насколько изменилось
            распределение по всем 33 территориям.
          </p>
          <aside>
            HHI = Σ (оборот района / оборот области)²
            <br />
            2024 → 2025　 {fmt(hhi(1), 4)} → {fmt(hhi(2), 4)}
          </aside>
          <p>
            При одинаковых долях индекс равнялся бы 1/33 ≈ 0,0303. В 2025 году
            квадрат доли одного Омска даёт{" "}
            {fmt((share(areas[0]) ** 2 / 1e4 / hhi(2)) * 100, 1)}% индекса. Его
            снижение в основном отражает изменение веса города. Это
            географическая концентрация, по ней нельзя судить о конкуренции
            торговых сетей.
          </p>
          <Cite ids="08 09" />
        </article>
      </div>
    </section>
  );
}

const median = (a) => {
  const b = [...a].sort((a, b) => a - b);
  return (b[Math.floor((b.length - 1) / 2)] + b[Math.floor(b.length / 2)]) / 2;
};
const employers = [...new Set(rows.map((r) => r[8]))];
const byFirm = employers.map((id) =>
  median(rows.filter((r) => r[8] === id).map((r) => r[2])),
);
function Business() {
  return (
    <section id="s2">
      <Title i={2}>Бизнес и инвестиции</Title>
      <div className="grid">
        <article>
          <h3>Доля Омска в показателях области</h3>
          <p className="sub">
            Отгрузка и продажи за 2025 год, регистрация на 01.01.2026
          </p>
          <Bars
            list={[
              ["Отгрузка крупных и средних предприятий", 92.5],
              ["Зарегистрированные организации", 2600 / 32.8],
              ["Продажи продовольствия", share(areas[0])],
              ["Индивидуальные предприниматели", 3370 / 48.8],
              ["Население на 01.01.2025", 110136700 / 1805806],
            ]}
            highlight={0}
          />
          <p>
            В городе зарегистрировано 26 из 32,8 тыс. организаций и 33,7 из 48,8
            тыс. ИП. Реестр организаций включает учреждения разных форм
            собственности. Место регистрации может отличаться от места
            производства.
          </p>
          <Cite ids="07 09" />
        </article>
        <article>
          <h3>Обработка сокращает вложения</h3>
          <p>
            В 2025 году инвестиции в основной капитал составили 226,1 млрд ₽.
            Физический объём вложений сократился на 9,9%. В обрабатывающих
            производствах снижение достигло 22,8% в более узком круге
            наблюдения.
          </p>
          <Chart
            heads={["Охват", "Млрд ₽", "К 2024 г."]}
            list={[
              ["Полный круг", "226,15", "90,1%"],
              ["Обработка¹", "73,63", "77,2%"],
            ]}
          />
          <p>
            ¹ Отраслевая таблица исключает малый бизнес и часть ненаблюдаемых
            вложений. Поэтому деление 73,63 на 226,15 не даёт точной доли
            обработки. Снижение инвестиций за один год также не доказывает
            падения текущего выпуска.
          </p>
          <Cite ids="12 13" />
        </article>
      </div>
      <article>
        <h3>Работодатели в ЕГРЮЛ</h3>
        <p>
          Для восьми организаций с большим числом объявлений в выборке сверены
          ИНН и ОГРН. ИНН идентифицирует налогоплательщика, ОГРН фиксирует
          государственную регистрацию юридического лица. Нажмите на ИНН для
          проверки в ФНС.
        </p>
        <Chart
          heads={[
            "Работодатель",
            "ИНН",
            "ОГРН",
            "Объявления",
            "Медиана «от», ₽",
          ]}
          list={firms
            .map(([n, o, i]) => {
              const a = rows.filter((r) => r[8] === i && r[9] === o);
              return [
                <span key="n" title={n}>
                  {a[0][7]}
                </span>,
                <a
                  key="i"
                  href={"https://egrul.nalog.ru/index.html?query=" + i}
                  target="_blank"
                  rel="noreferrer"
                >
                  {i}
                </a>,
                o,
                a.length,
                fmt(median(a.map((r) => r[2]))),
              ];
            })
            .sort((a, b) => b[3] - a[3])}
        />
        <p>
          У этих восьми работодателей 242 из 632 объявлений. Рейтинг
          характеризует состав выборки, а не размер предприятий. Полные
          наименования из ЕГРЮЛ доступны при наведении.
        </p>
        <Cite ids="28 29" />
      </article>
    </section>
  );
}
function Government() {
  return (
    <section id="s3">
      <Title i={3}>На что область расходует бюджет</Title>
      <div className="grid">
        <article>
          <h3>Исполнение бюджета в 2025 году</h3>
          <p className="sub">Областной бюджет, млрд ₽</p>
          <Bars
            list={[
              ["Доходы", 159.0871],
              ["Расходы", 163.05868],
            ]}
            max={170}
            d={2}
            unit=""
            highlight={1}
          />
          <aside>Дефицит = 163,06 − 159,09 = 3,97 млрд ₽</aside>
          <p>
            Разрыв равен 2,5% доходов. Если при тех же расходах доходы оказались
            бы на 1% ниже, дефицит вырос бы до 5,56 млрд ₽. Это расчёт
            чувствительности, он не учитывает ответное сокращение расходов.
          </p>
          <p>
            В расчёт входит областной бюджет. У муниципалитетов, федеральных
            учреждений и системы ОМС свои источники финансирования.
          </p>
          <Cite ids="15 16 35" />
        </article>
        <article>
          <h3>Социальные расходы</h3>
          <p>
            На социально-культурную сферу пришлось 113,9 млрд ₽, около 69,9%
            расходов. Образование и социальная политика вместе получили 92,1
            млрд ₽.
          </p>
          <Bars
            list={[
              ["Социальная политика", 47.5],
              ["Образование", 44.6],
              ["Здравоохранение", 13.54],
              ["Культура и спорт, по остатку", 8.26],
              ["Вне социальной сферы", 49.16],
            ]}
            max={50}
            unit=" млрд ₽"
            d={2}
            highlight={0}
          />
          <p>
            Первые четыре строки входят в 113,9 млрд ₽. Остатки приблизительны
            из-за округления. Расходы на здравоохранение здесь не включают весь
            объём оплаты лечения по ОМС.
          </p>
          <Cite ids="35 36 37 15" />
        </article>
      </div>
      <article>
        <h3>Как сопоставить расходы и доступность услуг</h3>
        <Chart
          heads={["Направление", "Что измерять", "Чего не хватает для оценки"]}
          list={[
            [
              "Образование",
              "Мест на 100 детей по возрастам",
              "Вместимость, сменность и границы участков",
            ],
            [
              "Социальная политика",
              "Доля получателей среди имеющих право",
              "Число нуждающихся и охват выплатами",
            ],
            [
              "Здравоохранение",
              "Время до приёма и поездки",
              "Графики специалистов и потоки пациентов",
            ],
            [
              "Культура",
              "Посещения на 1 000 жителей",
              "Часы работы и посещаемость библиотек",
            ],
            [
              "Транспорт",
              "Доля жителей в 30 минутах от услуг",
              "Скорости, расписания и расселение",
            ],
          ]}
        />
        <p>
          Например, в Омске в конце 2024 года работали 8 289 из 9 574 врачей
          региона (86,6%). Областные учреждения обслуживают и приезжих.
          Сравнение с долей жителей города без учёта этих поездок завышает
          разрыв в доступности. Статистика включает разные формы собственности.
        </p>
        <Cite ids="06 07" />
      </article>
      <article>
        <div className="line">
          <h3>Объекты OpenStreetMap</h3>
          <a href="#s1">К карте ↑</a>
        </div>
        <p>
          {Object.entries(types)
            .map(
              ([k, v]) => v + " — " + geo.poi.filter((p) => p[1] === k).length,
            )
            .join(" · ")}
          . Это именованные точки, включая частные учреждения. Объекты,
          нанесённые только контурами, в список не попали. Считать его реестром
          госсектора нельзя.
        </p>
        <Directory
          list={geo.poi.map(([n, t, ...rest]) => [n, types[t], ...rest])}
          heads={["Название", "Категория", "Широта", "Долгота", "OSM"]}
          search="Название или категория"
          id="osm"
          render={([n, t, y, x, id]) => [
            n,
            t,
            y.toFixed(5),
            x.toFixed(5),
            <a
              key={id}
              href={"https://www.openstreetmap.org/node/" + id}
              target="_blank"
              rel="noreferrer"
            >
              {id} ↗
            </a>,
          ]}
        />
        <Cite ids="31 34" />
      </article>
    </section>
  );
}
function Labor() {
  return (
    <section id="s4">
      <Title i={4}>Меньше безработных и меньше занятых</Title>
      <div className="grid">
        <article>
          <h3>Баланс рабочей силы</h3>
          <p className="sub">Среднегодовые данные Омскстата, тыс. человек</p>
          <Chart
            heads={["Показатель", "2024", "2025", "Разница"]}
            list={[
              ["Рабочая сила", "925,4", "913,5", "−11,9"],
              ["Занятые", "897,3", "887,1", "−10,2"],
              ["Безработные", "28,1", "26,4", "−1,7"],
            ]}
          />
          <aside>Безработица = 26,4 / 913,5 ≈ 2,9%</aside>
          <p>
            В 2024 году безработица составляла 3,0%. Она снизилась, хотя число
            занятых тоже уменьшилось. Из сокращения рабочей силы на 11,9 тыс.
            человек 10,2 тыс. приходится на занятых. По двум годовым срезам
            нельзя восстановить индивидуальные переходы.
          </p>
          <Cite ids="10" />
        </article>
        <article>
          <h3>Демографическая база</h3>
          <p className="sub">
            Численность населения на начало года, тыс. человек
          </p>
          <Chart
            heads={["Год", "Область", "Городское", "Сельское"]}
            list={data.pop.map(([y, n, s]) => [
              y,
              fmt(n / 1000, 1),
              fmt((n - s) / 1000, 1),
              fmt(s / 1000, 1),
            ])}
          />
          <p>
            С 2012 по 2025 год население сократилось на 8,4%, сельское на 16,1%.
            На село пришлось 53,9% общей убыли при исходной доле 28,3%. Сельское
            население и население вне Омска различаются, поскольку в области
            есть другие города.
          </p>
          <Cite ids="05 14" />
        </article>
      </div>
      <div className="grid">
        <article>
          <h3>Конкуренция на hh.ru</h3>
          <p className="sub">Омская область, ноябрь 2026 года, все профессии</p>
          <aside>94 460 резюме / 10 778 вакансий ≈ 8,8</aside>
          <Bars
            list={[
              ["Медиана предложения", 77768],
              ["Медиана ожиданий", 60000],
            ]}
            unit=" ₽"
            max={80000}
            d={0}
            highlight={0}
          />
          <p>
            Разрыв составляет 17 768 ₽. У вакансий и резюме разный состав
            профессий и графиков. По этому разрыву нельзя заключить, что
            конкретному соискателю предложат больше ожидаемого. Одному человеку
            могут принадлежать несколько резюме.
          </p>
          <Cite ids="11" />
        </article>
        <article>
          <h3>Зарплаты на «Работе России»</h3>
          <p className="sub">
            Нижняя граница предложения, {rows.length} объявлений от{" "}
            {employers.length} юридических лиц
          </p>
          <Bars
            list={[
              [
                "Каждое объявление имеет равный вес",
                median(rows.map((r) => r[2])),
              ],
              ["Каждый работодатель имеет равный вес", median(byFirm)],
            ]}
            max={45000}
            d={0}
            unit=" ₽"
            highlight={0}
          />
          <p>
            Сначала берём медиану всех нижних границ. Затем считаем медиану
            внутри каждого ИНН и медиану этих значений. Разница в 8 000 ₽
            показывает чувствительность к сериям объявлений одного работодателя.
          </p>
          <p>
            Выборка частичная, графики и занятость различаются. Нижние границы
            нельзя напрямую сопоставлять с медианой предложений hh.ru или
            начисленной зарплатой.
          </p>
          <Cite ids="28 29" />
        </article>
      </div>
      <article>
        <h3>На hh.ru сокращение числа вакансий замедлилось</h3>
        <p className="sub">
          Изменение числа публикаций к тому же месяцу предыдущего года, все
          профессии, %
        </p>
        <div className="trend">
          {[-30, -29, -31, -26, -23, -15, -16, -13, -13, -9, -9].map((v, i) => (
            <div key={i}>
              <div style={{ height: -v * 3 }} />
              <b>{v}</b>
              <span>
                {
                  [
                    "Янв",
                    "Фев",
                    "Мар",
                    "Апр",
                    "Май",
                    "Июн",
                    "Июл",
                    "Авг",
                    "Сен",
                    "Окт",
                    "Ноя",
                  ][i]
                }
              </span>
            </div>
          ))}
        </div>
        <p>
          В марте 2026 года работодатели опубликовали на 31% меньше вакансий,
          чем годом ранее. В ноябре отставание сократилось до 9%. Улучшение на
          22 процентных пункта относится к годовому темпу. Сравнить абсолютное
          число публикаций марта и ноября по этим процентам нельзя.
        </p>
        <Cite ids="11" />
      </article>
      <article>
        <h3>Объявления «Работы России»</h3>
        <p>
          Поиск по профессии, работодателю или ИНН. В таблице приведены даты
          создания. В архивной выборке могут быть закрытые вакансии.
        </p>
        <Directory
          id="jobs"
          list={rows}
          heads={["Вакансия", "Работодатель", "ИНН", "От, ₽", "Создана"]}
          search="Профессия, организация, ИНН"
          render={(r) => [
            <a key={r[0]} href={r[5]} target="_blank" rel="noreferrer">
              {r[1]} ↗
            </a>,
            r[7],
            r[8],
            fmt(r[2]),
            r[4],
          ]}
        />
      </article>
      <article>
        <h3>Что связывает бизнес, бюджет и рынок труда</h3>
        <p>
          Предприятия и учреждения конкурируют за сотрудников. Даже если бюджет
          предусматривает строительство школы, её фактическая вместимость
          зависит от числа учителей. Для оценки доступности в конкретном районе
          можно сопоставить спрос и обеспеченную персоналом мощность.
        </p>
        <aside>D = N × q　 ·　 S = Σ cⱼ × uⱼ　 ·　 ρ = D / S</aside>
        <p>
          N — число жителей целевой группы, q — годовая потребность одного
          человека в услугах. Для каждого учреждения j величина cⱼ задаёт
          проектное число услуг в год, uⱼ — долю доступной мощности от 0 до 1 с
          учётом персонала и графика. D и S измеряются в услугах за год. При ρ
          выше единицы расчётный спрос превышает доступную мощность.
        </p>
        <p>
          Например, если из 1 000 школьных мест доступны 90%, а в зоне
          обслуживания 950 учеников, ρ = 950 / 900 ≈ 1,06. Не хватает 50 мест.
          Это условный пример. Для расчёта по Омской области нужны реальные
          мощности, штат и маршруты между районами.
        </p>
      </article>
    </section>
  );
}
export default function Home() {
  const [selected, pick] = useState(0),
    [active, set] = useState(0),
    [open, toggle] = useState(false);
  useEffect(() => {
    const update = () =>
      set(
        sections.reduce(
          (a, _, i) =>
            document.getElementById("s" + i).getBoundingClientRect().top < 155
              ? i
              : a,
          0,
        ),
      );
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <>
      <header>
        <nav>
          <a href="#top" className="brand">
            <span>
              <Layers size={23} />
            </span>
            Атлас экономики
          </a>
          <div className={open ? "links open" : "links"}>
            {sections.map((s, i) => (
              <a
                key={i}
                href={i ? "#s" + i : "#top"}
                onClick={() => toggle(false)}
                className={active === i ? "active" : ""}
              >
                {s}
              </a>
            ))}
          </div>
          <button className="print" onClick={() => window.print()}>
            <Printer size={17} /> Печать
          </button>
          <button
            className="menu"
            aria-label="Меню"
            onClick={() => toggle(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </nav>
      </header>
      <main id="top">
        <div className="hero">
          <div className="intro">
            <div className="kicker">
              <i />
              Региональное исследование　/　2024–2026
            </div>
            <h1>
              Экономика
              <br />
              Омской области
            </h1>
            <p>
              В Омске живёт 61% населения области. На город приходится 74%
              продаж продовольствия и 92,5% отгрузки крупных и средних
              предприятий.
            </p>
            <div className="actions">
              <a href="#s0">
                К исследованию <ArrowDown size={17} />
              </a>
              <a href="#s1">
                <MapPin size={17} />
                Карта районов
              </a>
            </div>
          </div>
          <Atlas
            hero
            onPick={(i) => {
              pick(i);
              location.hash = "s1";
            }}
          />
        </div>
        <div className="metrics">
          {[
            [
              ChartNoAxesCombined,
              "ВРП",
              "1 412,6",
              "млрд ₽",
              "+3,9%",
              "реальный рост · 2024",
            ],
            [
              Users,
              "Население",
              "1,806",
              "млн чел.",
              "−0,7%",
              "на 1 января 2025",
            ],
            [
              Building2,
              "Инвестиции",
              "226,1",
              "млрд ₽",
              "−9,9%",
              "реальный спад · 2025",
            ],
            [
              BriefcaseBusiness,
              "Безработица",
              "2,9",
              "%",
              "−0,1 п.п.",
              "за 2025 год",
            ],
          ].map(([Icon, name, num, unit, delta, year], i) => (
            <article key={name}>
              <div className="line">
                {name}
                <span>
                  <Icon size={20} />
                </span>
              </div>
              <strong>
                {num} <em>{unit}</em>
              </strong>
              <div>
                <b className={i === 1 || i === 2 ? "down" : ""}>{delta}</b>{" "}
                {year}
              </div>
            </article>
          ))}
        </div>
        <Overview />
        <Territory selected={selected} pick={pick} />
        <Business />
        <Government />
        <Labor />
        <section id="s5">
          <Title i={5}>Данные и методика</Title>
          <article>
            <h3>Как воспроизвести расчёты</h3>
            <p>
              Базовые годы различаются. Для ВРП использован 2024 год, для
              торговли, инвестиций, бюджета и рабочей силы — 2025-й. Регистрация
              организаций дана на начало 2026 года. Банк России подтверждает
              численность на начало 2025 года в округлении до 1 805,8 тыс.
              человек и выделяет промышленность, аграрный сектор и транзит через
              Транссиб.
            </p>
            <p>
              «Работа России» — открытый API, регион 5500000000000, limit 100,
              получены страницы offset 0, 6, 12, 18, 48, 54 и 60. Исключены
              повторы по ID, записи после 10.12.2026, без положительной нижней
              ставки или идентификаторов юридического лица нужной длины. Отбор
              неслучайный. Для восьми работодателей ИНН и ОГРН сверены с ФНС.
              Сводка hh.ru изменяется со временем, на странице сохранены
              значения при сборе.
            </p>
            <p>
              Картографическая основа ©{" "}
              <a href="https://www.openstreetmap.org/copyright">
                участники OpenStreetMap, ODbL
              </a>
              . Муниципальные границы admin_level=6 получены через Overpass,
              линии и узлы из регионального файла PBF. Геометрия упрощена для
              экрана. Схема не предназначена для измерения расстояний. Состав
              объектов отражает полноту разметки.
            </p>
            <div className="downloads"><a className="btn" href="https://danya-programmer.github.io/omsk-economy-atlas/Omsk-report.pdf"><Download size={16}/> Отчёт · PDF</a>
              {["retail", "jobs", "osm"].map((id, i) => (
                <a className="btn" key={id} href={"/" + id + ".csv"} download>
                  <Download size={16} />
                  {["Торговля", "Вакансии", "Объекты OSM"][i]} · CSV
                </a>
              ))}
            </div>
          </article>
          <article className="sources">
            {"01 02 03 05 06 07 08 09 10 11 12 13 14 15 16 20 28 29 31 34 35 36 37 38"
              .split(" ")
              .map((i) => (
                <a
                  key={i}
                  href={sources[i][1]}
                  target="_blank"
                  rel="noreferrer"
                >
                  <b>{i}</b>
                  {sources[i][0]}
                  <ArrowUpRight size={16} />
                </a>
              ))}
          </article>
        </section>
        <footer>
          Атлас экономики · Омская область<a href="#top">Наверх ↑</a>
        </footer>
      </main>
    </>
  );
}


