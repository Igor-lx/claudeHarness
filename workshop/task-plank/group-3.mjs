// Samples of step перебор.2.3 - sections E, F, G. Path A by default; sampleB
// marks path B (pathb.mjs on a stand copy). A fifth argument is the reason a
// form stays outside its holder, as in BAR_FORMS, or why it is no violation.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
export const sampleB = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside, path: "Б" });

export const SAMPLES = [
  // E3: внешнее; поле входа проверяют на месте
  sample("E3", "ответ сети", "src/shared/a.ts", "export const loadNote = async (id: string): Promise<unknown> => (await fetch(`/api/notes/${id}`)).json();"),
  sample("E3", "разбор хранилища", "src/shared/a.ts", "export const draftOf = (): unknown => JSON.parse(localStorage.getItem(\"draft\") ?? \"null\");"),
  sample("E3", "параметр адреса", "src/shared/a.ts", "export const pageOfHere = (): string | null => new URLSearchParams(location.search).get(\"page\");"),
  sample("E3", "поле входа проверено на месте", "src/shared/a.ts", "export const ownerOf = (share: Record<string, unknown>): string =>\n  typeof share.owner === \"string\" ? share.owner : \"\";"),
  sample("E3", "переменная окружения", "src/shared/a.ts", "export const apiBaseHere = (): string => import.meta.env.VITE_API_BASE;"),

  // E5: ранний выход по сравнению (на правке — fresh; в тексте строка страж)
  sample("E5", "ранний выход по сравнению", "src/shared/a.ts", "export const ratioOf = (part: number, whole: number): number => {\n  if (whole <= 0) return 0;\n  return part / whole;\n};", "строка «страж» спрашивает E5 только на правке (`scope: fresh`): образец пути А правки не несёт; E2 по той же строке держит тест держателей"),

  // E7: перехват; сеть
  sample("E7", "fetch без стратегии", "src/shared/a.ts", "export const save = async (text: string): Promise<void> => {\n  await fetch(\"/api/save\", { method: \"POST\", body: text });\n};"),
  sample("E7", "axios в function", "src/shared/a.ts", "import axios from \"axios\";\n\nexport async function save(text: string): Promise<void> {\n  await axios.post(\"/api/save\", { text });\n}"),
  sampleB("E7", "перехват с логом", "src/shared/a.ts", "export const save = async (send: () => Promise<void>): Promise<void> => {\n  try {\n    await send();\n  } catch (error) {\n    console.error(error);\n  }\n};"),
  sampleB("E7", ".catch с логом", "src/shared/a.ts", "export const save = (send: () => Promise<void>): Promise<void> =>\n  send().catch((error: unknown) => console.error(error));"),

  // E8: бросок
  sample("E8", "throw new Error", "src/shared/a.ts", "export const parsePort = (text: string): number => {\n  const port = Number(text);\n  if (!Number.isInteger(port)) throw new Error(\"bad port\");\n  return port;\n};"),
  sample("E8", "throw строки", "src/shared/a.ts", "export function parsePort(text: string): number {\n  if (text === \"\") throw \"empty\";\n  return Number(text);\n}", "держит правило линта о броске не-ошибки (форма 2 BAR_FORMS у E8); признак броска видит `throw new`"),
  sample("E8", "Promise.reject", "src/shared/a.ts", "export const parsePort = (text: string): Promise<number> =>\n  text === \"\" ? Promise.reject(new Error(\"empty\")) : Promise.resolve(Number(text));"),

  // E9: полёт; гонка; отмена
  sample("E9", "асинхронный результат в состояние", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport const useNote = (id: string) => {\n  const [note, setNote] = useState<unknown>(null);\n  useEffect(() => {\n    void fetch(`/api/notes/${id}`).then((reply) => reply.json()).then(setNote);\n  }, [id]);\n  return note;\n};"),
  sample("E9", "await и сеттер в обработчике", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useSearchHere = (find: (q: string) => Promise<string[]>) => {\n  const [hits, setHits] = useState<string[]>([]);\n  const search = async (q: string) => {\n    setHits(await find(q));\n  };\n  return { hits, search };\n};"),
  sample("E9", "команда ждёт работу входа", "src/app/a.tsx", "export const SaveButtonHere = ({ onSave }: { onSave: () => Promise<void> }) => (\n  <button type=\"button\" onClick={() => void onSave()}>Save</button>\n);"),
  sample("E9", "чтение сигнала отмены", "src/shared/a.ts", "export const loadAllHere = async (urls: readonly string[], signal: AbortSignal): Promise<unknown[]> => {\n  const out: unknown[] = [];\n  for (const url of urls) {\n    if (signal.aborted) break;\n    out.push(await (await fetch(url)).json());\n  }\n  return out;\n};"),

  // E10, E12: пакет операций
  sample("E10", "Promise.all", "src/shared/a.ts", "export const saveAllHere = (items: readonly string[], save: (item: string) => Promise<void>): Promise<void[]> =>\n  Promise.all(items.map(save));"),
  sample("E10", "await в цикле", "src/shared/a.ts", "export async function saveAllHere(items: readonly string[], save: (item: string) => Promise<void>): Promise<void> {\n  for (const item of items) await save(item);\n}"),
  sample("E10", "forEach(async", "src/shared/a.ts", "export const saveAllHere = (items: readonly string[], save: (item: string) => Promise<void>): void => {\n  items.forEach(async (item) => {\n    await save(item);\n  });\n};"),
  sample("E10", "Promise.allSettled", "src/shared/a.ts", "export const saveAllHere = (items: readonly string[], save: (item: string) => Promise<void>) =>\n  Promise.allSettled(items.map(save));"),
  sample("E12", "сеттер и запись в сеть", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useLike = () => {\n  const [liked, setLiked] = useState(false);\n  const like = async () => {\n    setLiked(true);\n    await fetch(\"/api/like\", { method: \"POST\" });\n  };\n  return { liked, like };\n};"),
  sample("E12", "dispatch и хранилище", "src/shared/a.ts", "export const addNoteHere = (dispatch: (action: { type: string; text: string }) => void, text: string): void => {\n  dispatch({ type: \"add\", text });\n  localStorage.setItem(\"last-note\", text);\n};"),
  sample("E12", "запись наружу", "src/shared/a.ts", "export const saveDraft = (text: string): void => {\n  localStorage.setItem(\"draft\", text);\n};"),

  // E14: поле очищено до ответа записи
  sample("E14", "сеттер пустой строкой перед save", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useComposer = (save: (text: string) => Promise<void>) => {\n  const [text, setText] = useState(\"\");\n  const send = async () => {\n    setText(\"\");\n    await save(text);\n  };\n  return { text, setText, send };\n};"),
  sample("E14", "value пустым перед submit", "src/shared/a.ts", "export const send = async (input: HTMLInputElement, submit: (text: string) => Promise<void>): Promise<void> => {\n  const text = input.value;\n  input.value = \"\";\n  await submit(text);\n};"),

  // F3: долгоживущий обработчик берёт поле захваченного объекта
  sample("F3", "слушатель читает поле объекта", "src/shared/a.ts", "export const watch = (session: { readonly user: { readonly id: string } }, log: (id: string) => void): void => {\n  const onScroll = () => log(session.user.id);\n  window.addEventListener(\"scroll\", onScroll);\n};"),
  sample("F3", "setInterval читает поле объекта", "src/shared/a.ts", "export const poll = (page: { readonly title: string }, log: (title: string) => void): number => {\n  const tick = () => log(page.title);\n  return window.setInterval(tick, POLL_MS);\n};\nconst POLL_MS = 1000;"),
  sample("F3", "subscribe читает поле", "src/shared/a.ts", "export const follow = (store: { subscribe: (fn: () => void) => void }, view: { readonly name: string }, log: (name: string) => void): void => {\n  const onChange = () => log(view.name);\n  store.subscribe(onChange);\n};"),

  // G2, G4, G6: обработчик частого события
  sample("G2", "scroll", "src/shared/a.ts", "export const track = (log: (y: number) => void): void => {\n  window.addEventListener(\"scroll\", () => log(window.scrollY));\n};"),
  sample("G2", "pointermove в разметке", "src/app/a.tsx", "export const Pad = ({ onMove }: { onMove: (x: number) => void }) => (\n  <div onPointerMove={(event) => onMove(event.clientX)} />\n);"),
  sample("G2", "кадровый цикл", "src/shared/a.ts", "export const spin = (draw: (t: number) => void): void => {\n  const frame = (t: number) => {\n    draw(t);\n    requestAnimationFrame(frame);\n  };\n  requestAnimationFrame(frame);\n};"),
  sample("G2", "resize", "src/shared/a.ts", "export const onResize = (fit: () => void): void => {\n  window.addEventListener(\"resize\", fit);\n};"),
  sample("G4", "сеттер в обработчике mousemove", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const Follow = () => {\n  const [x, setX] = useState(0);\n  return <div onMouseMove={(event) => setX(event.clientX)}>{x}</div>;\n};"),
  sample("G4", "сеттер в кадре", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport const useTime = (): number => {\n  const [t, setT] = useState(0);\n  useEffect(() => {\n    const frame = (now: number) => {\n      setT(now);\n      requestAnimationFrame(frame);\n    };\n    requestAnimationFrame(frame);\n  }, []);\n  return t;\n};"),
  sample("G6", "регулярное выражение в обходе", "src/shared/a.ts", "export const matches = (lines: readonly string[], word: string): number =>\n  lines.filter((line) => new RegExp(word).test(line)).length;"),
  sample("G6", "Intl в обходе", "src/shared/a.ts", "export const labels = (prices: readonly number[]): string[] =>\n  prices.map((price) => new Intl.NumberFormat(\"en\").format(price));"),
  sample("G6", "регулярное выражение в for", "src/shared/a.ts", "export function count(lines: readonly string[], word: string): number {\n  let hits = 0;\n  for (const line of lines) if (new RegExp(word).test(line)) hits += 1;\n  return hits;\n}"),

  // G4-бис: значение поставщика собирается на каждом проходе
  sample("G4-бис", "объект в value поставщика", "src/app/a.tsx", "import { createContext, useState, type ReactNodeHere } from \"react\";\n\nexport const Theme = createContext({ dark: false, toggle: () => {} });\n\nexport const ThemeProvider = ({ children }: { children: ReactNodeHere }) => {\n  const [dark, setDark] = useState(false);\n  return <Theme.Provider value={{ dark, toggle: () => setDark(!dark) }}>{children}</Theme.Provider>;\n};"),
  sample("G4-бис", "useMemo", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useTotals = (prices: readonly number[]) => useMemo(() => ({ sum: prices.length }), [prices]);"),

  // G5: чтение раскладки рядом с записью
  sample("G5", "getBoundingClientRect и style", "src/shared/a.ts", "export const fit = (rows: readonly HTMLElement[]): void => {\n  for (const row of rows) {\n    const height = row.getBoundingClientRect().height;\n    row.style.minHeight = `${height}px`;\n  }\n};"),
  sample("G5", "offsetWidth и classList", "src/shared/a.ts", "export function mark(rows: readonly HTMLElement[]): void {\n  for (const row of rows) {\n    if (row.offsetWidth > MIN_WIDTH) row.classList.add(\"wide\");\n  }\n}\nconst MIN_WIDTH = 100;"),

  // G5-бис, G6-тер: стиль
  sample("G5-бис", "переход по left в листе", "src/app/a.css", ".panel {\n  transition: left 200ms ease;\n}"),
  sample("G5-бис", "ключевые кадры", "src/app/a.css", "@keyframes slide {\n  from {\n    width: 0;\n  }\n  to {\n    width: 100%;\n  }\n}"),
  sample("G6-тер", "will-change в листе", "src/app/a.css", ".card {\n  will-change: transform;\n}"),
  sample("G6-тер", "translateZ в листе", "src/app/a.css", ".card {\n  transform: translateZ(0);\n}"),

  // G6-бис: список
  sample("G6-бис", ".map в разметке", "src/app/a.tsx", "export const List = ({ items }: { items: readonly string[] }) => <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;"),
  sample("G6-бис", "push элемента разметки", "src/app/a.tsx", "export function List({ items }: { items: readonly string[] }) {\n  const rows = [];\n  for (const item of items) rows.push(<li key={item}>{item}</li>);\n  return <ul>{rows}</ul>;\n}"),
  sample("G6-бис", ".map стрелкой в переменной", "src/app/a.tsx", "export const List = ({ items }: { items: readonly string[] }) => {\n  const rows = items.map((item) => <li key={item}>{item}</li>);\n  return <ul>{rows}</ul>;\n};"),

  // G6-кватер: крайнее; поиск
  sample("G6-кватер", "сортировка ради первого", "src/shared/a.ts", "export const newest = (stamps: readonly number[]): number | undefined => [...stamps].sort((a, b) => b - a)[0];"),
  sample("G6-кватер", "toSorted ради at(-1)", "src/shared/a.ts", "export const oldest = (stamps: readonly number[]): number | undefined => stamps.toSorted((a, b) => b - a).at(-1);"),
  sample("G6-кватер", "find в map", "src/shared/a.ts", "type User = { readonly id: string; readonly name: string };\n\nexport const namesOf = (ids: readonly string[], users: readonly User[]): string[] =>\n  ids.map((id) => users.find((user) => user.id === id)?.name ?? \"\");"),
  sample("G6-кватер", "includes в filter", "src/shared/a.ts", "export const common = (left: readonly string[], right: readonly string[]): string[] =>\n  left.filter((one) => right.includes(one));"),
  sample("G6-кватер", "indexOf в for", "src/shared/a.ts", "export function common(left: readonly string[], right: readonly string[]): string[] {\n  const out: string[] = [];\n  for (const one of left) if (right.indexOf(one) >= 0) out.push(one);\n  return out;\n}"),

  // G8: запомненное
  sample("G8", "useMemo", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useCount = (items: readonly string[]): number => useMemo(() => items.length, [items]);"),
  sample("G8", "memo", "src/app/a.tsx", "import { memo } from \"react\";\n\nexport const Cell = memo(function Cell({ text }: { text: string }) {\n  return <td>{text}</td>;\n});"),

  // G9: рост
  sample("G9", "обход той же коллекции в обходе", "src/shared/a.ts", "export const pairs = (items: readonly number[]): number =>\n  items.reduce((sum, a) => sum + items.filter((b) => b > a).length, 0);"),
  sample("G9", "поиск в обходе", "src/shared/a.ts", "export const known = (ids: readonly string[], all: readonly string[]): string[] => ids.filter((id) => all.includes(id));"),
  sample("G9", "контейнер модуля растёт", "src/shared/a.ts", "const visits = new Map<string, number>();\n\nexport const visit = (page: string): void => {\n  visits.set(page, (visits.get(page) ?? 0) + 1);\n};"),
  sample("G9", "состояние только дописывают", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useLog = () => {\n  const [lines, setLines] = useState<string[]>([]);\n  const add = (line: string) => setLines((all) => [...all, line]);\n  return { lines, add };\n};"),

  // Путь Б: E1 — перехват; F1 — ресурс без снятия
  sampleB("E1", "пустой перехват", "src/shared/a.ts", "export const read = (load: () => string): string => {\n  try {\n    return load();\n  } catch {\n    return \"\";\n  }\n};"),
  sampleB("E1", "пустой .catch", "src/shared/a.ts", "export const save = (send: () => Promise<void>): Promise<void> => send().catch(() => {});"),
  sampleB("E1", "перехват с логом, function", "src/shared/a.ts", "export function read(load: () => string): string | undefined {\n  try {\n    return load();\n  } catch (error) {\n    console.warn(error);\n    return undefined;\n  }\n}"),
  sampleB("F1", "слушатель без снятия в эффекте", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const useEscape = (close: () => void): void => {\n  useEffect(() => {\n    const onKey = (event: KeyboardEvent) => {\n      if (event.key === \"Escape\") close();\n    };\n    window.addEventListener(\"keydown\", onKey);\n  }, [close]);\n};"),
  sampleB("F1", "таймер без снятия", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const useTick = (tick: () => void): void => {\n  useEffect(() => {\n    const timer = window.setInterval(tick, TICK_MS);\n  }, [tick]);\n};\nconst TICK_MS = 1000;"),
  sampleB("F1", "наблюдатель без снятия", "src/app/a.tsx", "import { useEffect, useRef } from \"react\";\n\nexport const useSize = (onSize: (width: number) => void) => {\n  const ref = useRef<HTMLDivElement>(null);\n  useEffect(() => {\n    const observer = new ResizeObserver(([entry]) => onSize(entry.contentRect.width));\n    if (ref.current) observer.observe(ref.current);\n  }, [onSize]);\n  return ref;\n};"),
];
