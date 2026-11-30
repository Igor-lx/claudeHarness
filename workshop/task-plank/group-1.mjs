// Samples of step перебор.2.1 - sections A and B, path A. Main form of each
// holder and its variants on the axes of the plan; a fifth argument is the
// reason a form stays outside its holder, as in BAR_FORMS.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
// Path B: the row comes from the graph, the map or the base - run by pathb.mjs
// on a stand copy; path A check skips it.
export const sampleB = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside, path: "Б" });
const bigFile = Array.from({ length: 300 }, (_, i) => `export const step${String(i)} = (value: number): number => value + ${String(i)};`).join("\n");

export const SAMPLES = [
  // A1-тер: команда; оформление
  sample("A1-тер", "команда: стрелка правит модуль и отвечает", "src/shared/a.ts", "let issued = 0;\n\nexport const issueTicket = (): number => {\n  issued += 1;\n  return issued;\n};"),
  sample("A1-тер", "команда: function правит модуль и отвечает", "src/shared/a.ts", "let issued = 0;\n\nexport function issueTicket(): number {\n  issued += 1;\n  return issued;\n}"),
  sample("A1-тер", "команда: хук ставит состояние и отвечает", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useCounter = () => {\n  const [count, setCount] = useState(0);\n  const bump = (): number => {\n    setCount(count + 1);\n    return count + 1;\n  };\n  return bump;\n};"),
  sample("A1-тер", "команда: контейнер модуля дописан и ответ", "src/shared/a.ts", "const seen = new Set<string>();\n\nexport const markSeen = (id: string): boolean => {\n  seen.add(id);\n  return seen.size > 1;\n};"),
  sample("A1-тер", "оформление: шаблон с текстом от reduce", "src/shared/a.ts", "export const totalLabel = (prices: readonly number[]): string =>\n  `Total: ${prices.reduce((sum, price) => sum + price, 0)}`;"),
  sample("A1-тер", "оформление: function, toFixed от умножения", "src/shared/a.ts", "export function taxLabelHere(price: number, rate: number): string {\n  return (price * rate).toFixed(2);\n}"),
  sample("A1-тер", "оформление: Intl от Math", "src/shared/a.ts", "export const roundedLabel = (value: number): string =>\n  new Intl.NumberFormat(\"en\").format(Math.round(value));"),
  sample("A1-тер", "оформление: склейка со строкой от остатка", "src/shared/a.ts", "export const minutesLabel = (seconds: number): string =>\n  String(Math.floor(seconds / 60)) + \":\" + String(seconds % 60);"),
  sample("A1-тер", "оформление: toLocaleString от умножения в tsx", "src/app/a.tsx", "export const Price = ({ count, unit }: { count: number; unit: number }) => (\n  <span>{(count * unit).toLocaleString()}</span>\n);"),

  // A4: режим (флаг — путь Б)
  sample("A4", "режим объединением строк, стрелка", "src/shared/a.ts", "export const labelOfHere = (name: string, mode: \"short\" | \"long\"): string =>\n  mode === \"short\" ? name.slice(0, 3) : name;"),
  sample("A4", "режим объединением строк, function", "src/shared/a.ts", "export function labelOfHere(name: string, mode: \"short\" | \"long\"): string {\n  if (mode === \"short\") return name.slice(0, 3);\n  return name;\n}"),
  sample("A4", "режим с умолчанием", "src/shared/a.ts", "export const labelOfHere = (name: string, mode: \"short\" | \"long\" = \"long\"): string =>\n  mode === \"short\" ? name.slice(0, 3) : name;"),

  // A5-тер: разметка обращается наружу либо ко времени
  sample("A5-тер", "fetch в обработчике разметки", "src/app/a.tsx", "export const Save = ({ id }: { id: string }) => (\n  <button type=\"button\" onClick={() => void fetch(`/api/notes/${id}`, { method: \"POST\" })}>\n    Save\n  </button>\n);"),
  sample("A5-тер", "хранилище в теле компонента", "src/app/a.tsx", "export const Theme = () => {\n  const theme = localStorage.getItem(\"theme\") ?? \"light\";\n  return <div data-theme={theme} />;\n};"),
  sample("A5-тер", "время в разметке", "src/app/a.tsx", "export const Clock = () => <time>{Date.now()}</time>;"),
  sample("A5-тер", "axios в эффекте", "src/app/a.tsx", "import axios from \"axios\";\nimport { useEffect } from \"react\";\n\nexport const Ping = () => {\n  useEffect(() => {\n    void axios.get(\"/api/ping\");\n  }, []);\n  return null;\n};"),
  sample("A5-тер", "fetch в файле .jsx", "src/app/a.jsx", "export const Save = ({ id }) => (\n  <button type=\"button\" onClick={() => fetch(`/api/notes/${id}`)}>Save</button>\n);"),

  // A6 и B11: дубль числа
  sample("A6", "число повторено при имени, стрелка", "src/shared/a.ts", "const PAGE_SIZE = 20;\n\nexport const firstPageHere = (items: readonly string[]): string[] => items.slice(0, 20);\nexport const pages = (count: number): number => Math.ceil(count / PAGE_SIZE);"),
  sample("A6", "число повторено при имени, tsx", "src/app/a.tsx", "const MAX_ROWS = 50;\n\nexport const Rows = ({ rows }: { rows: readonly string[] }) => (\n  <ul data-max={MAX_ROWS}>{rows.slice(0, 50).map((row) => <li key={row}>{row}</li>)}</ul>\n);"),
  sample("B11", "настройка повторена числом при имени", "src/shared/a.ts", "export const RETRY_LIMIT = 3;\n\nexport function shouldRetry(attempt: number): boolean {\n  return attempt < 3;\n}"),

  // A7: хук, отданный наружу, запоминает правило на месте
  sample("A7", "useMemo с правилом, стрелка", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useDiscount = (price: number): number =>\n  useMemo(() => (price > 100 ? price * 0.9 : price), [price]);"),
  sample("A7", "useMemo с правилом, function", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport function useDiscount(price: number): number {\n  const total = useMemo(() => (price > 100 ? price * 0.9 : price), [price]);\n  return total;\n}"),

  // A7-бис: внешнее; оркестрация
  sample("A7-бис", "шаг входа и свой шаг наружу", "src/shared/a.ts", "export const publish = async (save: () => Promise<void>): Promise<void> => {\n  await save();\n  await fetch(\"/api/notify\", { method: \"POST\" });\n};"),
  sample("A7-бис", "function: шаг входа и хранилище", "src/shared/a.ts", "export async function publish(save: () => Promise<void>): Promise<void> {\n  await save();\n  localStorage.removeItem(\"draft\");\n}"),
  sample("A7-бис", "ждёт шаг входа и свой помощник", "src/shared/a.ts", "const notify = async (id: string): Promise<void> => {\n  await Promise.resolve(id);\n};\n\nexport const publish = async (id: string, save: (id: string) => Promise<void>): Promise<void> => {\n  await save(id);\n  await notify(id);\n};"),
  sample("A7-бис", "только шаги входа — чистая оркестрация", "src/shared/a.ts", "export const sync = async (pull: () => Promise<string[]>, push: (items: string[]) => Promise<void>): Promise<void> => {\n  const items = await pull();\n  await push(items);\n};", "не нарушение: все шаги пришли входом — функция только оркеструет"),

  // A8-бис: файл общей области не берёт ничего из своей папки
  sample("A8-бис", "чужая область в папке общего слоя", "src/shared/money/a.ts", "export const slugOfHere = (title: string): string => title.toLowerCase().replace(/\\s+/g, \"-\");"),

  // A9-кватер, A14: время либо случай на месте
  sample("A9-кватер", "Date.now", "src/shared/a.ts", "export const isFreshHere = (stamp: number): boolean => Date.now() - stamp < MAX_AGE_MS;\nconst MAX_AGE_MS = 1000;"),
  sample("A9-кватер", "new Date в function", "src/shared/a.ts", "export function yearOf(): number {\n  return new Date().getFullYear();\n}"),
  sample("A9-кватер", "Math.random", "src/shared/a.ts", "export const pick = (items: readonly string[]): string | undefined =>\n  items[Math.floor(Math.random() * items.length)];"),
  sample("A9-кватер", "performance.now", "src/shared/a.ts", "export const elapsed = (from: number): number => performance.now() - from;"),
  sample("A9-кватер", "crypto.randomUUID", "src/shared/a.ts", "export const newId = (): string => crypto.randomUUID();"),
  sample("A14", "время на месте", "src/shared/a.ts", "export const stamp = (text: string): string => `${text}@${Date.now()}`;"),

  // A11, A14: обращение наружу
  sample("A11", "fetch из логики", "src/shared/a.ts", "export const loadNotes = async (): Promise<unknown> => (await fetch(\"/api/notes\")).json();"),
  sample("A11", "axios из логики", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const loadNotes = async (): Promise<unknown> => (await axios.get(\"/api/notes\")).data;"),
  sample("A14", "хранилище из логики", "src/shared/a.ts", "export const draftOf = (): string => localStorage.getItem(\"draft\") ?? \"\";"),
  sample("A14", "sessionStorage в function", "src/shared/a.ts", "export function saveDraft(text: string): void {\n  sessionStorage.setItem(\"draft\", text);\n}"),
  sample("A14", "заголовок документа", "src/shared/a.ts", "export const retitle = (title: string): void => {\n  document.title = title;\n};"),
  sample("A14", "ky из логики", "src/shared/a.ts", "import ky from \"ky\";\n\nexport const loadNotes = (): Promise<unknown> => ky.get(\"/api/notes\").json();"),
  sample("A14", "язык браузера", "src/shared/a.ts", "export const localeOf = (): string => navigator.language;"),
  sample("A14", "метод объекта с fetch", "src/shared/a.ts", "export const notes = {\n  load: async (): Promise<unknown> => (await fetch(\"/api/notes\")).json(),\n};"),

  // A13: поиск во всём документе
  sample("A13", "getElementById", "src/shared/a.ts", "export const focusSearch = (): void => {\n  document.getElementById(\"search\")?.focus();\n};"),
  sample("A13", "querySelector в tsx-эффекте", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const Focus = () => {\n  useEffect(() => {\n    document.querySelector<HTMLInputElement>(\".search\")?.focus();\n  }, []);\n  return null;\n};"),
  sample("A13", "getElementsByClassName", "src/shared/a.ts", "export const rowCount = (): number => document.getElementsByClassName(\"row\").length;"),

  // A15: узел создаёт соисполнителя сам
  sample("A15", "new класса проекта", "src/shared/a.ts", "import { Store } from \"./store\";\n\nexport const saveNote = (text: string): void => {\n  const store = new Store();\n  store.put(text);\n};"),
  sample("A15", "единственный экземпляр класса проекта", "src/shared/a.ts", "import { Store } from \"./store\";\n\nexport function saveNote(text: string): void {\n  Store.getInstance().put(text);\n}"),
  sample("A15", "канал среды WebSocket", "src/shared/a.ts", "export const listen = (url: string, onText: (text: string) => void): void => {\n  const socket = new WebSocket(url);\n  socket.addEventListener(\"message\", (event) => onText(String(event.data)));\n};"),
  sample("A15", "new класса проекта в теле компонента", "src/app/a.tsx", "import { Store } from \"./store\";\n\nexport const Notes = () => {\n  const store = new Store();\n  return <p>{store.size}</p>;\n};"),

  // B3: вход целиком ради одного поля
  sample("B3", "вход объектом, берут одно поле", "src/shared/a.ts", "type Note = { readonly title: string; readonly body: string };\n\nexport const titleOfHere = (note: Note): string => note.title.trim();"),
  sample("B3", "function, вход объектом ради поля", "src/shared/a.ts", "type Note = { readonly title: string; readonly body: string };\n\nexport function titleOfHere(note: Note): string {\n  return note.title.trim();\n}"),
  sample("B3", "вход компонента объектом ради поля", "src/app/a.tsx", "type Note = { readonly title: string; readonly body: string };\n\nexport const Title = ({ note }: { note: Note }) => <h1>{note.title}</h1>;", "форма 1 BAR_FORMS у B3: деструктурированный вход компонента, из которого берут одно поле"),

  // B6-бис: утверждение «не пусто»
  sample("B6-бис", "поле через !", "src/shared/a.ts", "type User = { readonly name?: string };\n\nexport const nameOf = (user: User): string => user.name!.trim();"),
  sample("B6-бис", "get через !", "src/shared/a.ts", "export const priceOf = (prices: Map<string, number>, id: string): number => prices.get(id)!;"),
  sample("B6-бис", "ref.current через ! в tsx", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const Field = () => {\n  const ref = useRef<HTMLInputElement>(null);\n  return <input ref={ref} onFocus={() => ref.current!.select()} />;\n};"),

  // B10: параметр типа без ограничения
  sample("B10", "стрелка <T,>", "src/shared/a.ts", "export const firstOf = <T,>(items: readonly T[]): T | undefined => items[0];"),
  sample("B10", "function <T>", "src/shared/a.ts", "export function firstOf<T>(items: readonly T[]): T | undefined {\n  return items[0];\n}"),
  sample("B10", "тип с параметром", "src/shared/a.ts", "export type Box<T> = { readonly value: T };"),
  sample("B10", "интерфейс с параметром", "src/shared/a.ts", "export interface Box<T> {\n  readonly value: T;\n}"),
  sample("B10", "ограничение extends unknown", "src/shared/a.ts", "export const firstOf = <T extends unknown>(items: readonly T[]): T | undefined => items[0];", "ограничение `extends unknown` записано в BAR_FORMS: признак видит отсутствие `extends`"),

  // B12: команда
  sample("B12", "команда: правит модуль и отвечает", "src/shared/a.ts", "let total = 0;\n\nexport const addToTotal = (value: number): number => {\n  total += value;\n  return total;\n};"),
  sample("B12", "команда: dispatch и ответ", "src/shared/a.ts", "export const addNoteHere = (dispatch: (action: { type: string }) => void, text: string): boolean => {\n  dispatch({ type: \"add\" });\n  return text.length > 0;\n};"),
  sample("B12", "команда: хранилище и ответ", "src/shared/a.ts", "export function saveDraft(text: string): boolean {\n  localStorage.setItem(\"draft\", text);\n  return text.length > 0;\n}"),

  // B13: потребитель проверяет вид своей реализации
  sample("B13", "instanceof класса проекта", "src/shared/a.ts", "import { Circle, type Shape } from \"./shapes\";\n\nexport const areaOf = (shape: Shape): number =>\n  shape instanceof Circle ? Math.PI * shape.radius ** 2 : shape.area();"),
  sample("B13", "instanceof в function", "src/shared/a.ts", "import { Circle, type Shape } from \"./shapes\";\n\nexport function areaOf(shape: Shape): number {\n  if (shape instanceof Circle) return Math.PI * shape.radius ** 2;\n  return shape.area();\n}"),

  // B14: цепочка сквозь соседей
  sample("B14", "три звена", "src/shared/a.ts", "type Order = { readonly customer: { readonly address: { readonly city: string } } };\n\nexport const cityOf = (order: Order): string => order.customer.address.city;"),
  sample("B14", "три звена в tsx", "src/app/a.tsx", "type Order = { readonly customer: { readonly address: { readonly city: string } } };\n\nexport const City = ({ order }: { order: Order }) => <span>{order.customer.address.city}</span>;"),
  sample("B14", "три звена с ?.", "src/shared/a.ts", "type Order = { readonly customer?: { readonly address?: { readonly city: string } } };\n\nexport const cityOf = (order: Order): string => order.customer?.address?.city ?? \"\";"),

  // A9: размер (путь А); порознь — два потребителя, одним файлом не посадить
  sample("A9", "узел велик", "src/shared/a.ts", bigFile),

  // B2: комментарий ставит условие вызывающему
  sample("B2", "условие строкой //", "src/shared/a.ts", "// callers must pass a sorted list\nexport const lastOf = (items: readonly number[]): number | undefined => items.at(-1);"),
  sample("B2", "условие блоком", "src/shared/a.ts", "/** Call only after mount. */\nexport function measure(node: HTMLElement): number {\n  return node.offsetWidth;\n}"),
  sample("B2", "условие о стабильности", "src/app/a.tsx", "import { useEffect } from \"react\";\n\n// keep it stable: the effect re-runs on every new function\nexport const useTick = (onTick: () => void): void => {\n  useEffect(() => onTick(), [onTick]);\n};"),
  sample("B2", "условие, разорванное на две строки", "src/shared/a.ts", "// the list goes straight into the binary search, so callers\n// must pass it sorted\nexport const lastOf = (items: readonly number[]): number | undefined => items.at(-1);"),
  sample("B2", "условие в комментарии разметки", "src/app/a.tsx", "export const Panel = ({ title }: { title: string }) => (\n  <section>\n    {/* do not change the order: the stepper reads the first heading */}\n    <h2>{title}</h2>\n  </section>\n);"),

  // Путь Б — строки из графа, карты и базы
  sampleB("A3", "довод всегда один литерал, стрелка", "src/shared/a.ts", "export const labelOfHere = (name: string, size: number): string => name.slice(0, size);\n\nexport const shortOf = (name: string): string => labelOfHere(name, 3);\nexport const tagOf = (name: string): string => labelOfHere(name, 3);"),
  sampleB("A3", "довод всегда одна строка, function", "src/shared/a.ts", "export function joinOf(items: readonly string[], glue: string): string {\n  return items.join(glue);\n}\n\nexport const listOf = (items: readonly string[]): string => joinOf(items, \", \");\nexport const lineOf = (items: readonly string[]): string => joinOf(items, \", \");"),
  sampleB("A3", "довод всегда одна константа по имени", "src/shared/a.ts", "const SIZE = 3;\nexport const labelOfHere = (name: string, size: number): string => name.slice(0, size);\n\nexport const shortOf = (name: string): string => labelOfHere(name, SIZE);\nexport const tagOf = (name: string): string => labelOfHere(name, SIZE);", "форма 1 BAR_FORMS у A3: постоянство ищут у литералов"),
  sampleB("A4", "булев параметр делит тело", "src/shared/a.ts", "export const labelOfHere = (name: string, upper: boolean): string => (upper ? name.toUpperCase() : name);"),
  sampleB("A4", "function, булев с умолчанием", "src/shared/a.ts", "export function labelOfHere(name: string, upper = false): string {\n  if (upper) return name.toUpperCase();\n  return name;\n}"),
  sampleB("B1", "булев довод своей функции", "src/shared/a.ts", "const labelOfHere = (name: string, upper: boolean): string => (upper ? name.toUpperCase() : name);\n\nexport const shout = (name: string): string => labelOfHere(name, true);"),
  sampleB("B1", "булев параметр метода объекта", "src/shared/a.ts", "export const labels = {\n  of: (name: string, upper: boolean): string => (upper ? name.toUpperCase() : name),\n};"),
  sampleB("B1", "булев проп компонента", "src/app/a.tsx", "export const Title = ({ text, upper }: { text: string; upper: boolean }) => <h1>{upper ? text.toUpperCase() : text}</h1>;", "не нарушение B1: именованное поле входа — замена, которую советует критерий; россыпь таких полей спрашивает B8"),
  sampleB("A5", "внутренность компонента мимо входа", "src/app/zzSample.tsx", "import { usePulse } from \"../components/Pulse/usePulse\";\n\nexport const Beat = () => <p>{String(usePulse())}</p>;"),
  sampleB("A5", "тип из файла типов компонента", "src/app/zzSample.ts", "import type { SaveOutcome } from \"../components/NoteForm/types\";\n\nexport const isSaved = (outcome: SaveOutcome): boolean => outcome === \"saved\";", "не нарушение: types.ts в корне папки компонента — его публичный контракт (code.md, раздел «Внутри папки узла»)"),
  sampleB("A5", "переэкспорт внутренности", "src/app/zzSample.ts", "export { usePulse } from \"../components/Pulse/usePulse\";"),
  sampleB("A5", "import() внутренности строкой", "src/app/zzSample.ts", "export const loadPulse = (): Promise<unknown> => import(\"../components/Pulse/usePulse\");"),
  sampleB("B4", "кортеж после return", "src/shared/a.ts", "export function rangeOf(items: readonly number[]): [number, number] {\n  return [Math.min(...items), Math.max(...items)];\n}", "форма 3 BAR_FORMS у B4: пару признак пропускает как идиому «значение и способ изменить»"),
  sampleB("B4", "кортеж стрелки с return", "src/shared/a.ts", "export const rangeOf = (items: readonly number[]): [number, number] => {\n  return [Math.min(...items), Math.max(...items)];\n};", "форма 3 BAR_FORMS у B4: пара"),
  sampleB("B4", "тройка после return, function", "src/shared/a.ts", "export function statsOf(items: readonly number[]): [number, number, number] {\n  return [Math.min(...items), Math.max(...items), items.length];\n}"),
  sampleB("B4", "тройка стрелки с return", "src/shared/a.ts", "export const statsOf = (items: readonly number[]): [number, number, number] => {\n  return [Math.min(...items), Math.max(...items), items.length];\n};"),
  sampleB("B4", "тройка в хуке", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useRange = () => {\n  const [low, setLow] = useState(0);\n  const [high] = useState(10);\n  return [low, high, setLow] as const;\n};"),
  sampleB("B7", "экспорт, который не берёт никто", "src/shared/a.ts", "export const rangeOf = (items: readonly number[]): number => Math.max(...items) - Math.min(...items);\nexport const spareOf = (items: readonly number[]): number => items.length;"),
  sampleB("B8", "россыпь булевых входов компонента", "src/app/a.tsx", "type Props = { readonly isOpen: boolean; readonly isBusy: boolean; readonly isDone: boolean; readonly isLocked: boolean };\n\nexport const Step = ({ isOpen, isBusy, isDone, isLocked }: Props) => (\n  <p>{String(isOpen && !isBusy && !isDone && !isLocked)}</p>\n);"),
  sampleB("B8", "россыпь булевых в интерфейсе", "src/app/a.tsx", "interface Props {\n  isOpen: boolean;\n  isBusy: boolean;\n  isDone: boolean;\n  isLocked: boolean;\n}\n\nexport const Step = (props: Props) => <p>{String(props.isOpen)}</p>;"),
];
