import { describe, expect, it } from "vitest";
import { BAR_SIGNALS, signalsSummary } from "./graph.predicates.mjs";

/**
 * Тест держателей: на каждой форме нарушения критерия встаёт строка модели,
 * которая этот критерий спрашивает. Образец — короткий код с одной формой;
 * спрошенные критерии считаются по `BAR_SIGNALS` тем же правилом, что у
 * `crossCandidatesOf`: запись с тем же видом строки и пометкой, совпавшей
 * либо пустой. Утверждение — о множестве спрошенных, а не о точном выводе
 * признаков: новый признак не ломает строку чужого критерия. Образцы со
 * строками, которые ставит разбор модуля в `graph.mjs`, и формы вне
 * держателя лежат в мастерской: задача 1-тер, `workshop/task-1ter/`.
 * Выведено: перебор форм задачи 1-тер `2026-11-29` — три захода свода проб
 * подряд нашли семь дыр держателей, и каждую машина видела бы без сессии.
 */
const askedBy = (summary) => {
  const asked = new Set();
  for (const hit of summary.split(";").filter(Boolean)) {
    const body = hit.slice(hit.indexOf(":") + 1);
    const cut = body.indexOf("/");
    const sort = cut < 0 ? body : body.slice(0, cut);
    const mark = cut < 0 ? "" : body.slice(cut + 1);
    for (const one of BAR_SIGNALS)
      if (one.sort === sort && (one.mark === undefined || [one.mark].flat().includes(mark)))
        for (const id of one.ids) asked.add(id);
  }
  return asked;
};

const sample = (criterion, form, file, code) => ({ criterion, form, file, code });

