// Samples of step перебор.2.2 - sections C and D. Path A by default; sampleB
// marks path B (pathb.mjs on a stand copy). A fifth argument is the reason a
// form stays outside its holder, as in BAR_FORMS, or why it is no violation.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
export const sampleB = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside, path: "Б" });

export const SAMPLES = [
  // C2: проверка перед записью на одном пути, запись без неё на другом
  sample("C2", "includes и push в двух стрелках", "src/shared/a.ts", "const tags: string[] = [];\n\nexport const addTagHere = (tag: string): void => {\n  if (!tags.includes(tag)) tags.push(tag);\n};\nexport const forceTag = (tag: string): void => {\n  tags.push(tag);\n};"),
  sample("C2", "some и unshift в function", "src/shared/a.ts", "const names: string[] = [];\n\nexport function addName(name: string): void {\n  if (names.some((one) => one === name)) return;\n  names.unshift(name);\n}\nexport function putName(name: string): void {\n  names.unshift(name);\n}"),
  sample("C2", "indexOf и распаковка в сеттере", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useTags = () => {\n  const [tags, setTags] = useState<string[]>([]);\n  const add = (tag: string) => setTags((all) => (all.indexOf(tag) < 0 ? [...all, tag] : all));\n  const force = (tag: string) => setTags((all) => [...all, tag]);\n  return { tags, add, force };\n};"),

  // C3: контейнер модуля растёт и не чистится
  sample("C3", "Map модуля без delete", "src/shared/a.ts", "const sizes = new Map<string, number>();\n\nexport const sizeOf = (key: string): number => {\n  const hit = sizes.get(key);\n  if (hit !== undefined) return hit;\n  sizes.set(key, key.length);\n  return key.length;\n};"),
  sample("C3", "объект модуля по ключу", "src/shared/a.ts", "const sizes: Record<string, number> = {};\n\nexport function sizeOf(key: string): number {\n  sizes[key] ??= key.length;\n  return sizes[key];\n}"),
  sample("C3", "Set модуля", "src/shared/a.ts", "const seen = new Set<string>();\n\nexport const remember = (id: string): void => {\n  seen.add(id);\n};"),
  sample("C3", "массив модуля", "src/shared/a.ts", "const log: string[] = [];\n\nexport const record = (line: string): void => {\n  log.push(line);\n};"),

  // C5: несколько эффектов одного узла; поиск во всём документе
  sample("C5", "два эффекта", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport const useTitle = (title: string): string => {\n  const [shown, setShown] = useState(title);\n  useEffect(() => setShown(title.trim()), [title]);\n  useEffect(() => {\n    document.title = shown;\n  }, [shown]);\n  return shown;\n};"),
  sample("C5", "querySelector в эффекте", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const AutoFocus = () => {\n  useEffect(() => {\n    document.querySelector<HTMLInputElement>(\"#title\")?.focus();\n  }, []);\n  return null;\n};"),
  sample("C5", "useLayoutEffect и useEffect", "src/app/a.tsx", "import { useEffect, useLayoutEffect, useRef } from \"react\";\n\nexport const useWidth = (): number => {\n  const width = useRef(0);\n  useLayoutEffect(() => {\n    width.current = window.innerWidth;\n  }, []);\n  useEffect(() => {\n    window.dispatchEvent(new Event(\"measured\"));\n  }, []);\n  return width.current;\n};"),

  // C6: поле класса (путь А); переменная модуля (путь Б)
  sample("C6", "метод копит в поле объекта", "src/shared/a.ts", "export class Counter {\n  private hits = 0;\n\n  count(): number {\n    this.hits += 1;\n    return this.hits;\n  }\n}"),
  sample("C6", "метод копит в поле массивом", "src/shared/a.ts", "export class History {\n  private readonly items: string[] = [];\n\n  add(item: string): number {\n    this.items.push(item);\n    return this.items.length;\n  }\n}"),
  sampleB("C6", "let модуля, который правят", "src/shared/a.ts", "let opened = 0;\n\nexport const open = (): void => {\n  opened += 1;\n};\nexport const openedCount = (): number => opened;"),

  // C8-бис, C8-тер: одно состояние меняют из многих мест
  sample("C8-тер", "сеттер в трёх обработчиках", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const Door = () => {\n  const [state, setState] = useState<\"open\" | \"closed\" | \"locked\">(\"closed\");\n  return (\n    <div data-state={state}>\n      <button type=\"button\" onClick={() => setState(\"open\")}>Open</button>\n      <button type=\"button\" onClick={() => setState(\"closed\")}>Close</button>\n      <button type=\"button\" onClick={() => setState(\"locked\")}>Lock</button>\n    </div>\n  );\n};"),
  sample("C8-бис", "сеттер в трёх функциях хука", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useDoor = () => {\n  const [state, setState] = useState(\"closed\");\n  const open = () => setState(\"open\");\n  const close = () => setState(\"closed\");\n  const lock = () => setState(\"locked\");\n  return { state, open, close, lock };\n};"),

  // C11: разметка обращается наружу либо ко времени
  sample("C11", "время в отрисовке", "src/app/a.tsx", "export const Stamp = () => <small>{new Date().toISOString()}</small>;"),
  sample("C11", "случай в отрисовке", "src/app/a.tsx", "export const Tip = ({ tips }: { tips: readonly string[] }) => <p>{tips[Math.floor(Math.random() * tips.length)]}</p>;"),
  sample("C11", "хранилище в отрисовке, function", "src/app/a.tsx", "export function Theme() {\n  return <div data-theme={localStorage.getItem(\"theme\") ?? \"light\"} />;\n}"),

  // C12: эффект только записывает выведенное
  sample("C12", "эффект пишет производное", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport const useFullName = (first: string, last: string): string => {\n  const [full, setFull] = useState(\"\");\n  useEffect(() => {\n    setFull(`${first} ${last}`);\n  }, [first, last]);\n  return full;\n};"),
  sample("C12", "эффект-выражение пишет производное", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport function useCount(items: readonly string[]): number {\n  const [count, setCount] = useState(0);\n  useEffect(() => setCount(items.length), [items]);\n  return count;\n}"),

  // C15: запомненное
  sample("C15", "useMemo", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useSorted = (items: readonly string[], locale: string): string[] =>\n  useMemo(() => [...items].sort((a, b) => a.localeCompare(b, locale)), [items]);"),
  sample("C15", "useCallback", "src/app/a.tsx", "import { useCallback } from \"react\";\n\nexport const useGreet = (name: string) => useCallback(() => `hi ${name}`, []);"),
  sample("C15", "memo компонента", "src/app/a.tsx", "import { memo } from \"react\";\n\nexport const Row = memo(({ text }: { text: string }) => <li>{text}</li>);"),

  // D2: обход компилятора
  sample("D2", "as имени типа", "src/shared/a.ts", "type Note = { readonly id: string };\n\nexport const noteOf = (raw: unknown): Note => raw as Note;"),
  sample("D2", "as unknown as", "src/shared/a.ts", "export const countOf = (raw: string): number => raw as unknown as number;"),
  sample("D2", "утверждение не пусто", "src/shared/a.ts", "export const firstOf = (items: readonly string[]): string => items[0]!;"),
  sample("D2", "подавление проверки", "src/shared/a.ts", "export const lengthOf = (value: string): number => {\n  // @ts-expect-error the value is checked by the caller\n  return value.size;\n};"),
  sample("D2", "as тип на месте", "src/shared/a.ts", "export const idOf = (raw: unknown): string => (raw as { id: string }).id;"),
  sample("D2", "угловые скобки", "src/shared/a.ts", "type Note = { readonly id: string };\n\nexport const noteOf = (raw: unknown): Note => <Note>raw;", "форма 1 BAR_FORMS у D2: приведение угловыми скобками"),

  // D3: тип «любое» и данные снаружи
  sample("D3", "параметр any", "src/shared/a.ts", "export const titleOfHere = (raw: any): string => String(raw.title);"),
  sample("D3", "as any", "src/shared/a.ts", "export const titleOfHere = (raw: unknown): string => String((raw as any).title);"),
  sample("D3", "ответ сети", "src/shared/a.ts", "export const loadTitleHere = async (url: string): Promise<string> => {\n  const reply = await fetch(url);\n  const data = await reply.json();\n  return String(data.title);\n};"),
  sample("D3", "разбор JSON", "src/shared/a.ts", "export const draftOf = (text: string): string => String(JSON.parse(text).body);"),
  sample("D3", "массив any", "src/shared/a.ts", "export const countOf = (rows: any[]): number => rows.length;"),

  // D4: однотипные идентификаторы разного смысла
  sample("D4", "два поля Id строкой", "src/shared/a.ts", "export type Share = {\n  readonly noteId: string;\n  readonly userId: string;\n};"),
  sample("D4", "два параметра Id", "src/shared/a.ts", "export const share = (noteId: string, userId: string): string => `${noteId}:${userId}`;"),
  sample("D4", "два поля Id числом в интерфейсе", "src/shared/a.ts", "export interface Share {\n  noteId: number;\n  userId: number;\n}"),

  // D5: россыпь необязательных полей
  sample("D5", "три необязательных поля состояния", "src/shared/a.ts", "export type Loaded = {\n  readonly data?: readonly string[];\n  readonly error?: string;\n  readonly loading?: boolean;\n};"),
  sample("D5", "необязательные в интерфейсе", "src/shared/a.ts", "export interface Loaded {\n  data?: string[];\n  error?: string;\n  loading?: boolean;\n}"),
  sample("D5", "необязательные одной строкой", "src/shared/a.ts", "export type Loaded = { data?: string[]; error?: string; loading?: boolean };"),

  // Путь Б: C1, C8 — россыпь булевых полей состояния; C6-бис — второй писатель
  sampleB("C1", "два булевых состояния", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useLoad = () => {\n  const [loading, setLoading] = useState(false);\n  const [failed, setFailed] = useState(false);\n  return { loading, failed, setLoading, setFailed };\n};"),
  sampleB("C1", "булевы поля типа состояния одной строкой", "src/app/a.tsx", "import { useState } from \"react\";\n\ntype Load = { loading: boolean; failed: boolean; done: boolean };\n\nexport const useLoad = () => useState<Load>({ loading: false, failed: false, done: false });"),
  sampleB("C8", "флаги жизненного цикла", "src/app/a.tsx", "import { useRef, useState } from \"react\";\n\nexport const useDrag = () => {\n  const [dragging, setDragging] = useState(false);\n  const [settling, setSettling] = useState(false);\n  const moved = useRef(false);\n  return { dragging, settling, moved, setDragging, setSettling };\n};"),
  sampleB("C8", "флаги состояния useState<boolean>()", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useDrag = () => {\n  const [dragging, setDragging] = useState<boolean>();\n  const [settling, setSettling] = useState<boolean>();\n  return { dragging, settling, setDragging, setSettling };\n};"),
  sampleB("C6-бис", "второй писатель ключа хранилища", "src/app/a.ts", "export const resetDraft = (): void => {\n  localStorage.setItem(\"notes-draft\", \"{}\");\n};"),
  sampleB("C6-бис", "второй писатель удалением", "src/app/a.ts", "export function dropDraft(): void {\n  localStorage.removeItem(\"notes-draft\");\n}"),
  sampleB("C6-бис", "второй писатель через константу", "src/app/a.ts", "const KEY = \"notes-draft\";\n\nexport const resetDraft = (): void => {\n  localStorage.setItem(KEY, \"{}\");\n};"),
];
