// Samples of task 1-ter: one form of one criterion per row. Path A reads them
// through signalsSummary, path B through `levels` on a stand copy
// (pathb.mjs). They move into .claude/tools/graph.holders.test.mjs at
// перебор.3, once every row is green or recorded outside the holder.
export const sample = (criterion, form, file, code) => ({ criterion, form, file, code });

export const SAMPLES = [
  // --- K4: «ещё не пришло», «пусто» и «ошибка» не различены ---
  sample("K4", "пустое умолчание после get", "src/shared/a.ts", "export const tagsOf = (cache: Map<string, string[]>, id: string): string[] =>\n  cache.get(id) ?? [];"),
  sample("K4", "пустое умолчание поля", "src/shared/a.ts", "export const tagsOf = (data: { readonly tags?: string[] } | undefined): string[] =>\n  data?.tags ?? [];"),
  sample("K4", "пустое умолчание при разборе", "src/shared/a.ts", "export const tagsOf = ({ tags = [] }: { readonly tags?: string[] }): string[] => tags;"),
  sample("K4", "пустое умолчание через ||", "src/shared/a.ts", "export const tagsOf = (cache: Map<string, string[]>, id: string): string[] =>\n  cache.get(id) || [];"),
  sample("K4", "пустое начало загружаемого состояния", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nexport const useNotes = (load: () => Promise<string[]>): string[] => {\n  const [notes, setNotes] = useState<string[]>([]);\n  useEffect(() => {\n    void load().then(setNotes);\n  }, [load]);\n  return notes;\n};"),
  sample("K4", "пустота из перехвата", "src/shared/a.ts", "export const listOf = async (load: () => Promise<string[]>): Promise<string[]> => {\n  try {\n    return await load();\n  } catch {\n    return [];\n  }\n};"),
  sample("K4", "пустота из .catch", "src/shared/a.ts", "export const listOf = (load: () => Promise<string[]>): Promise<string[]> =>\n  load().catch(() => []);"),
  sample("K4", "пустой ответ по проверке ok", "src/shared/a.ts", "export const listOf = async (url: string): Promise<unknown> => {\n  const reply = await fetch(url);\n  return reply.ok ? reply.json() : [];\n};"),
  sample("K4", "пустота у поиска find", "src/shared/a.ts", "export const noteOf = (notes: readonly { id: string }[], id: string) =>\n  notes.find((note) => note.id === id) ?? null;"),
  sample("K4", "пустое умолчание ответа клиента входом", "src/shared/a.ts", "export const listOf = async (client: { list: () => Promise<string[] | undefined> }): Promise<string[]> =>\n  (await client.list()) ?? [];"),

  // --- E6: ожидаемый отказ не отличён от неожиданного ---
  sample("E6", "ok, отданный булевым", "src/shared/a.ts", "export const isFree = async (url: string): Promise<boolean> => {\n  const reply = await fetch(url);\n  return reply.ok;\n};"),
  sample("E6", "ok, сведённый к пустому тексту", "src/shared/a.ts", "export const textOf = async (url: string): Promise<string> => {\n  const reply = await fetch(url);\n  return reply.ok ? reply.text() : \"\";\n};"),
  sample("E6", "ok в цепочке then", "src/shared/a.ts", "export const isFree = (url: string): Promise<boolean> =>\n  fetch(url).then((reply) => reply.ok);"),
  sample("E6", "статус клиента входом, сведённый к пустоте", "src/shared/a.ts", "export const noteOf = async (api: { get: (url: string) => Promise<{ status: number; data: string }> }, url: string) => {\n  const reply = await api.get(url);\n  return reply.status === OK_STATUS ? reply.data : null;\n};\nconst OK_STATUS = 200;"),
  sample("E6", "отказ по тексту без message", "src/shared/a.ts", "export const isTimeout = (error: unknown): boolean => String(error).includes(\"timeout\");"),
  sample("E6", "перехват с умолчанием", "src/shared/a.ts", "export const read = (load: () => string): string => {\n  try {\n    return load();\n  } catch {\n    return \"\";\n  }\n};"),

  // --- K1, K2: внешнее недоверенное, проверка на границе ---
  sample("K2", "вход unknown", "src/shared/a.ts", "export const titleOf = (raw: unknown): string =>\n  typeof raw === \"string\" ? raw : \"\";"),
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

  // --- C13: повтор операции не удваивает эффект ---
  sample("C13", "дописывание распаковкой", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useIds = () => {\n  const [ids, setIds] = useState<string[]>([]);\n  const add = (id: string): void => setIds((all) => [...all, id]);\n  return { ids, add };\n};"),
  sample("C13", "дописывание concat", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useIds = () => {\n  const [ids, setIds] = useState<string[]>([]);\n  const add = (id: string): void => setIds((all) => all.concat(id));\n  return { ids, add };\n};"),
  sample("C13", "дописывание push в коллекцию модуля", "src/shared/a.ts", "const seen: string[] = [];\n\nexport const remember = (id: string): void => {\n  seen.push(id);\n};"),
  sample("C13", "переключение на доставленное событие", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useStar = () => {\n  const [starred, setStarred] = useState(false);\n  const onStarEvent = (): void => setStarred((now) => !now);\n  return { starred, onStarEvent };\n};"),
  sample("C13", "счётчик на доставленное событие", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useUnread = () => {\n  const [unread, setUnread] = useState(0);\n  const onMessage = (): void => setUnread((count) => count + 1);\n  return { unread, onMessage };\n};"),
  sample("C13", "запись в сеть методом POST", "src/shared/a.ts", "export const addNote = (url: string, body: string): Promise<Response> =>\n  fetch(url, { method: \"POST\", body });"),

  // --- L3: дубли контролируются ---
  sample("L3", "ожидание функции, пришедшей входом", "src/app/a.tsx", "export const useSave = (onSave: (text: string) => Promise<void>) => {\n  const save = async (text: string): Promise<void> => {\n    await onSave(text);\n  };\n  return save;\n};"),
  sample("L3", "ожидание обёртки, взятой импортом", "src/app/zzSample.ts", "import { saveDraft } from \"./saveDraft\";\nimport type { Draft } from \"../shared/storage/draftStorage\";\n\nexport const useSave = () => {\n  const save = async (draft: Draft): Promise<void> => {\n    await saveDraft(draft);\n  };\n  return save;\n};"),
  sample("L3", "ожидание метода входа", "src/app/a.tsx", "export const useSave = (api: { put: (text: string) => Promise<void> }) => {\n  const save = async (text: string): Promise<void> => {\n    await api.put(text);\n  };\n  return save;\n};"),
  sample("L3", "ответ команды присваиванием", "src/app/a.tsx", "export const useSave = (onSave: (text: string) => Promise<string>) => {\n  const save = async (text: string): Promise<string> => {\n    const saved = await onSave(text);\n    return saved;\n  };\n  return save;\n};"),

  // --- L5, C9: порядок завершения, отмена ---
  sample("L5", "ответ поиска в сеттер", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useSearch = (search: (q: string) => Promise<string[]>) => {\n  const [hits, setHits] = useState<string[]>([]);\n  const onInput = async (q: string): Promise<void> => {\n    setHits(await search(q));\n  };\n  return { hits, onInput };\n};"),
  sample("L5", "ответ поиска в сеттер через then", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useSearch = (search: (q: string) => Promise<string[]>) => {\n  const [hits, setHits] = useState<string[]>([]);\n  const onInput = (q: string): void => {\n    void search(q).then(setHits);\n  };\n  return { hits, onInput };\n};"),
  sample("C9", "ответ в обёртку хранилища, взятую импортом", "src/app/zzSample.ts", "import { type Draft, writeDraft } from \"../shared/storage/draftStorage\";\n\nexport const syncDraft = async (load: () => Promise<Draft>): Promise<void> => {\n  writeDraft(await load());\n};"),
  sample("C9", "ответ в ссылку", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const useLatest = (load: () => Promise<string>) => {\n  const latest = useRef(\"\");\n  const refresh = async (): Promise<void> => {\n    latest.current = await load();\n  };\n  return { latest, refresh };\n};"),

  // --- M1: повторный вызов и повторный монтаж ---
  sample("M1", "эффект монтажа с отправкой", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const useOpened = (track: (name: string) => void): void => {\n  useEffect(() => {\n    track(\"opened\");\n  }, []);\n};"),
  sample("M1", "относительный сдвиг окна в эффекте", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nconst HEADER_PX = 64;\n\nexport const useSkipHeader = (): void => {\n  useEffect(() => {\n    window.scrollBy(0, HEADER_PX);\n  }, []);\n};"),
  sample("M1", "ссылка не булевой как флаг прохода", "src/app/a.tsx", "import { useEffect, useRef } from \"react\";\n\nexport const useOpened = (id: string, track: (id: string) => void): void => {\n  const sent = useRef<string | null>(null);\n  useEffect(() => {\n    if (sent.current === id) return;\n    sent.current = id;\n    track(id);\n  }, [id, track]);\n};"),

  // --- M5: захваченные значения не устаревают ---
  sample("M5", "эффект монтажа читает состояние в таймере", "src/app/a.tsx", "import { useEffect, useState } from \"react\";\n\nconst TICK_MS = 1000;\n\nexport const useTicker = (report: (n: number) => void): void => {\n  const [count] = useState(0);\n  useEffect(() => {\n    const timer = setInterval(() => report(count), TICK_MS);\n    return () => clearInterval(timer);\n  }, []);\n};"),
  sample("M5", "проверка, замкнутая в ссылку при монтаже", "src/app/a.ts", "import { useRef } from \"react\";\n\nexport const useLeaveGuard = (dirty: boolean, ask: () => boolean): (() => boolean) => {\n  const canLeaveRef = useRef(() => !dirty || ask());\n  return () => canLeaveRef.current();\n};"),
  sample("M5", "колбэк, сохранённый в ссылку при монтаже", "src/app/a.ts", "import { useRef } from \"react\";\n\nexport const useChange = (onChange: (text: string) => void): ((text: string) => void) => {\n  const handlerRef = useRef(onChange);\n  return (text) => handlerRef.current(text);\n};"),

  // --- E2: страж тотален ---
  sample("E2", "страж сравнением с нулём", "src/shared/a.ts", "export const share = (part: number, total: number): number => {\n  if (total <= 0) return 0;\n  return part / total;\n};"),
  sample("E2", "страж через ===", "src/shared/a.ts", "export const share = (part: number, total: number): number => {\n  if (total === 0) return 0;\n  return part / total;\n};"),
  sample("E2", "деление без стража", "src/shared/a.ts", "export const share = (part: number, total: number): number => part / total;"),

  // --- E11: пустое состояние спроектировано ---
  sample("E11", "map в разметке без ветки на пустое", "src/app/a.tsx", "export const Notes = ({ notes }: { readonly notes: readonly string[] }) => (\n  <ul>\n    {notes.map((note) => (\n      <li key={note}>{note}</li>\n    ))}\n  </ul>\n);"),
  sample("E11", "map обработчиком по имени", "src/app/a.tsx", "const renderNote = (note: string) => <li key={note}>{note}</li>;\n\nexport const Notes = ({ notes }: { readonly notes: readonly string[] }) => <ul>{notes.map(renderNote)}</ul>;"),
  sample("E11", "ветка на пустое рисует пустоту", "src/app/a.tsx", "export const Notes = ({ notes }: { readonly notes: readonly string[] }) => {\n  if (notes.length === 0) return null;\n  return (\n    <ul>\n      {notes.map((note) => (\n        <li key={note}>{note}</li>\n      ))}\n    </ul>\n  );\n};"),

  // --- G1: лишняя работа ---
  sample("G1", "новая стрелка в пропс компонента под memo", "src/app/a.tsx", "import { memo } from \"react\";\n\nconst Row = memo(({ onOpen }: { readonly onOpen: () => void }) => (\n  <button type=\"button\" onClick={onOpen}>open</button>\n));\n\nexport const Rows = ({ ids, open }: { readonly ids: readonly string[]; readonly open: (id: string) => void }) => (\n  <>{ids.map((id) => <Row key={id} onOpen={() => open(id)} />)}</>\n);"),
  sample("G1", "новый объект в пропс компонента под memo", "src/app/a.tsx", "import { memo } from \"react\";\n\nconst Badge = memo(({ style }: { readonly style: { readonly color: string } }) => <span style={style}>x</span>);\n\nexport const Header = ({ color }: { readonly color: string }) => <Badge style={{ color }} />;"),
  sample("G1", "крайний элемент сортировки", "src/shared/a.ts", "export const newest = (days: readonly number[]): number | undefined =>\n  [...days].sort((a, b) => b - a)[0];"),

  // --- C4: мутирует только владелец ---
  sample("C4", "сортировка взятого импортом", "src/app/zzSample.ts", "import { routes } from \"./routes\";\n\nexport const ordered = () => {\n  routes.sort((a, b) => String(a.path).localeCompare(String(b.path)));\n  return routes;\n};"),
  sample("C4", "правка полей входа функции", "src/shared/a.ts", "export const trimTitles = (notes: { title: string }[]): { title: string }[] => {\n  for (const note of notes) note.title = note.title.trim();\n  return notes;\n};"),
  sample("C4", "Object.assign по входу", "src/shared/a.ts", "export const patch = (note: { title: string }, change: { title: string }): void => {\n  Object.assign(note, change);\n};"),

  // --- C10: одинаковый вход — одинаковый результат ---
  sample("C10", "изменяемое модуля", "src/shared/a.ts", "let created = 0;\n\nexport const nextName = (): string => {\n  created += 1;\n  return `draft-${String(created)}`;\n};"),
  sample("C10", "время на месте", "src/shared/a.ts", "export const isOld = (editedAt: number): boolean => Date.now() - editedAt > DAY_MS;\nconst DAY_MS = 86_400_000;"),
  sample("C10", "поле класса как скрытое изменяемое", "src/shared/a.ts", "export class Namer {\n  private created = 0;\n\n  next(): string {\n    this.created += 1;\n    return `draft-${String(this.created)}`;\n  }\n}"),

  // --- J6, J13: тесты ---
  sample("J6", "сверка вызова подмены", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, vi } from \"vitest\";\nimport * as notes from \"../notes\";\n\nit(\"sorts newest first\", () => {\n  const spy = vi.spyOn(notes, \"newestFirst\");\n  notes.newestFirst([]);\n  expect(spy).toHaveBeenCalledWith([]);\n});"),
  sample("J6", "сверка внутреннего поля", "src/shared/log/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { createLogger } from \"../logger\";\n\nit(\"keeps entries\", () => {\n  const logger = createLogger(() => undefined) as unknown as { entries: unknown[] };\n  expect(logger.entries).toHaveLength(0);\n});"),
  sample("J13", "ожидание из константы модуля", "src/app/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { API_BASE_URL } from \"../config\";\n\nit(\"builds the notes url\", () => {\n  expect(`${API_BASE_URL}/notes`).toBe(API_BASE_URL + \"/notes\");\n});"),
  sample("J13", "ожидание шаблоном из имён кода", "src/app/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { API_BASE_URL } from \"../config\";\n\nconst notesUrl = (id: string): string => `${API_BASE_URL}/notes/${id}`;\n\nit(\"builds the note url\", () => {\n  expect(notesUrl(\"a b\")).toBe(`${API_BASE_URL}/notes/${encodeURIComponent(\"a b\")}`);\n});"),
  sample("J13", "ожидание, посчитанное заранее функцией кода", "src/shared/i18n/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { formatDay } from \"../formatDay\";\n\nit(\"formats a day\", () => {\n  const expected = formatDay(0, \"en\");\n  expect(formatDay(0, \"en\")).toBe(expected);\n});"),

  // --- P4: доступное имя ---
  sample("P4", "кнопка с одной иконкой", "src/app/a.tsx", "import { TrashIcon } from \"./icons\";\n\nexport const Remove = ({ onRemove }: { readonly onRemove: () => void }) => (\n  <button type=\"button\" onClick={onRemove}>\n    <TrashIcon />\n  </button>\n);"),
  sample("P4", "ссылка с одной иконкой", "src/app/a.tsx", "import { ShareIcon } from \"./icons\";\n\nexport const Share = ({ url }: { readonly url: string }) => (\n  <a href={url}>\n    <ShareIcon />\n  </a>\n);"),
  sample("P4", "поле без подписи", "src/app/a.tsx", "export const Search = () => <input type=\"search\" />;"),

  // --- A10: граница компонента ---
  sample("A10", "контекст ради одного прямого потомка", "src/app/a.tsx", "import { createContext, use } from \"react\";\n\nconst ReadOnly = createContext(false);\n\nconst Actions = () => (use(ReadOnly) ? null : <button type=\"button\">save</button>);\n\nexport const Footer = ({ readOnly }: { readonly readOnly: boolean }) => (\n  <ReadOnly value={readOnly}>\n    <Actions />\n  </ReadOnly>\n);"),
];