const SAMPLES = [
  sample("K4", "пустое умолчание после get", "src/shared/a.ts", "export const sampleTagsOf = (cache: Map<string, string[]>, id: string): string[] =>\n  cache.get(id) ?? [];"),
  sample("K4", "пустое умолчание поля", "src/shared/a.ts", "export const sampleTagsOf = (data: { readonly tags?: string[] } | undefined): string[] =>\n  data?.tags ?? [];"),
  sample("K4", "пустое умолчание при разборе", "src/shared/a.ts", "export const sampleTagsOf = ({ tags = [] }: { readonly tags?: string[] }): string[] => tags;"),
  sample("K4", "пустое умолчание через ||", "src/shared/a.ts", "export const sampleTagsOf = (cache: Map<string, string[]>, id: string): string[] =>\n  cache.get(id) || [];"),
  sample("K4", "пустое начало загружаемого состояния", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport const useNotes = (load: () => Promise<string[]>): string[] => {\n  const [notes, setNotes] = useState<string[]>([]);\n  useEffect(() => {\n    void load().then(setNotes);\n  }, [load]);\n  return notes;\n};"),
  sample("K4", "пустота из перехвата", "src/shared/a.ts", "export const listOf = async (load: () => Promise<string[]>): Promise<string[]> => {\n  try {\n    return await load();\n  } catch {\n    return [];\n  }\n};"),
  sample("K4", "пустота из .catch", "src/shared/a.ts", "export const listOf = (load: () => Promise<string[]>): Promise<string[]> =>\n  load().catch(() => []);"),
  sample("K4", "пустой ответ по проверке ok", "src/shared/a.ts", "export const listOf = async (url: string): Promise<unknown> => {\n  const reply = await fetch(url);\n  return reply.ok ? reply.json() : [];\n};"),
  sample("K4", "пустота у поиска find", "src/shared/a.ts", "export const noteOf = (notes: readonly { id: string }[], id: string) =>\n  notes.find((note) => note.id === id) ?? null;"),
  sample("K4", "пустое умолчание ответа клиента входом", "src/shared/a.ts", "export const listOf = async (client: { list: () => Promise<string[] | undefined> }): Promise<string[]> =>\n  (await client.list()) ?? [];"),
  sample("E6", "ok, отданный булевым", "src/shared/a.ts", "export const isFree = async (url: string): Promise<boolean> => {\n  const reply = await fetch(url);\n  return reply.ok;\n};"),
  sample("E6", "ok, сведённый к пустому тексту", "src/shared/a.ts", "export const textOf = async (url: string): Promise<string> => {\n  const reply = await fetch(url);\n  return reply.ok ? reply.text() : \"\";\n};"),
  sample("E6", "ok в цепочке then", "src/shared/a.ts", "export const isFree = (url: string): Promise<boolean> =>\n  fetch(url).then((reply) => reply.ok);"),
  sample("E6", "статус клиента входом, сведённый к пустоте", "src/shared/a.ts", "export const noteOf = async (api: { get: (url: string) => Promise<{ status: number; data: string }> }, url: string) => {\n  const reply = await api.get(url);\n  return reply.status === OK_STATUS ? reply.data : null;\n};\nconst OK_STATUS = 200;"),
  sample("E6", "отказ по тексту без message", "src/shared/a.ts", "export const isTimeout = (error: unknown): boolean => String(error).includes(\"timeout\");"),
  sample("K2", "вход unknown", "src/shared/a.ts", "export const rawTitleOf = (raw: unknown): string =>\n  typeof raw === \"string\" ? raw : \"\";"),
  sample("K2", "вход подписью индекса неизвестного", "src/shared/a.ts", "export const ownerOf = (share: { readonly [key: string]: unknown }): string =>\n  typeof share.owner === \"string\" ? share.owner : \"\";"),
  sample("K2", "вход Record неизвестного", "src/shared/a.ts", "export const ownerOf = (share: Record<string, unknown>): string =>\n  typeof share.owner === \"string\" ? share.owner : \"\";"),
  sample("K2", "вход своего типа, проверяемый по полю", "src/shared/a.ts", "type Share = { readonly owner: string; readonly days: number };\n\nexport const ownerOf = (share: Share): string =>\n  typeof share.owner === \"string\" ? share.owner : \"\";"),
  sample("K1", "ответ fetch", "src/shared/a.ts", "export const load = async (url: string): Promise<unknown> => (await fetch(url)).json();"),
  sample("K1", "ответ axios", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const load = async (url: string): Promise<unknown> => (await axios.get(url)).data;"),
  sample("K1", "ответ ky", "src/shared/a.ts", "import ky from \"ky\";\n\nexport const load = (url: string): Promise<unknown> => ky.get(url).json();"),
  sample("K1", "matchMedia", "src/shared/a.ts", "export const prefersDark = (): boolean =>\n  window.matchMedia(\"(prefers-color-scheme: dark)\").matches;"),
  sample("K1", "язык браузера", "src/shared/a.ts", "export const language = (): string => navigator.language;"),
  sample("K1", "адрес страницы через location.href", "src/shared/a.ts", "export const noteIdOf = (): string | null =>\n  new URL(window.location.href).searchParams.get(\"note\");"),
  sample("K1", "разбор JSON", "src/shared/a.ts", "export const parse = (text: string): unknown => JSON.parse(text);"),
  sample("K1", "сообщение окна", "src/shared/a.ts", "export const listen = (apply: (data: unknown) => void): void => {\n  window.addEventListener(\"message\", (event) => apply(event.data));\n};"),
  sample("C13", "дописывание распаковкой", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useIds = () => {\n  const [ids, setIds] = useState<string[]>([]);\n  const add = (id: string): void => setIds((all) => [...all, id]);\n  return { ids, add };\n};"),
  sample("C13", "дописывание concat", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useIds = () => {\n  const [ids, setIds] = useState<string[]>([]);\n  const add = (id: string): void => setIds((all) => all.concat(id));\n  return { ids, add };\n};"),
  sample("C13", "дописывание push в коллекцию модуля", "src/shared/a.ts", "const seen: string[] = [];\n\nexport const remember = (id: string): void => {\n  seen.push(id);\n};"),
  sample("C13", "переключение на доставленное событие", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useStar = () => {\n  const [starred, setStarred] = useState(false);\n  const onStarEvent = (): void => setStarred((now) => !now);\n  return { starred, onStarEvent };\n};"),
  sample("C13", "счётчик на доставленное событие", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useUnread = () => {\n  const [unread, setUnread] = useState(0);\n  const onMessage = (): void => setUnread((count) => count + 1);\n  return { unread, onMessage };\n};"),
  sample("C13", "запись в сеть методом POST", "src/shared/a.ts", "export const postNoteBody = (url: string, body: string): Promise<Response> =>\n  fetch(url, { method: \"POST\", body });"),
  sample("L3", "ожидание функции, пришедшей входом", "src/app/a.tsx", "export const useSave = (onSave: (text: string) => Promise<void>) => {\n  const save = async (text: string): Promise<void> => {\n    await onSave(text);\n  };\n  return save;\n};"),
  sample("L3", "ожидание обёртки, взятой импортом", "src/app/zzSample.ts", "import { saveDraft } from \"./saveDraft\";\nimport type { Draft } from \"../shared/storage/draftStorage\";\n\nexport const useSave = () => {\n  const save = async (draft: Draft): Promise<void> => {\n    await saveDraft(draft);\n  };\n  return save;\n};"),
  sample("L3", "ожидание метода входа", "src/app/a.tsx", "export const useSave = (api: { put: (text: string) => Promise<void> }) => {\n  const save = async (text: string): Promise<void> => {\n    await api.put(text);\n  };\n  return save;\n};"),
  sample("L5", "ответ поиска в сеттер", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useHitsSearch = (search: (q: string) => Promise<string[]>) => {\n  const [hits, setHits] = useState<string[]>([]);\n  const onInput = async (q: string): Promise<void> => {\n    setHits(await search(q));\n  };\n  return { hits, onInput };\n};"),
  sample("L5", "ответ поиска в сеттер через then", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useHitsSearch = (search: (q: string) => Promise<string[]>) => {\n  const [hits, setHits] = useState<string[]>([]);\n  const onInput = (q: string): void => {\n    void search(q).then(setHits);\n  };\n  return { hits, onInput };\n};"),
  sample("C9", "ответ в обёртку хранилища, взятую импортом", "src/app/zzSample.ts", "import { type Draft, writeDraft } from \"../shared/storage/draftStorage\";\n\nexport const syncDraft = async (load: () => Promise<Draft>): Promise<void> => {\n  writeDraft(await load());\n};"),
  sample("C9", "ответ в ссылку", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const useLatest = (load: () => Promise<string>) => {\n  const latest = useRef(\"\");\n  const refresh = async (): Promise<void> => {\n    latest.current = await load();\n  };\n  return { latest, refresh };\n};"),
  sample("M1", "эффект монтажа с отправкой", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const useOpened = (track: (name: string) => void): void => {\n  useEffect(() => {\n    track(\"opened\");\n  }, []);\n};"),
  sample("M1", "относительный сдвиг окна в эффекте", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nconst HEADER_PX = 64;\n\nexport const useHeaderSkip = (): void => {\n  useEffect(() => {\n    window.scrollBy(0, HEADER_PX);\n  }, []);\n};"),
  sample("M1", "ссылка не булевой как флаг прохода", "src/app/a.tsx", "import { useEffect, useRef } from \"react\";\n\nexport const useOpened = (id: string, track: (id: string) => void): void => {\n  const sent = useRef<string | null>(null);\n  useEffect(() => {\n    if (sent.current === id) return;\n    sent.current = id;\n    track(id);\n  }, [id, track]);\n};"),
  sample("M5", "эффект монтажа читает состояние в таймере", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nconst TICK_MS = 1000;\n\nexport const useCountTicker = (report: (n: number) => void) => {\n  const [count, setCount] = useState(0);\n  useEffect(() => {\n    const timer = setInterval(() => report(count), TICK_MS);\n    return () => clearInterval(timer);\n  }, []);\n  return setCount;\n};"),
  sample("M5", "проверка, замкнутая в ссылку при монтаже", "src/app/a.ts", "import { useRef } from \"react\";\n\nexport const useExitGuard = (dirty: boolean, ask: () => boolean): (() => boolean) => {\n  const mayExitRef = useRef(() => !dirty || ask());\n  return () => mayExitRef.current();\n};"),
  sample("M5", "колбэк, сохранённый в ссылку при монтаже", "src/app/a.ts", "import { useRef } from \"react\";\n\nexport const useChange = (onChange: (text: string) => void): ((text: string) => void) => {\n  const handlerRef = useRef(onChange);\n  return (text) => handlerRef.current(text);\n};"),
  sample("E2", "страж сравнением с нулём", "src/shared/a.ts", "export const share = (part: number, total: number): number => {\n  if (total <= 0) return 0;\n  return part / total;\n};"),
  sample("E2", "страж через ===", "src/shared/a.ts", "export const share = (part: number, total: number): number => {\n  if (total === 0) return 0;\n  return part / total;\n};"),
  sample("E2", "деление без стража", "src/shared/a.ts", "export const share = (part: number, total: number): number => part / total;"),
  sample("E11", "map в разметке без ветки на пустое", "src/app/a.tsx", "export const Notes = ({ notes }: { readonly notes: readonly string[] }) => (\n  <ul>\n    {notes.map((note) => (\n      <li key={note}>{note}</li>\n    ))}\n  </ul>\n);"),
  sample("E11", "map обработчиком по имени", "src/app/a.tsx", "const renderNote = (note: string) => <li key={note}>{note}</li>;\n\nexport const Notes = ({ notes }: { readonly notes: readonly string[] }) => <ul>{notes.map(renderNote)}</ul>;"),
  sample("E11", "ветка на пустое рисует пустоту", "src/app/a.tsx", "export const Notes = ({ notes }: { readonly notes: readonly string[] }) => {\n  if (notes.length === 0) return null;\n  return (\n    <ul>\n      {notes.map((note) => (\n        <li key={note}>{note}</li>\n      ))}\n    </ul>\n  );\n};"),
  sample("G1", "новая стрелка в пропс компонента под memo", "src/app/a.tsx", "import { memo } from \"react\";\n\nconst Row = memo(({ onOpen }: { readonly onOpen: () => void }) => (\n  <button type=\"button\" onClick={onOpen}>open</button>\n));\n\nexport const Rows = ({ ids, open }: { readonly ids: readonly string[]; readonly open: (id: string) => void }) => (\n  <>{ids.map((id) => <Row key={id} onOpen={() => open(id)} />)}</>\n);"),
  sample("G1", "новый объект в пропс компонента под memo", "src/app/a.tsx", "import { memo } from \"react\";\n\nconst Badge = memo(({ style }: { readonly style: { readonly color: string } }) => <span style={style}>x</span>);\n\nexport const Header = ({ color }: { readonly color: string }) => <Badge style={{ color }} />;"),
  sample("G1", "крайний элемент сортировки", "src/shared/a.ts", "export const newest = (days: readonly number[]): number | undefined =>\n  [...days].sort((a, b) => b - a)[0];"),
  sample("C4", "правка полей входа функции", "src/shared/a.ts", "export const stripNoteTitles = (notes: { title: string }[]): { title: string }[] => {\n  for (const note of notes) note.title = note.title.trim();\n  return notes;\n};"),
  sample("C4", "Object.assign по входу", "src/shared/a.ts", "export const patch = (note: { title: string }, change: { title: string }): void => {\n  Object.assign(note, change);\n};"),
  sample("C10", "время на месте", "src/shared/a.ts", "export const isOld = (editedAt: number): boolean => Date.now() - editedAt > DAY_MS;\nconst DAY_MS = 86_400_000;"),
  sample("C10", "поле класса как скрытое изменяемое", "src/shared/a.ts", "export class Namer {\n  private created = 0;\n\n  next(): string {\n    this.created += 1;\n    return `draft-${String(this.created)}`;\n  }\n}"),
  sample("J6", "сверка вызова подмены", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, vi } from \"vitest\";\nimport * as notes from \"../notes\";\n\nit(\"sorts newest first\", () => {\n  const spy = vi.spyOn(notes, \"newestFirst\");\n  notes.newestFirst([]);\n  expect(spy).toHaveBeenCalledWith([]);\n});"),
  sample("J13", "ожидание из константы модуля", "src/app/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { API_BASE_URL } from \"../config\";\n\nit(\"builds the notes url\", () => {\n  expect(`${API_BASE_URL}/notes`).toBe(API_BASE_URL + \"/notes\");\n});"),
  sample("J13", "ожидание шаблоном из имён кода", "src/app/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { API_BASE_URL } from \"../config\";\n\nconst notesUrl = (id: string): string => `${API_BASE_URL}/notes/${id}`;\n\nit(\"builds the note url\", () => {\n  expect(notesUrl(\"a b\")).toBe(`${API_BASE_URL}/notes/${encodeURIComponent(\"a b\")}`);\n});"),
  sample("J13", "ожидание, посчитанное заранее функцией кода", "src/shared/i18n/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { formatDay } from \"../formatDay\";\n\nit(\"formats a day\", () => {\n  const expected = formatDay(0, \"en\");\n  expect(formatDay(0, \"en\")).toBe(expected);\n});"),
  sample("P4", "кнопка с одной иконкой", "src/app/a.tsx", "import { TrashIcon } from \"./icons\";\n\nexport const Remove = ({ onRemove }: { readonly onRemove: () => void }) => (\n  <button type=\"button\" onClick={onRemove}>\n    <TrashIcon />\n  </button>\n);"),
  sample("P4", "ссылка с одной иконкой", "src/app/a.tsx", "import { ShareIcon } from \"./icons\";\n\nexport const Share = ({ url }: { readonly url: string }) => (\n  <a href={url}>\n    <ShareIcon />\n  </a>\n);"),
  sample("P4", "поле без подписи", "src/app/a.tsx", "export const Search = () => <input type=\"search\" />;"),
  sample("A14", "создание элемента документа в общем слое", "src/shared/a.ts", "export const download = (name: string, href: string): void => {\n  const link = document.createElement(\"a\");\n  link.download = name;\n  link.href = href;\n  link.click();\n};"),
  sample("A14", "адрес объекта в общем слое", "src/shared/a.ts", "export const fileUrlOf = (text: string): string => URL.createObjectURL(new Blob([text]));"),
  sample("A14", "открытие окна в общем слое", "src/shared/a.ts", "export const openNote = (url: string): void => {\n  window.open(url, \"_blank\");\n};"),
  sample("A14", "поиск в документе в общем слое", "src/shared/a.ts", "export const headingOf = (): string => document.querySelector(\"h1\")?.textContent ?? \"\";"),
  sample("A14", "корень документа в общем слое", "src/shared/a.ts", "export const lockScroll = (): void => {\n  document.body.style.overflow = \"hidden\";\n};"),
  sample("A10", "контекст ради одного прямого потомка", "src/app/a.tsx", "import { createContext, use } from \"react\";\n\nconst Locked = createContext(false);\n\nconst Actions = () => (use(Locked) ? null : <button type=\"button\">save</button>);\n\nexport const Footer = ({ locked }: { readonly locked: boolean }) => (\n  <Locked value={locked}>\n    <Actions />\n  </Locked>\n);"),
  sample("K1", "создание элемента документа в логике", "src/shared/a.ts", "export const linkTo = (href: string): HTMLAnchorElement => {\n  const link = document.createElement(\"a\");\n  link.href = href;\n  return link;\n};"),
  sample("K1", "поиск в документе по селектору в логике", "src/shared/a.ts", "export const firstField = (): Element | null => document.querySelector(\"form input\");"),
  sample("K1", "поиск всех элементов документа в логике", "src/shared/a.ts", "export const countRows = (): number => document.querySelectorAll(\"tr\").length;"),
  sample("K1", "поиск элемента документа по id в логике", "src/shared/a.ts", "export const editor = (): HTMLElement | null => document.getElementById(\"editor\");"),
  sample("K1", "поиск элементов документа по классу в логике", "src/shared/a.ts", "export const cards = (): number => document.getElementsByClassName(\"card\").length;"),
  sample("K1", "тело документа в логике", "src/shared/a.ts", "export const freeze = (): void => {\n  document.body.classList.add(\"frozen\");\n};"),
  sample("K1", "голова документа в логике", "src/shared/a.ts", "export const addMeta = (meta: HTMLMetaElement): void => {\n  document.head.append(meta);\n};"),
  sample("K1", "корневой элемент документа в логике", "src/shared/a.ts", "export const setTheme = (theme: string): void => {\n  document.documentElement.dataset.theme = theme;\n};"),
  sample("K1", "заголовок документа в логике", "src/shared/a.ts", "export const nameTab = (title: string): void => {\n  document.title = title;\n};"),
  sample("K1", "элемент в фокусе в логике", "src/shared/a.ts", "export const isTyping = (): boolean => document.activeElement?.tagName === \"INPUT\";"),
  sample("K1", "видимость документа в логике", "src/shared/a.ts", "export const isHidden = (): boolean => document.visibilityState === \"hidden\";"),
  sample("K1", "команда документа в логике", "src/shared/a.ts", "export const copySelection = (): boolean => document.execCommand(\"copy\");"),
  sample("K1", "открытие окна в логике", "src/shared/a.ts", "export const openHelp = (href: string): void => {\n  window.open(href, \"_blank\", \"noopener\");\n};"),
  sample("K1", "печать окна в логике", "src/shared/a.ts", "export const printPage = (): void => {\n  window.print();\n};"),
  sample("K1", "диалог окна alert в логике", "src/shared/a.ts", "export const warn = (text: string): void => {\n  window.alert(text);\n};"),
  sample("K1", "диалог окна confirm в логике", "src/shared/a.ts", "export const sure = (text: string): boolean => window.confirm(text);"),
  sample("K1", "диалог окна prompt в логике", "src/shared/a.ts", "export const askName = (): string => window.prompt(\"name\") ?? \"\";"),
  sample("K1", "выделение окна в логике", "src/shared/a.ts", "export const selected = (): string => window.getSelection()?.toString() ?? \"\";"),
  sample("K1", "адрес объекта в логике", "src/shared/a.ts", "export const urlOf = (blob: Blob): string => URL.createObjectURL(blob);"),
  sample("K1", "снятие адреса объекта в логике", "src/shared/a.ts", "export const drop = (url: string): void => {\n  URL.revokeObjectURL(url);\n};"),
  sample("K1", "заголовок документа в объявлении function", "src/shared/a.ts", "export function nameTab(title: string): void {\n  document.title = title;\n}"),
  sample("K1", "заголовок документа в методе объекта", "src/shared/a.ts", "export const tab = {\n  name(title: string): void {\n    document.title = title;\n  },\n};"),
  sample("K1", "заголовок документа в теле хука", "src/shared/hooks/a.ts", "import { useEffect } from \"react\";\n\nexport const useTitle = (title: string): void => {\n  useEffect(() => {\n    document.title = title;\n  }, [title]);\n};"),
  sample("K1", "заголовок документа в методе класса", "src/shared/a.ts", "export class Tab {\n  name(title: string): void {\n    document.title = title;\n  }\n}"),
  sample("K2", "ввод из диалога окна", "src/shared/a.ts", "export const askAge = (): number => Number(window.prompt(\"age\"));"),
  sample("K2", "текст выделения окна", "src/shared/a.ts", "export const quote = (): string => window.getSelection()?.toString() ?? \"\";"),
  sample("K2", "данные элемента документа", "src/shared/a.ts", "export const savedId = (): string => document.querySelector<HTMLElement>(\"#app\")?.dataset.id ?? \"\";"),
  sample("K2", "заголовок документа как вход", "src/shared/a.ts", "export const tabName = (): string => document.title.trim();"),
  sample("K2", "значение поля документа по id", "src/shared/a.ts", "export const typed = (): string => (document.getElementById(\"q\") as HTMLInputElement).value;"),
  sample("K1", "диалог окна голым именем", "src/shared/a.ts", "export const warn = (text: string): void => {\n  alert(text);\n};"),
  sample("K1", "подтверждение окна голым именем", "src/shared/a.ts", "export const sure = (text: string): boolean => confirm(text);"),
  sample("K1", "открытие окна голым именем", "src/shared/a.ts", "export const openHelp = (href: string): void => {\n  open(href, \"_blank\");\n};"),
  sample("K1", "печать окна голым именем", "src/shared/a.ts", "export const printPage = (): void => {\n  print();\n};"),
  sample("K1", "диалог окна через globalThis", "src/shared/a.ts", "export const warn = (text: string): void => {\n  globalThis.alert(text);\n};"),
  sample("K1", "печать окна через self", "src/shared/a.ts", "export const printPage = (): void => {\n  self.print();\n};"),
  sample("K1", "корень документа деструктуризацией", "src/shared/a.ts", "export const freeze = (): void => {\n  const { body } = document;\n  body.classList.add(\"frozen\");\n};"),
  sample("K1", "открытие окна деструктуризацией", "src/shared/a.ts", "export const openHelp = (href: string): void => {\n  const { open } = window;\n  open(href);\n};"),
  sample("K2", "ввод из диалога окна голым именем", "src/shared/a.ts", "export const askAge = (): number => Number(prompt(\"age\"));"),
  sample("K2", "текст выделения голым именем", "src/shared/a.ts", "export const quote = (): string => getSelection()?.toString() ?? \"\";"),
  // Перебор форм по всей планке `2026-11-30`, разделы A и B.
  sample("A1-тер", "команда: стрелка правит модуль и отвечает", "src/shared/a.ts", "let issued = 0;\n\nexport const issueTicket = (): number => {\n  issued += 1;\n  return issued;\n};"),
  sample("A1-тер", "команда: function правит модуль и отвечает", "src/shared/a.ts", "let issued = 0;\n\nexport function issueTicket(): number {\n  issued += 1;\n  return issued;\n}"),
  sample("A1-тер", "команда: хук ставит состояние и отвечает", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useCounter = () => {\n  const [count, setCount] = useState(0);\n  const bump = (): number => {\n    setCount(count + 1);\n    return count + 1;\n  };\n  return bump;\n};"),
  sample("A1-тер", "команда: контейнер модуля дописан и ответ", "src/shared/a.ts", "const seen = new Set<string>();\n\nexport const markSeen = (id: string): boolean => {\n  seen.add(id);\n  return seen.size > 1;\n};"),
  sample("A1-тер", "оформление: шаблон с текстом от reduce", "src/shared/a.ts", "export const totalLabel = (prices: readonly number[]): string =>\n  `Total: ${prices.reduce((sum, price) => sum + price, 0)}`;"),
  sample("A1-тер", "оформление: function, toFixed от умножения", "src/shared/a.ts", "export function taxLabelHere(price: number, rate: number): string {\n  return (price * rate).toFixed(2);\n}"),
  sample("A1-тер", "оформление: Intl от Math", "src/shared/a.ts", "export const roundedLabel = (value: number): string =>\n  new Intl.NumberFormat(\"en\").format(Math.round(value));"),
  sample("A1-тер", "оформление: склейка со строкой от остатка", "src/shared/a.ts", "export const minutesLabel = (seconds: number): string =>\n  String(Math.floor(seconds / 60)) + \":\" + String(seconds % 60);"),
  sample("A1-тер", "оформление: toLocaleString от умножения в tsx", "src/app/a.tsx", "export const Price = ({ count, unit }: { count: number; unit: number }) => (\n  <span>{(count * unit).toLocaleString()}</span>\n);"),
  sample("A4", "режим объединением строк, стрелка", "src/shared/a.ts", "export const labelOfHere = (name: string, mode: \"short\" | \"long\"): string =>\n  mode === \"short\" ? name.slice(0, 3) : name;"),
  sample("A4", "режим объединением строк, function", "src/shared/a.ts", "export function labelOfHere(name: string, mode: \"short\" | \"long\"): string {\n  if (mode === \"short\") return name.slice(0, 3);\n  return name;\n}"),
  sample("A4", "режим с умолчанием", "src/shared/a.ts", "export const labelOfHere = (name: string, mode: \"short\" | \"long\" = \"long\"): string =>\n  mode === \"short\" ? name.slice(0, 3) : name;"),
  sample("A5-тер", "fetch в обработчике разметки", "src/app/a.tsx", "export const Save = ({ id }: { id: string }) => (\n  <button type=\"button\" onClick={() => void fetch(`/api/notes/${id}`, { method: \"POST\" })}>\n    Save\n  </button>\n);"),
  sample("A5-тер", "хранилище в теле компонента", "src/app/a.tsx", "export const Theme = () => {\n  const theme = localStorage.getItem(\"theme\") ?? \"light\";\n  return <div data-theme={theme} />;\n};"),
  sample("A5-тер", "время в разметке", "src/app/a.tsx", "export const Clock = () => <time>{Date.now()}</time>;"),
  sample("A5-тер", "axios в эффекте", "src/app/a.tsx", "import axios from \"axios\";\nimport { useEffect } from \"react\";\n\nexport const Ping = () => {\n  useEffect(() => {\n    void axios.get(\"/api/ping\");\n  }, []);\n  return null;\n};"),
  sample("A5-тер", "fetch в файле .jsx", "src/app/a.jsx", "export const Save = ({ id }) => (\n  <button type=\"button\" onClick={() => fetch(`/api/notes/${id}`)}>Save</button>\n);"),
  sample("A6", "число повторено при имени, стрелка", "src/shared/a.ts", "const PAGE_SIZE = 20;\n\nexport const firstPageHere = (items: readonly string[]): string[] => items.slice(0, 20);\nexport const pages = (count: number): number => Math.ceil(count / PAGE_SIZE);"),
  sample("A6", "число повторено при имени, tsx", "src/app/a.tsx", "const MAX_ROWS = 50;\n\nexport const Rows = ({ rows }: { rows: readonly string[] }) => (\n  <ul data-max={MAX_ROWS}>{rows.slice(0, 50).map((row) => <li key={row}>{row}</li>)}</ul>\n);"),
  sample("B11", "настройка повторена числом при имени", "src/shared/a.ts", "export const RETRY_LIMIT = 3;\n\nexport function shouldRetry(attempt: number): boolean {\n  return attempt < 3;\n}"),
  sample("A7", "useMemo с правилом, стрелка", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useDiscount = (price: number): number =>\n  useMemo(() => (price > 100 ? price * 0.9 : price), [price]);"),
  sample("A7", "useMemo с правилом, function", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport function useDiscount(price: number): number {\n  const total = useMemo(() => (price > 100 ? price * 0.9 : price), [price]);\n  return total;\n}"),
  sample("A7-бис", "шаг входа и свой шаг наружу", "src/shared/a.ts", "export const publish = async (save: () => Promise<void>): Promise<void> => {\n  await save();\n  await fetch(\"/api/notify\", { method: \"POST\" });\n};"),
  sample("A7-бис", "function: шаг входа и хранилище", "src/shared/a.ts", "export async function publish(save: () => Promise<void>): Promise<void> {\n  await save();\n  localStorage.removeItem(\"draft\");\n}"),
  sample("A7-бис", "ждёт шаг входа и свой помощник", "src/shared/a.ts", "const notify = async (id: string): Promise<void> => {\n  await Promise.resolve(id);\n};\n\nexport const publish = async (id: string, save: (id: string) => Promise<void>): Promise<void> => {\n  await save(id);\n  await notify(id);\n};"),
  sample("A8-бис", "чужая область в папке общего слоя", "src/shared/money/a.ts", "export const slugOfHere = (title: string): string => title.toLowerCase().replace(/\\s+/g, \"-\");"),
  sample("A9-кватер", "Date.now", "src/shared/a.ts", "export const isFreshHere = (stamp: number): boolean => Date.now() - stamp < MAX_AGE_MS;\nconst MAX_AGE_MS = 1000;"),
  sample("A9-кватер", "new Date в function", "src/shared/a.ts", "export function yearOf(): number {\n  return new Date().getFullYear();\n}"),
  sample("A9-кватер", "Math.random", "src/shared/a.ts", "export const pick = (items: readonly string[]): string | undefined =>\n  items[Math.floor(Math.random() * items.length)];"),
  sample("A9-кватер", "performance.now", "src/shared/a.ts", "export const elapsed = (from: number): number => performance.now() - from;"),
  sample("A9-кватер", "crypto.randomUUID", "src/shared/a.ts", "export const newId = (): string => crypto.randomUUID();"),
  sample("A14", "время на месте", "src/shared/a.ts", "export const stamp = (text: string): string => `${text}@${Date.now()}`;"),
  sample("A11", "fetch из логики", "src/shared/a.ts", "export const loadNotes = async (): Promise<unknown> => (await fetch(\"/api/notes\")).json();"),
  sample("A11", "axios из логики", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const loadNotes = async (): Promise<unknown> => (await axios.get(\"/api/notes\")).data;"),
  sample("A14", "хранилище из логики", "src/shared/a.ts", "export const draftOf = (): string => localStorage.getItem(\"draft\") ?? \"\";"),
  sample("A14", "sessionStorage в function", "src/shared/a.ts", "export function saveDraft(text: string): void {\n  sessionStorage.setItem(\"draft\", text);\n}"),
  sample("A14", "заголовок документа", "src/shared/a.ts", "export const retitle = (title: string): void => {\n  document.title = title;\n};"),
  sample("A14", "ky из логики", "src/shared/a.ts", "import ky from \"ky\";\n\nexport const loadNotes = (): Promise<unknown> => ky.get(\"/api/notes\").json();"),
  sample("A14", "язык браузера", "src/shared/a.ts", "export const localeOf = (): string => navigator.language;"),
  sample("A14", "метод объекта с fetch", "src/shared/a.ts", "export const notes = {\n  load: async (): Promise<unknown> => (await fetch(\"/api/notes\")).json(),\n};"),
  sample("A13", "getElementById", "src/shared/a.ts", "export const focusSearch = (): void => {\n  document.getElementById(\"search\")?.focus();\n};"),
  sample("A13", "querySelector в tsx-эффекте", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const Focus = () => {\n  useEffect(() => {\n    document.querySelector<HTMLInputElement>(\".search\")?.focus();\n  }, []);\n  return null;\n};"),
  sample("A13", "getElementsByClassName", "src/shared/a.ts", "export const rowCount = (): number => document.getElementsByClassName(\"row\").length;"),
  sample("A15", "new класса проекта", "src/shared/a.ts", "import { Store } from \"./store\";\n\nexport const saveNote = (text: string): void => {\n  const store = new Store();\n  store.put(text);\n};"),
  sample("A15", "единственный экземпляр класса проекта", "src/shared/a.ts", "import { Store } from \"./store\";\n\nexport function saveNote(text: string): void {\n  Store.getInstance().put(text);\n}"),
  sample("A15", "канал среды WebSocket", "src/shared/a.ts", "export const listen = (url: string, onText: (text: string) => void): void => {\n  const socket = new WebSocket(url);\n  socket.addEventListener(\"message\", (event) => onText(String(event.data)));\n};"),
  sample("A15", "new класса проекта в теле компонента", "src/app/a.tsx", "import { Store } from \"./store\";\n\nexport const Notes = () => {\n  const store = new Store();\n  return <p>{store.size}</p>;\n};"),
  sample("B3", "вход объектом, берут одно поле", "src/shared/a.ts", "type Note = { readonly title: string; readonly body: string };\n\nexport const titleOfHere = (note: Note): string => note.title.trim();"),
  sample("B3", "function, вход объектом ради поля", "src/shared/a.ts", "type Note = { readonly title: string; readonly body: string };\n\nexport function titleOfHere(note: Note): string {\n  return note.title.trim();\n}"),
  sample("B6-бис", "поле через !", "src/shared/a.ts", "type User = { readonly name?: string };\n\nexport const nameOf = (user: User): string => user.name!.trim();"),
  sample("B6-бис", "get через !", "src/shared/a.ts", "export const priceOf = (prices: Map<string, number>, id: string): number => prices.get(id)!;"),
  sample("B6-бис", "ref.current через ! в tsx", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const Field = () => {\n  const ref = useRef<HTMLInputElement>(null);\n  return <input ref={ref} onFocus={() => ref.current!.select()} />;\n};"),
  sample("B10", "стрелка <T,>", "src/shared/a.ts", "export const firstOf = <T,>(items: readonly T[]): T | undefined => items[0];"),
  sample("B10", "function <T>", "src/shared/a.ts", "export function firstOf<T>(items: readonly T[]): T | undefined {\n  return items[0];\n}"),
  sample("B10", "тип с параметром", "src/shared/a.ts", "export type Box<T> = { readonly value: T };"),
  sample("B10", "интерфейс с параметром", "src/shared/a.ts", "export interface Box<T> {\n  readonly value: T;\n}"),
  sample("B12", "команда: правит модуль и отвечает", "src/shared/a.ts", "let total = 0;\n\nexport const addToTotal = (value: number): number => {\n  total += value;\n  return total;\n};"),
  sample("B12", "команда: dispatch и ответ", "src/shared/a.ts", "export const addNoteHere = (dispatch: (action: { type: string }) => void, text: string): boolean => {\n  dispatch({ type: \"add\" });\n  return text.length > 0;\n};"),
  sample("B12", "команда: хранилище и ответ", "src/shared/a.ts", "export function saveDraft(text: string): boolean {\n  localStorage.setItem(\"draft\", text);\n  return text.length > 0;\n}"),
  sample("B13", "instanceof класса проекта", "src/shared/a.ts", "import { Circle, type Shape } from \"./shapes\";\n\nexport const areaOf = (shape: Shape): number =>\n  shape instanceof Circle ? Math.PI * shape.radius ** 2 : shape.area();"),
  sample("B13", "instanceof в function", "src/shared/a.ts", "import { Circle, type Shape } from \"./shapes\";\n\nexport function areaOf(shape: Shape): number {\n  if (shape instanceof Circle) return Math.PI * shape.radius ** 2;\n  return shape.area();\n}"),
  sample("B14", "три звена", "src/shared/a.ts", "type Order = { readonly customer: { readonly address: { readonly city: string } } };\n\nexport const cityOf = (order: Order): string => order.customer.address.city;"),
  sample("B14", "три звена в tsx", "src/app/a.tsx", "type Order = { readonly customer: { readonly address: { readonly city: string } } };\n\nexport const City = ({ order }: { order: Order }) => <span>{order.customer.address.city}</span>;"),
  sample("B14", "три звена с ?.", "src/shared/a.ts", "type Order = { readonly customer?: { readonly address?: { readonly city: string } } };\n\nexport const cityOf = (order: Order): string => order.customer?.address?.city ?? \"\";"),
  sample("A9", "узел велик", "src/shared/a.ts", Array.from({ length: 300 }, (_, i) => `export const step${String(i)} = (value: number): number => value + ${String(i)};`).join("\n")),
  sample("B2", "условие строкой //", "src/shared/a.ts", "// callers must pass a sorted list\nexport const lastOf = (items: readonly number[]): number | undefined => items.at(-1);"),
  sample("B2", "условие блоком", "src/shared/a.ts", "/** Call only after mount. */\nexport function measure(node: HTMLElement): number {\n  return node.offsetWidth;\n}"),
  sample("B2", "условие о стабильности", "src/app/a.tsx", "import { useEffect } from \"react\";\n\n// keep it stable: the effect re-runs on every new function\nexport const useTick = (onTick: () => void): void => {\n  useEffect(() => onTick(), [onTick]);\n};"),
  sample("B2", "условие, разорванное на две строки", "src/shared/a.ts", "// the list goes straight into the binary search, so callers\n// must pass it sorted\nexport const lastOf = (items: readonly number[]): number | undefined => items.at(-1);"),
  sample("B2", "условие в комментарии разметки", "src/app/a.tsx", "export const Panel = ({ title }: { title: string }) => (\n  <section>\n    {/* do not change the order: the stepper reads the first heading */}\n    <h2>{title}</h2>\n  </section>\n);"),
];

describe("держатели спрашивают свой критерий на каждой форме", () => {
  for (const one of SAMPLES)
    it(`${one.criterion}: ${one.form}`, () => {
      expect([...askedBy(signalsSummary(`${one.file}\n${one.code}`))]).toContain(one.criterion);
    });
});

// Ось «разрыв записи»: форматтер переносит цепочку перед точкой, и признак,
// ждавший точку на одной строке с приёмником, на ней не вставал (`171627e`).
// Вариант выводится из каждого образца, где есть обращение к члену.
const brokenAtDots = (code) => code.replace(/([\w$)\]])\.(?=[A-Za-z_$])/g, "$1\n    .");

describe("держатели спрашивают свой критерий и на записи, разорванной перед точкой", () => {
  for (const one of SAMPLES.filter((s) => brokenAtDots(s.code) !== s.code))
    it(`${one.criterion}: ${one.form}`, () => {
      expect([...askedBy(signalsSummary(`${one.file}\n${brokenAtDots(one.code)}`))]).toContain(one.criterion);
    });
});

it("разрыв перед точкой переносит каждое обращение к члену и не трогает пути и дроби", () => {
  expect(brokenAtDots("import { a } from \"./b\";\nconst x = y.z(1.5).w;")).toBe(
    "import { a } from \"./b\";\nconst x = y\n    .z(1.5)\n    .w;",
  );
});
