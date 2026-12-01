// Samples of step перебор.2.7 - sections R, S, T, U. Path A by default; a fifth
// argument is the reason a form stays outside its holder, as in BAR_FORMS,
// or why it is no violation. Path B samples (`sampleB`) go through barb.mjs:
// rows of the change model of `bar` on the stand; a function as code edits
// the file it is given instead of replacing it.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
export const sampleB = (criterion, form, file, code, outside, mate) => ({ criterion, form, file, code, outside, path: "Б", mate });
const MATE = "src/shared/log/errorPayload.ts";

// A manifest edit: `change(pkg)` returns the edited object.
const manifest = (change) => (before) => JSON.stringify(change(JSON.parse(before)), null, 2) + "\n";
const withDep = (part, name, spec) => manifest((pkg) => ({ ...pkg, [part]: { ...(pkg[part] ?? {}), [name]: spec } }));
const withScript = (name, body) => manifest((pkg) => ({ ...pkg, scripts: { ...pkg.scripts, [name]: body } }));

const panel = (imports, body) => `${imports}\n\nexport const Panel = ({ open }: { readonly open: boolean }) => ${body};`;

export const SAMPLES = [
  // R4: поставляемое разделено осмысленно
  sample("R4", "&& перед элементом", "src/app/a.tsx", panel('import { ShelfChart } from "./ShelfChart";', "<section>{open && <ShelfChart />}</section>")),
  sample("R4", "тернарное, элемент в первой ветке", "src/app/a.tsx", panel('import { ShelfChart } from "./ShelfChart";', "<section>{open ? <ShelfChart /> : null}</section>")),
  sample("R4", "тернарное, элемент во второй ветке", "src/app/a.tsx", panel('import { ShelfChart } from "./ShelfChart";', "<section>{open ? null : <ShelfChart />}</section>")),
  sample("R4", "&& со скобками своими строками", "src/app/a.tsx", panel('import { ShelfChart } from "./ShelfChart";', "(\n  <section>\n    {open && (\n      <ShelfChart />\n    )}\n  </section>\n)")),
  sample("R4", "|| перед элементом", "src/app/a.tsx", "import { ShelfChart } from \"./ShelfChart\";\n\nexport const Panel = ({ empty }: { readonly empty: boolean }) => <section>{empty || <ShelfChart />}</section>;"),
  sample("R4", "?? перед элементом", "src/app/a.tsx", "import { ShelfChart } from \"./ShelfChart\";\n\nexport const Panel = ({ slot }: { readonly slot?: string }) => <section>{slot ?? <ShelfChart />}</section>;"),
  sample("R4", "импорт по умолчанию", "src/app/a.tsx", panel('import ShelfChart from "../ShelfChart";', "<section>{open && <ShelfChart />}</section>")),
  sample("R4", "импорт с переименованием", "src/app/a.tsx", panel('import { Chart as ShelfChart } from "./Chart";', "<section>{open && <ShelfChart />}</section>")),
  sample("R4", "импорт по умолчанию и поимённо", "src/app/a.tsx", panel('import ShelfChart, { type ShelfChartProps } from "./ShelfChart";\n\nexport type PanelChart = ShelfChartProps;', "<section>{open && <ShelfChart />}</section>")),
  sample("R4", "импорт своими строками", "src/app/a.tsx", panel('import {\n  ShelfChart,\n  ShelfLegend,\n} from "./parts";', "(\n  <section>\n    <ShelfLegend />\n    {open && <ShelfChart />}\n  </section>\n)")),
  sample("R4", "импорт коротким адресом ~/", "src/app/a.tsx", panel('import { ShelfChart } from "~/components/ShelfChart/ShelfChart";', "<section>{open && <ShelfChart />}</section>")),
  sample("R4", "импорт коротким адресом @/", "src/app/a.tsx", panel('import { ShelfChart } from "@/components/ShelfChart/ShelfChart";', "<section>{open && <ShelfChart />}</section>")),
  sample("R4", "в function с возвратом", "src/app/a.tsx", "import { ShelfChart } from \"./ShelfChart\";\n\nexport function Panel({ open }: { readonly open: boolean }) {\n  return <section>{open ? <ShelfChart /> : <p>closed</p>}</section>;\n}"),
  sample("R4", "ранний возврат", "src/app/a.tsx", "import { ShelfChart } from \"./ShelfChart\";\n\nexport function Panel({ open }: { readonly open: boolean }) {\n  if (!open) return null;\n  return <ShelfChart />;\n}", "форма 2 R4 в BAR_FORMS: показ по условию не тернарным выражением и не && перед элементом"),
  sample("R4", "пакет статическим импортом в коде", "src/shared/a.ts", "import { parse } from \"marked\";\n\nexport const renderNote = (text: string): string => String(parse(text));", "форма 1 R4 в BAR_FORMS: пакет статическим импортом не в разметке"),

  // R4-бис: тяжёлое содержимое и кэш — часть поставки
  sample("R4-бис", "@import url с https", "src/app/a.css", "@import url(\"https://fonts.example.com/inter.css\");\n\n.shelf {\n  color: inherit;\n}"),
  sample("R4-бис", "@import строкой с https", "src/app/a.css", "@import \"https://fonts.example.com/inter.css\";"),
  sample("R4-бис", "url без кавычек в фоне", "src/app/a.css", ".hero {\n  background: url(https://cdn.example.com/hero.jpg) no-repeat;\n}"),
  sample("R4-бис", "url в @font-face", "src/app/a.css", "@font-face {\n  font-family: Inter;\n  src: url(\"https://cdn.example.com/inter.woff2\") format(\"woff2\");\n}"),
  sample("R4-бис", "url с http", "src/app/a.css", ".hero {\n  background-image: url('http://cdn.example.com/hero.jpg');\n}"),
  sample("R4-бис", "адрес без схемы //", "src/app/a.css", ".hero {\n  background-image: url(//cdn.example.com/hero.jpg);\n}"),
  sample("R4-бис", "image-set строкой", "src/app/a.css", ".hero {\n  background-image: image-set(\"https://cdn.example.com/hero.avif\" type(\"image/avif\"));\n}"),
  sample("R4-бис", "в модуле стилей scss", "src/components/Shelf/shelf.module.scss", ".hero {\n  background: url(\"https://cdn.example.com/hero.jpg\");\n}"),
  sample("R4-бис", "картинка в исходном виде", "src/app/a.css", ".hero {\n  background: url(\"/images/hero-4000.png\");\n}", "форма 1 R4-бис в BAR_FORMS: тяжёлые картинки и шрифты в исходном виде"),
  sample("R4-бис", "чужой адрес в разметке", "src/app/a.tsx", "export const Hero = () => <img src=\"https://cdn.example.com/hero.jpg\" alt=\"\" />;", "форма 2 R4-бис в BAR_FORMS: чужой адрес в разметке и в коде"),

  // S2: записи структурны и несут контекст
  sample("S2", "console.log в функции", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => {\n  console.log(\"shelf\", shelf);\n};"),
  sample("S2", "console.error в перехвате", "src/shared/a.ts", "export const readShelf = (raw: string): unknown => {\n  try {\n    return JSON.parse(raw);\n  } catch (error) {\n    console.error(error);\n    return null;\n  }\n};"),
  sample("S2", "console.warn в стрелке-выражении", "src/shared/a.ts", "export const warnShelf = (shelf: string): void => console.warn(shelf);"),
  sample("S2", "console.table", "src/shared/a.ts", "export const showShelves = (rows: readonly string[]): void => console.table(rows);"),
  sample("S2", "console.group", "src/shared/a.ts", "export const openShelfLog = (shelf: string): void => console.group(shelf);"),
  sample("S2", "console.count", "src/shared/a.ts", "export const countShelf = (shelf: string): void => console.count(shelf);"),
  sample("S2", "console.assert", "src/shared/a.ts", "export const assertShelf = (shelf: string): void => console.assert(shelf.length > 0, shelf);"),
  sample("S2", "console.error ссылкой в .catch", "src/shared/a.ts", "export const loadShelf = (load: () => Promise<void>): void => {\n  load().catch(console.error);\n};"),
  sample("S2", "console ключом в скобках", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => console[\"log\"](shelf);"),
  sample("S2", "console деструктуризацией", "src/shared/a.ts", "const { log } = console;\n\nexport const keepShelf = (shelf: string): void => log(shelf);"),
  sample("S2", "window.console", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => window.console.info(shelf);"),
  sample("S2", "globalThis.console", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => globalThis.console.debug(shelf);"),
  sample("S2", "console в разметке", "src/app/a.tsx", "export const Shelf = ({ name }: { readonly name: string }) => (\n  <button type=\"button\" onClick={() => console.log(name)}>\n    {name}\n  </button>\n);"),
  sample("S2", "своя обёртка журнала", "src/shared/a.ts", "import { logger } from \"./logger\";\n\nexport const keepShelf = (shelf: string): void => logger.info(shelf);", "форма 1 S2 в BAR_FORMS: журнал через свою обёртку либо пакет журнала"),

  // S3: измерение не создаёт нагрузки, которую измеряет
  sample("S3", "performance.now парой", "src/shared/a.ts", "export const timeShelf = (sort: () => void): number => {\n  const start = performance.now();\n  sort();\n  return performance.now() - start;\n};"),
  sample("S3", "mark и measure", "src/shared/a.ts", "export const markShelf = (sort: () => void): void => {\n  performance.mark(\"shelf-start\");\n  sort();\n  performance.measure(\"shelf\", \"shelf-start\");\n};"),
  sample("S3", "console.time и timeEnd", "src/shared/a.ts", "export function timeShelf(sort: () => void): void {\n  console.time(\"shelf\");\n  sort();\n  console.timeEnd(\"shelf\");\n}"),
  sample("S3", "console.timeLog", "src/shared/a.ts", "export const stepShelf = (step: string): void => console.timeLog(\"shelf\", step);"),
  sample("S3", "PerformanceObserver", "src/shared/a.ts", "export const watchShelf = (report: (name: string) => void): PerformanceObserver => {\n  const watcher = new PerformanceObserver((list) => list.getEntries().forEach((one) => report(one.name)));\n  watcher.observe({ entryTypes: [\"measure\"] });\n  return watcher;\n};"),
  sample("S3", "window.performance", "src/shared/a.ts", "export const shelfStamp = (): number => window.performance.now();"),
  sample("S3", "globalThis.performance", "src/shared/a.ts", "export const markShelf = (): void => {\n  globalThis.performance.mark(\"shelf\");\n};"),
  sample("S3", "performance деструктуризацией", "src/shared/a.ts", "const { now } = performance;\n\nexport const shelfStamp = (): number => now.call(performance);"),
  sample("S3", "performance.now ссылкой", "src/shared/a.ts", "export const shelfClock: () => number = performance.now.bind(performance);"),
  sample("S3", "getEntriesByName", "src/shared/a.ts", "export const shelfSpent = (): number => performance.getEntriesByName(\"shelf\")[0]?.duration ?? 0;"),
  sample("S3", "чтение раскладки между отметками", "src/shared/a.ts", "export const timeShelf = (shelf: HTMLElement): number => {\n  const start = performance.now();\n  const height = shelf.offsetHeight;\n  return performance.now() - start + height * 0;\n};"),
  sample("S3", "измерение в хуке", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const Shelf = () => {\n  useEffect(() => {\n    performance.mark(\"shelf-shown\");\n  }, []);\n  return <section>shelf</section>;\n};"),
  sample("S3", "Date.now", "src/shared/a.ts", "export const timeShelf = (sort: () => void): number => {\n  const start = Date.now();\n  sort();\n  return Date.now() - start;\n};", "форма 1 S3 в BAR_FORMS: измерение через Date.now"),

  // S4: диагностика вне управляющего контура
  sample("S4", "performance.now", "src/shared/a.ts", "export const shelfStamp = (): number => performance.now();"),
  sample("S4", "performance деструктуризацией", "src/shared/a.ts", "const { mark } = performance;\n\nexport const markShelf = (): void => {\n  mark.call(performance, \"shelf\");\n};"),
  sample("S4", "флаг отладки в условии", "src/shared/a.ts", "import { debugShelf } from \"./flags\";\n\nexport const shelfLimit = (): number => (debugShelf ? 5 : 50);", "форма 2 S4 в BAR_FORMS: флаг отладки в условии"),

  // S5: диагностику можно выключить, и в поставке её нет
  sample("S5", "console.debug", "src/shared/a.ts", "export const traceShelf = (shelf: string): void => console.debug(shelf);"),
  sample("S5", "console.dir", "src/shared/a.ts", "export const traceShelf = (shelf: object): void => console.dir(shelf);"),
  sample("S5", "console.trace", "src/shared/a.ts", "export const traceShelf = (): void => console.trace();"),
  sample("S5", "performance.measure", "src/shared/a.ts", "export const measureShelf = (): void => {\n  performance.measure(\"shelf\");\n};"),
  sample("S5", "console.info ссылкой", "src/shared/a.ts", "export const traceShelves = (shelves: readonly string[]): void => shelves.forEach(console.info);"),
  sample("S5", "пакет метрик", "src/shared/a.ts", "import { metrics } from \"./metrics\";\n\nexport const traceShelf = (): void => metrics.count(\"shelf\");", "форма 2 S5 в BAR_FORMS: измерение через пакет метрик"),

  // S6: старт и остановка определены
  sample("S6", "beforeunload", "src/shared/a.ts", "export const guardShelf = (flush: () => void): (() => void) => {\n  window.addEventListener(\"beforeunload\", flush);\n  return () => window.removeEventListener(\"beforeunload\", flush);\n};"),
  sample("S6", "pagehide с fetch", "src/shared/a.ts", "export const guardShelf = (draft: () => string): void => {\n  addEventListener(\"pagehide\", () => {\n    void fetch(\"/api/drafts\", { method: \"POST\", body: draft() });\n  });\n};"),
  sample("S6", "unload в одинарных кавычках", "src/shared/a.ts", "export const guardShelf = (flush: () => void): void => {\n  window.addEventListener('unload', flush);\n};"),
  sample("S6", "событие своей строкой", "src/shared/a.ts", "export const guardShelf = (flush: () => void): void => {\n  window.addEventListener(\n    \"pagehide\",\n    flush,\n  );\n};"),
  sample("S6", "onbeforeunload присваиванием", "src/shared/a.ts", "export const guardShelf = (flush: () => void): void => {\n  window.onbeforeunload = flush;\n};"),
  sample("S6", "onpagehide присваиванием", "src/shared/a.ts", "export const guardShelf = (flush: () => void): void => {\n  window.onpagehide = () => flush();\n};"),
  sample("S6", "в эффекте компонента", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const Shelf = ({ flush }: { readonly flush: () => void }) => {\n  useEffect(() => {\n    window.addEventListener(\"pagehide\", flush);\n    return () => window.removeEventListener(\"pagehide\", flush);\n  }, [flush]);\n  return <section>shelf</section>;\n};"),
  sample("S6", "отложенная запись стрелкой", "src/shared/a.ts", "let timer: ReturnType<typeof setTimeout> | undefined;\n\nexport const keepDraft = (text: string, saveDraft: (t: string) => void): void => {\n  clearTimeout(timer);\n  timer = setTimeout(() => saveDraft(text), 500);\n};"),
  sample("S6", "отложенная запись методом", "src/shared/a.ts", "import { drafts } from \"./drafts\";\n\nlet timer = 0;\n\nexport const keepDraft = (text: string): void => {\n  window.clearTimeout(timer);\n  timer = window.setTimeout(() => {\n    drafts.persist(text);\n  }, 500);\n};"),
  sample("S6", "отложенная запись через function", "src/shared/a.ts", "let timer: ReturnType<typeof setTimeout> | undefined;\n\nexport const keepDraft = (text: string, saveDraft: (t: string) => void): void => {\n  clearTimeout(timer);\n  timer = setTimeout(function () {\n    saveDraft(text);\n  }, 500);\n};"),
  sample("S6", "отложенная запись ссылкой", "src/shared/a.ts", "let timer: ReturnType<typeof setTimeout> | undefined;\n\nexport const keepDraft = (saveDraft: () => void): void => {\n  clearTimeout(timer);\n  timer = setTimeout(saveDraft, 500);\n};"),
  sample("S6", "отложенная запись асинхронной стрелкой", "src/shared/a.ts", "let timer: ReturnType<typeof setTimeout> | undefined;\n\nexport const keepDraft = (text: string, saveDraft: (t: string) => Promise<void>): void => {\n  clearTimeout(timer);\n  timer = setTimeout(async () => {\n    await saveDraft(text);\n  }, 500);\n};"),
  sample("S6", "отложенная запись входом onSave", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const Draft = ({ onSave }: { readonly onSave: (text: string) => void }) => {\n  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);\n  return (\n    <textarea\n      onChange={(event) => {\n        clearTimeout(timer.current);\n        const text = event.target.value;\n        timer.current = setTimeout(() => onSave(text), 500);\n      }}\n    />\n  );\n};"),
  sample("S6", "старт без проверки настройки", "src/app/a.ts", "export const shelfBase = String(import.meta.env.VITE_SHELF_BASE);", "форма 1 S6 в BAR_FORMS: старт"),
  sample("S6", "сигнал процесса", "src/shared/a.ts", "export const stopShelf = (close: () => void): void => {\n  process.on(\"SIGTERM\", close);\n};", "форма 2 S6 в BAR_FORMS: остановка вне страницы"),
  sample("S6", "visibilitychange", "src/shared/a.ts", "export const guardShelf = (flush: () => void): void => {\n  document.addEventListener(\"visibilitychange\", () => {\n    if (document.visibilityState === \"hidden\") flush();\n  });\n};", "форма 3 S6 в BAR_FORMS: уход через visibilitychange"),
  sample("S6", "debounce из пакета", "src/shared/a.ts", "import { debounce } from \"./debounce\";\n\nexport const keepDraft = debounce((text: string, saveDraft: (t: string) => void) => saveDraft(text), 500);", "форма 4 S6 в BAR_FORMS: помощник из пакета"),

  // S7: исчерпание ресурса — ожидаемое состояние
  sample("S7", "fetch POST", "src/shared/a.ts", "export const sendShelf = (shelf: string): Promise<Response> => fetch(\"/api/shelves\", { method: \"POST\", body: shelf });"),
  sample("S7", "метод строчными", "src/shared/a.ts", "export const sendShelf = (shelf: string): Promise<Response> => fetch(\"/api/shelves\", { method: \"put\", body: shelf });"),
  sample("S7", "axios.post", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const sendShelf = (shelf: string): Promise<unknown> => axios.post(\"/api/shelves\", { shelf });"),
  sample("S7", "axios.patch с параметром типа", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const sendShelf = (shelf: string): Promise<unknown> => axios.patch<{ ok: boolean }>(\"/api/shelves\", { shelf });"),
  sample("S7", "клиент входом post", "src/shared/a.ts", "import type { Client } from \"./client\";\n\nexport const sendShelf = (client: Client, shelf: string): Promise<unknown> => client.post(\"/api/shelves\", { shelf });"),
  sample("S7", "sendBeacon", "src/shared/a.ts", "export const sendShelf = (shelf: string): boolean => navigator.sendBeacon(\"/api/shelves\", shelf);"),
  sample("S7", "localStorage.setItem", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => localStorage.setItem(\"shelf-name\", shelf);"),
  sample("S7", "sessionStorage ключом", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => {\n  sessionStorage[\"shelf-name\"] = shelf;\n};"),
  sample("S7", "localStorage полем", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => {\n  localStorage.shelfName = shelf;\n};"),
  sample("S7", "document.cookie", "src/shared/a.ts", "export const keepShelf = (shelf: string): void => {\n  document.cookie = `shelf=${shelf}`;\n};"),
  sample("S7", "IndexedDB put", "src/shared/a.ts", "export const keepShelf = (store: IDBObjectStore, shelf: { readonly id: string }): IDBRequest => store.put(shelf);"),
  sample("S7", "запись в разметке", "src/app/a.tsx", "export const Keep = ({ shelf }: { readonly shelf: string }) => (\n  <button type=\"button\" onClick={() => localStorage.setItem(\"shelf-name\", shelf)}>\n    keep\n  </button>\n);"),
  sample("S7", "очередь в памяти", "src/shared/a.ts", "const queue: string[] = [];\n\nexport const enqueueShelf = (shelf: string): void => {\n  queue.push(shelf);\n};", "форма 1 S7 в BAR_FORMS: исчерпание без записи наружу"),

  // T1: текст не вшит в узлы представления
  sample("T1", "текст между тегами", "src/app/a.tsx", "export const Title = () => <h2>Shelves</h2>;"),
  sample("T1", "текст своей строкой под тегом", "src/app/a.tsx", "export const Title = () => (\n  <h2>\n    Shelves of notes\n  </h2>\n);"),
  sample("T1", "title строкой", "src/app/a.tsx", "export const Close = ({ onClose }: { readonly onClose: () => void }) => <button type=\"button\" title=\"Close shelf\" onClick={onClose} />;"),
  sample("T1", "placeholder", "src/app/a.tsx", "export const Find = () => <input placeholder=\"Find a shelf\" />;"),
  sample("T1", "aria-label", "src/app/a.tsx", "export const Close = ({ onClose }: { readonly onClose: () => void }) => <button type=\"button\" aria-label=\"Close shelf\" onClick={onClose} />;"),
  sample("T1", "alt", "src/app/a.tsx", "export const Cover = ({ src }: { readonly src: string }) => <img src={src} alt=\"Shelf cover\" />;"),
  sample("T1", "строки тернарного между тегами", "src/app/a.tsx", "export const Mode = ({ dark }: { readonly dark: boolean }) => <p>{dark ? \"Dark shelf\" : \"Light shelf\"}</p>;"),
  sample("T1", "строка после && между тегами", "src/app/a.tsx", "export const Empty = ({ empty }: { readonly empty: boolean }) => <p>{empty && \"Nothing on the shelf\"}</p>;"),
  sample("T1", "title строкой в фигурных скобках", "src/app/a.tsx", "export const Close = ({ onClose }: { readonly onClose: () => void }) => <button type=\"button\" title={\"Close shelf\"} onClick={onClose} />;"),
  sample("T1", "aria-label шаблоном", "src/app/a.tsx", "export const Close = ({ name }: { readonly name: string }) => <button type=\"button\" aria-label={`Close ${name}`} />;"),
  sample("T1", "шаблон между тегами", "src/app/a.tsx", "export const Count = ({ count }: { readonly count: number }) => <p>{`${count} shelves`}</p>;"),
  sample("T1", "текст после выражения", "src/app/a.tsx", "export const Count = ({ count }: { readonly count: number }) => <p>{count} shelves</p>;"),
  sample("T1", "текст перед выражением", "src/app/a.tsx", "export const Total = ({ total }: { readonly total: number }) => <p>Total: {total}</p>;"),
  sample("T1", "склейка строки между тегами", "src/app/a.tsx", "export const Count = ({ count }: { readonly count: number }) => <p>{count + \" shelves\"}</p>;"),
  sample("T1", "текст в function с возвратом", "src/app/a.tsx", "export function Title() {\n  return <h2>Shelves</h2>;\n}"),
  sample("T1", "строка в файле логики", "src/shared/a.ts", "export const shelfError = (): Error => new Error(\"Shelf is full\");", "форма 1 T1 в BAR_FORMS: текст для человека в файлах .ts"),
  sample("T1", "подпись переменной", "src/app/a.tsx", "export const Count = ({ count }: { readonly count: number }) => {\n  const label = String(count) + \" shelves\";\n  return <p>{label}</p>;\n};", "форма 1 T1 в BAR_FORMS: строка, собранная в теле компонента и выведенная переменной"),

  // T4: раскладка переживает другую длину строки
  sample("T4", "текст в кнопке", "src/app/a.tsx", "export const Keep = ({ onKeep }: { readonly onKeep: () => void }) => (\n  <button type=\"button\" onClick={onKeep}>\n    Keep shelf\n  </button>\n);"),
  sample("T4", "текст в label", "src/app/a.tsx", "export const Name = () => <label htmlFor=\"shelf-name\">Shelf name</label>;"),
  sample("T4", "текст после выражения", "src/app/a.tsx", "export const Count = ({ count }: { readonly count: number }) => <span>{count} shelves left</span>;"),
  sample("T4", "ширина в листе", "src/app/a.css", ".keep {\n  width: 6rem;\n  white-space: nowrap;\n}", "форма 1 T4 в BAR_FORMS: длина строки, ограниченная стилем"),
  sample("T4", "направление письма", "src/app/a.css", ".shelf {\n  margin-left: 1rem;\n}", "форма 2 T4 в BAR_FORMS: обратное направление письма"),

  // T2: числа, даты и денежные величины форматируются по региону
  sample("T2", "toFixed", "src/shared/a.ts", "export const shelfWeight = (kg: number): string => kg.toFixed(2);"),
  sample("T2", "toLocaleDateString без региона", "src/shared/a.ts", "export const shelfDay = (at: Date): string => at.toLocaleDateString();"),
  sample("T2", "toLocaleString без региона", "src/shared/a.ts", "export const shelfCount = (n: number): string => n.toLocaleString();"),
  sample("T2", "toLocaleTimeString без региона", "src/shared/a.ts", "export const shelfTime = (at: Date): string => at.toLocaleTimeString();"),
  sample("T2", "toLocaleString с undefined", "src/shared/a.ts", "export const shelfPrice = (n: number): string => n.toLocaleString(undefined, { style: \"currency\", currency: \"EUR\" });"),
  sample("T2", "Intl.NumberFormat без региона", "src/shared/a.ts", "export const shelfCount = (n: number): string => new Intl.NumberFormat().format(n);"),
  sample("T2", "Intl.DateTimeFormat без new и региона", "src/shared/a.ts", "export const shelfDay = (at: Date): string => Intl.DateTimeFormat().format(at);"),
  sample("T2", "Intl.NumberFormat с undefined", "src/shared/a.ts", "export const shelfShare = (n: number): string => new Intl.NumberFormat(undefined, { style: \"percent\" }).format(n);"),
  sample("T2", "toPrecision", "src/shared/a.ts", "export const shelfWeight = (kg: number): string => kg.toPrecision(3);"),
  sample("T2", "toDateString", "src/shared/a.ts", "export const shelfDay = (at: Date): string => at.toDateString();"),
  sample("T2", "регион строкой у toLocaleDateString", "src/shared/a.ts", "export const shelfDay = (at: Date): string => at.toLocaleDateString(\"en-US\");"),
  sample("T2", "регион строкой у Intl", "src/shared/a.ts", "export const shelfCount = (n: number): string => new Intl.NumberFormat('en-US').format(n);"),
  sample("T2", "toFixed в разметке", "src/app/a.tsx", "export const Weight = ({ kg }: { readonly kg: number }) => <span>{kg.toFixed(1)}</span>;"),
  sample("T2", "склейка числа со строкой", "src/shared/a.ts", "export const shelfDay = (at: Date): string => at.getDate() + \".\" + (at.getMonth() + 1);", "форма 1 T2 в BAR_FORMS: склейка числа со строкой и дата по частям"),

  // T3: множественные формы учитывают правила языка
  sample("T3", "=== 1 тернарным", "src/shared/a.ts", "export const shelfWord = (n: number): string => (n === 1 ? \"shelf\" : \"shelves\");"),
  sample("T3", "!== 1 тернарным", "src/shared/a.ts", "export const shelfWord = (n: number): string => (n !== 1 ? \"shelves\" : \"shelf\");"),
  sample("T3", "шаблоном", "src/shared/a.ts", "export const shelfWord = (n: number): string => (n === 1 ? `${n} shelf` : `${n} shelves`);"),
  sample("T3", "тернарное своими строками", "src/shared/a.ts", "export const shelfWord = (n: number): string =>\n  n === 1\n    ? \"shelf\"\n    : \"shelves\";"),
  sample("T3", "длина массива", "src/shared/a.ts", "export const shelfWord = (shelves: readonly string[]): string => (shelves.length === 1 ? \"shelf\" : \"shelves\");"),
  sample("T3", "единица слева", "src/shared/a.ts", "export const shelfWord = (n: number): string => (1 === n ? \"shelf\" : \"shelves\");"),
  sample("T3", "ранний возврат при единице", "src/shared/a.ts", "export function shelfWord(n: number): string {\n  if (n === 1) return \"shelf\";\n  return \"shelves\";\n}"),
  sample("T3", "в разметке", "src/app/a.tsx", "export const Count = ({ n }: { readonly n: number }) => <span>{n === 1 ? \"shelf\" : \"shelves\"}</span>;"),
  sample("T3", "больше единицы", "src/shared/a.ts", "export const shelfWord = (n: number): string => (n > 1 ? \"shelves\" : \"shelf\");", "форма 1 T3 в BAR_FORMS: выбор формы сравнением кроме === 1"),

  // R1, R2, R3: зависимости — путь Б, модель правки
  sampleB("R1", "новая в dependencies", "package.json", withDep("dependencies", "date-fns", "4.1.0"), undefined, MATE),
  sampleB("R1", "новая в devDependencies", "package.json", withDep("devDependencies", "size-limit", "11.2.0"), undefined, MATE),
  sampleB("R3", "версия переставлена", "package.json", withDep("dependencies", "axios", "1.21.0"), undefined, MATE),
  sampleB("R2", "пакет впервые в коде", "src/shared/log/zzSampleCx.ts", "import clsx from \"clsx\";\n\nexport const shelfClass = (open: boolean): string => clsx(\"shelf\", { open });"),
  sampleB("R1", "пакет впервые в коде динамическим импортом", "src/shared/log/zzSampleStore.ts", "export const shelfStore = async (): Promise<unknown> => {\n  const { configureStore } = await import(\"@reduxjs/toolkit\");\n  return configureStore({ reducer: {} });\n};"),
  sampleB("R3", "пакет впервые в коде реэкспортом", "src/shared/log/zzSampleCx.ts", "export { default as shelfCx } from \"clsx\";"),
  sampleB("R1", "правка одного манифеста", "package.json", withDep("dependencies", "date-fns", "4.1.0"), "форма 1 R1 в BAR_FORMS: правка одного манифеста, без кода и стилей"),
  sampleB("R1", "скрипт с сети", "index.html", "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <script src=\"https://cdn.example.com/chart.js\"></script>\n  </head>\n</html>", "форма 2 R1 в BAR_FORMS: зависимость вне манифеста"),
  sampleB("R2", "два пакета одного назначения", "package.json", withDep("dependencies", "classnames", "2.5.1"), "форма 2 R2 в BAR_FORMS: два пакета одного назначения под разными именами"),
  sampleB("R3", "вес в критическом пути", "src/shared/a.ts", "export const zzNone = 1;", "форма 2 R3 в BAR_FORMS: вес зависимости покажет сборка"),

  // R1-бис: версии зафиксированы — путь Б, модель правки
  sampleB("R1-бис", "^", "package.json", withDep("dependencies", "date-fns", "^4.1.0"), undefined, MATE),
  sampleB("R1-бис", "~", "package.json", withDep("dependencies", "date-fns", "~4.1.0"), undefined, MATE),
  sampleB("R1-бис", "*", "package.json", withDep("dependencies", "date-fns", "*"), undefined, MATE),
  sampleB("R1-бис", ">=", "package.json", withDep("dependencies", "date-fns", ">=4.1.0"), undefined, MATE),
  sampleB("R1-бис", "1.x", "package.json", withDep("dependencies", "date-fns", "4.x"), undefined, MATE),
  sampleB("R1-бис", "латест", "package.json", withDep("dependencies", "date-fns", "latest"), undefined, MATE),
  sampleB("R1-бис", "неполная версия", "package.json", withDep("dependencies", "date-fns", "4"), undefined, MATE),
  sampleB("R1-бис", "неполная версия с минором", "package.json", withDep("dependencies", "date-fns", "4.1"), undefined, MATE),
  sampleB("R1-бис", ">", "package.json", withDep("dependencies", "date-fns", ">4.0.0"), undefined, MATE),
  sampleB("R1-бис", "диапазон через дефис", "package.json", withDep("dependencies", "date-fns", "4.0.0 - 4.1.0"), undefined, MATE),
  sampleB("R1-бис", "ветка репозитория", "package.json", withDep("dependencies", "date-fns", "github:date-fns/date-fns"), undefined, MATE),
  sampleB("R1-бис", "псевдоним с диапазоном", "package.json", withDep("dependencies", "dates", "npm:date-fns@^4.1.0"), undefined, MATE),
  sampleB("R1-бис", "в devDependencies", "package.json", withDep("devDependencies", "size-limit", "^11.2.0"), undefined, MATE),
  sampleB("R1-бис", "пакет монорепозитория", "packages/zz/package.json", "{\n  \"name\": \"zz\",\n  \"dependencies\": { \"date-fns\": \"^4.1.0\" }\n}", "форма 1 R1-бис в BAR_FORMS: манифест пакета монорепозитория"),

  // R5: бюджет размера объявлен, а рост объясняется — путь Б
  sampleB("R5", "бюджет в фактах", ".context/01-facts.md", (before) => before + "\n| бюджет поставки | `60` КБ |\n", undefined, MATE),
  sampleB("R5", "bundlesize в манифесте", "package.json", manifest((pkg) => ({ ...pkg, bundlesize: [{ path: "dist/*.js", maxSize: "60 kB" }] })), undefined, MATE),
  sampleB("R5", "файл size-limit", ".size-limit.json", "[\n  { \"path\": \"dist/*.js\", \"limit\": \"60 kB\" }\n]", undefined, MATE),
  sampleB("R5", "предел сборщика в конфиге", "vite.config.ts", "import { defineConfig } from \"vite\";\n\nexport default defineConfig({\n  build: { chunkSizeWarningLimit: 600 },\n});", undefined, MATE),
  sampleB("R5", "рост без правки бюджета", "src/shared/a.ts", "export const zzNone = 1;", "форма 1 R5 в BAR_FORMS: рост поставки без правки бюджета"),

  // U1, U2, U3: конвейер — путь Б, модель правки
  sampleB("U1", "workflow GitHub", ".github/workflows/ci.yml", "on: push\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test\n      - run: npm run typecheck\n", undefined, MATE),
  sampleB("U1", "workflow .yaml", ".github/workflows/ci.yaml", "on: push\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm run check\n", undefined, MATE),
  sampleB("U1", "GitLab", ".gitlab-ci.yml", "check:\n  script:\n    - npm run check\n", undefined, MATE),
  sampleB("U1", "CircleCI", ".circleci/config.yml", "version: 2.1\njobs:\n  check:\n    steps:\n      - run: npm run check\n", undefined, MATE),
  sampleB("U1", "Azure", "azure-pipelines.yml", "steps:\n  - script: npm run check\n", undefined, MATE),
  sampleB("U1", "Drone", ".drone.yml", "kind: pipeline\nsteps:\n  - name: check\n    commands:\n      - npm run check\n", undefined, MATE),
  sampleB("U1", "Woodpecker", ".woodpecker.yml", "steps:\n  check:\n    commands:\n      - npm run check\n", undefined, MATE),
  sampleB("U1", "своё действие GitHub", ".github/actions/check/action.yml", "runs:\n  using: composite\n  steps:\n    - run: npm run check\n      shell: bash\n", undefined, MATE),
  sampleB("U1", "связка переставлена", "package.json", withScript("check", "npm test && npm run typecheck && npm run lint && npm run format:check && node .claude/tools/graph.mjs verify"), undefined, MATE),
  sampleB("U1", "хук husky", ".husky/pre-commit", "npm test\n", undefined, MATE),
  sampleB("U1", "lefthook", "lefthook.yml", "pre-commit:\n  commands:\n    test:\n      run: npm test\n", undefined, MATE),
  sampleB("U2", "continue-on-error в workflow", ".github/workflows/ci.yml", "on: push\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm run check\n        continue-on-error: true\n", undefined, MATE),
  sampleB("U2", "|| true в звене", "package.json", withScript("lint", "eslint . || true"), undefined, MATE),
  sampleB("U3", "|| true в workflow", ".github/workflows/ci.yml", "on: push\njobs:\n  check:\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test || true\n", undefined, MATE),
  sample("U2", "eslint-disable в коде", "src/shared/a.ts", "export const traceShelf = (shelf: string): void => {\n  // eslint-disable-next-line no-console\n  console.info(shelf);\n};"),
  sample("U2", "eslint-disable блоком на файл", "src/shared/a.ts", "/* eslint-disable */\nexport const shelfLimit = 50;"),
  sample("U3", "prettier-ignore в коде", "src/shared/a.ts", "// prettier-ignore\nexport const shelfGrid = [\n  1, 0,\n  0, 1,\n];"),
  sample("U3", "prettier-ignore в разметке", "src/app/a.tsx", "export const Grid = () => (\n  // prettier-ignore\n  <table><tbody><tr><td>1</td><td>0</td></tr></tbody></table>\n);"),
  sample("U3", "stylelint-disable в листе", "src/app/a.css", "/* stylelint-disable-next-line selector-class-pattern */\n.shelf_item {\n  color: inherit;\n}"),
  sample("U3", "stylelint-disable в модуле scss", "src/components/Shelf/shelf.module.scss", "// stylelint-disable selector-class-pattern\n.shelf_item {\n  color: inherit;\n}"),
  sampleB("U3", "звено выкинуто из связки", "package.json", withScript("check", "npm run typecheck && npm test"), undefined, MATE),
];
