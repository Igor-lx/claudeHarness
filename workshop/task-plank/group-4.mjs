// Samples of step перебор.2.4 - sections H, I, J. Path A by default; sampleB
// marks path B (pathb.mjs on a stand copy). A fifth argument is the reason a
// form stays outside its holder, as in BAR_FORMS, or why it is no violation.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
export const sampleB = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside, path: "Б" });

export const SAMPLES = [
  // H1: условие на длину, истинное либо ложное всегда
  sample("H1", "длина >= 0, стрелка", "src/shared/a.ts", "export const hasAny = (items: readonly string[]): boolean => items.length >= 0;"),
  sample("H1", "длина > -1, function", "src/shared/a.ts", "export function firstOf(items: readonly string[]): string | undefined {\n  if (items.length > -1) return items[0];\n  return undefined;\n}"),
  sample("H1", "длина < 0 в tsx", "src/app/a.tsx", "export const List = ({ rows }: { readonly rows: readonly string[] }) => (rows.length < 0 ? null : <ul>{rows.length}</ul>);"),
  sample("H1", "длина слева: 0 <= длина", "src/shared/a.ts", "export const hasAny = (items: readonly string[]): boolean => 0 <= items.length;"),
  sample("H1", "размер множества >= 0", "src/shared/a.ts", "export const hasAny = (seen: ReadonlySet<string>): boolean => seen.size >= 0;"),
  sample("H1", "длина через ?.", "src/shared/a.ts", "export const hasAny = (items?: readonly string[]): boolean => (items?.length ?? 0) >= 0;", "форма H1 в BAR_FORMS: длина — часть сравниваемого выражения, признак видит её только прямо у знака сравнения"),

  // H3: каждый комментарий — вопрос; место комментария
  sample("H3", "ряд своей строкой", "src/shared/a.ts", "// sums the list\nexport const total = (items: readonly number[]): number => items.reduce((a, b) => a + b, 0);"),
  sample("H3", "блок", "src/shared/a.ts", "/** Sums the list. */\nexport function total(items: readonly number[]): number {\n  return items.reduce((a, b) => a + b, 0);\n}"),
  sample("H3", "хвост за кодом", "src/shared/a.ts", "export const total = (items: readonly number[]): number => items.reduce((a, b) => a + b, 0); // sums"),
  sample("H3", "комментарий разметки", "src/app/a.tsx", "export const Total = ({ sum }: { readonly sum: number }) => (\n  <p>\n    {/* the sum */}\n    {sum}\n  </p>\n);"),
  sample("H3", "комментарий в листе стилей", "src/app/a.css", ".total {\n  /* the sum line */\n  font-weight: bold;\n}"),
  sample("H3", "комментарий в теле метода класса", "src/shared/a.ts", "export class Sum {\n  of(items: readonly number[]): number {\n    // add them up\n    return items.reduce((a, b) => a + b, 0);\n  }\n}"),

  // H4: мёртвое — объявление без обращений, строка после возврата
  sample("H4", "функция без обращений", "src/shared/a.ts", "function unusedHelper(value: number): number {\n  return value * 2;\n}\n\nexport const one = (): number => 1;"),
  sample("H4", "константа без обращений", "src/shared/a.ts", "const LIMIT = 5;\n\nexport const one = (): number => 1;"),
  sample("H4", "класс без обращений", "src/shared/a.ts", "class Unused {\n  run(): number {\n    return 1;\n  }\n}\n\nexport const one = (): number => 1;"),
  sample("H4", "строка после return в стрелке", "src/shared/a.ts", "export const one = (): number => {\n  return 1;\n  console.info(\"never\");\n};"),
  sample("H4", "строка после return в методе", "src/shared/a.ts", "export class Box {\n  value(): number {\n    return 1;\n    this.reset();\n  }\n  reset(): void {}\n}"),
  sample("H4", "строка после return в tsx", "src/app/a.tsx", "export const Empty = () => {\n  return null;\n  console.info(\"never\");\n};"),
  sample("H4", "строка после throw", "src/shared/a.ts", "export const fail = (): never => {\n  throw new Error(\"no\");\n  console.info(\"never\");\n};", "строку после `throw`, `break` и `continue` держит правило линта `no-unreachable` семени (`js.configs.recommended`), как и после `return`"),

  // H5: комментарий предупреждает о слабом месте
  sample("H5", "hack своей строкой", "src/shared/a.ts", "// hack: the list comes unsorted\nexport const lastOf = (items: readonly number[]): number | undefined => [...items].sort()[items.length - 1];"),
  sample("H5", "временно, блок", "src/shared/a.ts", "/** Временно: сервер ещё отдаёт старое поле. */\nexport const nameOf = (raw: { readonly name: string }): string => raw.name;"),
  sample("H5", "workaround хвостом", "src/shared/a.ts", "export const nameOf = (raw: { readonly name: string }): string => raw.name.trim(); // workaround for padded names"),
  sample("H5", "не трогать в разметке", "src/app/a.tsx", "export const Name = ({ name }: { readonly name: string }) => (\n  <p>\n    {/* не трогать: порядок держит вёрстка */}\n    {name}\n  </p>\n);"),
  sample("H5", "do not touch, разорванный переносом", "src/shared/a.ts", "// the parser relies on the trailing space here, do not\n// touch it without the parser tests\nexport const SEPARATOR = \" \";"),
  sample("H5", "костыль в методе", "src/shared/a.ts", "export class Feed {\n  load(): string {\n    // костыль: первый ответ всегда пустой\n    return \"\";\n  }\n}"),

  // H6-бис: булево не утверждением
  sample("H6-бис", "useState(false)", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useMenu = () => {\n  const [open, setOpen] = useState(false);\n  return { open, setOpen };\n};"),
  sample("H6-бис", "useState<boolean>(true)", "src/app/a.tsx", "import { useState } from \"react\";\n\nexport const useMenu = () => {\n  const [visible, setVisible] = useState<boolean>(true);\n  return { visible, setVisible };\n};"),
  sample("H6-бис", "let = true", "src/shared/a.ts", "let ready = true;\n\nexport const markDone = (): void => {\n  ready = false;\n};\nexport const readyNow = () => ready;"),
  sample("H6-бис", "параметр : boolean", "src/shared/a.ts", "export const headingOfName = (name: string, upper: boolean): string => (upper ? name.toUpperCase() : name);"),
  sample("H6-бис", "поле входа : boolean", "src/app/a.tsx", "export const Panel = ({ open }: { readonly open?: boolean }) => <section hidden={!open}>panel</section>;"),
  sample("H6-бис", "поле класса = false", "src/shared/a.ts", "export class Loader {\n  private loading = false;\n\n  start(): void {\n    this.loading = true;\n  }\n}"),
  sample("H6-бис", "поле класса : boolean", "src/shared/a.ts", "export class Loader {\n  private loading: boolean;\n\n  constructor() {\n    this.loading = false;\n  }\n}"),
  sample("H6-бис", "ссылка useRef(false)", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const useOnce = (run: () => void): (() => void) => {\n  const done = useRef(false);\n  return () => {\n    if (done.current) return;\n    done.current = true;\n    run();\n  };\n};"),

  // H6-тер: сокращения
  sample("H6-тер", "const res", "src/shared/a.ts", "export const load = async (url: string): Promise<unknown> => {\n  const res = await fetch(url);\n  return res.json();\n};"),
  sample("H6-тер", "catch (err)", "src/shared/a.ts", "export const parse = (text: string): unknown => {\n  try {\n    return JSON.parse(text);\n  } catch (err) {\n    return err;\n  }\n};"),
  sample("H6-тер", "параметр стрелки cb", "src/shared/a.ts", "export const later = (cb: () => void): void => {\n  setTimeout(cb, 0);\n};"),
  sample("H6-тер", "параметр function msg", "src/shared/a.ts", "export function say(msg: string): string {\n  return msg.trim();\n}"),
  sample("H6-тер", "параметр метода класса", "src/shared/a.ts", "export class Log {\n  write(msg: string): string {\n    return msg.trim();\n  }\n}"),
  sample("H6-тер", "параметр метода объекта", "src/shared/a.ts", "export const log = {\n  write(msg: string): string {\n    return msg.trim();\n  },\n};"),
  sample("H6-тер", "поле класса cfg", "src/shared/a.ts", "export class Client {\n  private cfg = { base: \"/api\" };\n\n  base(): string {\n    return this.cfg.base;\n  }\n}"),
  sample("H6-тер", "разбор входа { opts }", "src/shared/a.ts", "export const run = ({ opts }: { readonly opts: { readonly fast: boolean } }): boolean => opts.fast;"),
  sample("H6-тер", "обход for of idx", "src/shared/a.ts", "export const sum = (items: readonly number[]): number => {\n  let total = 0;\n  for (const idx of items) total += idx;\n  return total;\n};"),

  // H7-бис: величина без единицы
  sample("H7-бис", "const timeout = число", "src/shared/a.ts", "const timeout = 300;\n\nexport const later = (run: () => void): void => {\n  setTimeout(run, timeout);\n};"),
  sample("H7-бис", "константа заглавными", "src/shared/a.ts", "export const FADE_DURATION = 300;"),
  sample("H7-бис", "поле объекта с литералом", "src/shared/a.ts", "export const panel = { width: 240, title: \"x\" };"),
  sample("H7-бис", "поле класса с литералом", "src/shared/a.ts", "export class Poller {\n  private interval = 1000;\n\n  every(): number {\n    return this.interval;\n  }\n}"),
  sample("H7-бис", "умолчание параметра", "src/shared/a.ts", "export const later = (run: () => void, delay = 300): void => {\n  setTimeout(run, delay);\n};"),
  sample("H7-бис", "вход компонента числом в разметке", "src/app/a.tsx", "import { Fade } from \"./Fade\";\n\nexport const Hint = () => <Fade duration={300}>hint</Fade>;"),

  // H8-бис: параметр-режим строкой
  sample("H8-бис", "режим объединением, стрелка", "src/shared/a.ts", "export const dateOf = (stamp: number, style: \"short\" | \"long\"): string =>\n  style === \"short\" ? String(stamp) : new Date(stamp).toISOString();"),
  sample("H8-бис", "режим необязательный в методе", "src/shared/a.ts", "export class Dates {\n  of(stamp: number, style?: \"short\" | \"long\"): string {\n    return style === \"short\" ? String(stamp) : new Date(stamp).toISOString();\n  }\n}"),
  sample("H8-бис", "режим псевдонимом типа", "src/shared/a.ts", "type Style = \"short\" | \"long\";\n\nexport const dateOf = (stamp: number, style: Style): string =>\n  style === \"short\" ? String(stamp) : new Date(stamp).toISOString();"),
  sample("H8-бис", "режим, разорванный на строки", "src/shared/a.ts", "export const dateOf = (\n  stamp: number,\n  style:\n    | \"short\"\n    | \"long\",\n): string => (style === \"short\" ? String(stamp) : new Date(stamp).toISOString());"),
  sample("H8-бис", "вариант во входе компонента", "src/app/a.tsx", "export const Button = ({ variant }: { readonly variant: \"primary\" | \"ghost\" }) => (\n  <button type=\"button\" className={variant === \"primary\" ? \"solid\" : \"plain\"}>ok</button>\n);"),

  // I2: отказ различают по тексту
  sample("I2", "message ===", "src/shared/a.ts", "export const isGone = (error: Error): boolean => error.message === \"gone\";"),
  sample("I2", "message.includes", "src/shared/a.ts", "export const isGone = (error: Error): boolean => error.message.includes(\"gone\");"),
  sample("I2", "message.endsWith", "src/shared/a.ts", "export const isGone = (error: Error): boolean => error.message.endsWith(\"gone\");"),
  sample("I2", "регулярное выражение по message", "src/shared/a.ts", "export const isGone = (error: Error): boolean => /gone/.test(error.message);"),
  sample("I2", "message.indexOf", "src/shared/a.ts", "export const isGone = (error: Error): boolean => error.message.indexOf(\"gone\") >= 0;"),
  sample("I2", "String(ex).includes", "src/shared/a.ts", "export const read = (load: () => string): string => {\n  try {\n    return load();\n  } catch (ex) {\n    if (String(ex).includes(\"gone\")) return \"\";\n    throw ex;\n  }\n};"),
  sample("I2", "switch по message", "src/shared/a.ts", "export const codeOf = (error: Error): number => {\n  switch (error.message) {\n    case \"gone\":\n      return 1;\n    default:\n      return 0;\n  }\n};"),

  // I4: поиск во всём документе
  sample("I4", "querySelector", "src/shared/a.ts", "export const fieldOf = (): Element | null => document.querySelector(\".field\");"),
  sample("I4", "getElementById с подсказкой типа", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const AutoFocus = () => {\n  useEffect(() => {\n    document.getElementById(\"q\")?.focus();\n  }, []);\n  return null;\n};"),
  sample("I4", "querySelectorAll с типом", "src/shared/a.ts", "export const rows = (): number => document.querySelectorAll<HTMLElement>(\".row\").length;"),
  sample("I4", "поиск от тела документа", "src/shared/a.ts", "export const fieldOf = (): Element | null => document.body.querySelector(\".field\");"),
  sample("I4", "поиск через window.document", "src/shared/a.ts", "export const fieldOf = (): Element | null => window.document.querySelector(\".field\");"),

  // J1: тест без утверждения
  sample("J1", "it без expect", "src/shared/notes/tests/zzSample.test.ts", "import { it } from \"vitest\";\n\nit(\"runs\", () => {\n  JSON.parse(\"1\");\n});"),
  sample("J1", "test.only без expect", "src/shared/notes/tests/zzSample.test.ts", "import { test } from \"vitest\";\n\ntest.only(\"runs\", async () => {\n  await Promise.resolve(1);\n});"),
  sample("J1", "it.each без expect", "src/shared/notes/tests/zzSample.test.ts", "import { it } from \"vitest\";\n\nit.each([1, 2])(\"runs %i\", (n) => {\n  JSON.parse(String(n));\n});"),
  sample("J1", "test.each без expect", "src/shared/notes/tests/zzSample.test.ts", "import { test } from \"vitest\";\n\ntest.each([1, 2])(\"runs %i\", (n) => {\n  JSON.parse(String(n));\n});"),

  // J2: комментарий держит правило, которое проверила бы машина
  sample("J2", "keep in order своей строкой", "src/shared/a.ts", "// keep entries in alphabetical order\nexport const NAMES = [\"a\", \"b\"];"),
  sample("J2", "must be unique блоком", "src/shared/a.ts", "/** Ids must be unique. */\nexport const IDS = [\"a\", \"b\"];"),
  sample("J2", "по алфавиту хвостом", "src/shared/a.ts", "export const NAMES = [\"a\", \"b\"]; // по алфавиту"),
  sample("J2", "keep sorted в разметке", "src/app/a.tsx", "export const Menu = () => (\n  <ul>\n    {/* keep items sorted */}\n    <li>a</li>\n  </ul>\n);"),

  // J3: проверяемое позвано отдельной инструкцией
  sample("J3", "вызов имени проекта", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { appendNote } from \"../notes\";\n\nit(\"adds\", () => {\n  appendNote(\"x\");\n  expect(true).toBe(true);\n});"),
  sample("J3", "await вызова имени проекта", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { saveNote } from \"../notes\";\n\nit(\"saves\", async () => {\n  await saveNote(\"x\");\n  expect(1).toBe(1);\n});"),
  sample("J3", "вызов метода объекта проекта", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport * as notes from \"../notes\";\n\nit(\"adds\", () => {\n  notes.appendNote(\"x\");\n  expect(1).toBe(1);\n});"),

  // J4: тест судит своим помощником
  sample("J4", "помощник : boolean, стрелка", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\n\nconst sorted = (xs: number[]): boolean => xs.every((x, i) => i === 0 || xs[0] <= x);\n\nit(\"sorts\", () => {\n  expect(sorted([1, 2])).toBe(true);\n});"),
  sample("J4", "помощник is без типа, function", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\n\nfunction isAscending(xs: number[]) {\n  return xs.every((x, i) => i === 0 || xs[0] <= x);\n}\n\nit(\"sorts\", () => {\n  expect(isAscending([1, 2])).toBe(true);\n});"),
  sample("J4", "помощник в assert.ok", "src/shared/notes/tests/zzSample.test.ts", "import { assert, it } from \"vitest\";\n\nconst isAscending = (xs: number[]): boolean => xs.every((x, i) => i === 0 || xs[0] <= x);\n\nit(\"sorts\", () => {\n  assert.ok(isAscending([1, 2]));\n});"),
  sample("J4", "помощник с параметром типа", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\n\nconst isAscending = <T,>(xs: T[]): boolean => xs.every((x, i) => i === 0 || xs[0] <= x);\n\nit(\"sorts\", () => {\n  expect(isAscending([1, 2])).toBe(true);\n});"),
  sample("J4", "помощник ссылкой в every", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\n\nconst isPositive = (x: number): boolean => x >= 0;\n\nit(\"positive\", () => {\n  expect([1, 2].every(isPositive)).toBe(true);\n});"),

  // J5: «изменилось» отрицанием
  sample("J5", "not.toBe", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\n\nit(\"differs\", () => {\n  expect(String(1)).not.toBe(String(2));\n});"),
  sample("J5", "not.toEqual", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\n\nit(\"differs\", () => {\n  expect([1]).not.toEqual([2]);\n});"),
  sample("J5", "assert.notEqual", "src/shared/notes/tests/zzSample.test.ts", "import { assert, it } from \"vitest\";\n\nit(\"differs\", () => {\n  assert.notEqual(String(1), String(2));\n});"),
  sample("J5", "assert.notDeepEqual", "src/shared/notes/tests/zzSample.test.ts", "import { assert, it } from \"vitest\";\n\nit(\"differs\", () => {\n  assert.notDeepEqual([1], [2]);\n});"),

  // J7: подмена части системы
  sample("J7", "vi.mock", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, vi } from \"vitest\";\n\nvi.mock(\"../notes\");\n\nit(\"works\", () => {\n  expect(1).toBe(1);\n});"),
  sample("J7", "vi.spyOn", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, vi } from \"vitest\";\n\nit(\"works\", () => {\n  const spy = vi.spyOn(console, \"info\");\n  expect(spy).not.toHaveBeenCalled();\n});"),
  sample("J7", "jest.fn", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, jest } from \"@jest/globals\";\n\nit(\"works\", () => {\n  const run = jest.fn();\n  expect(run).not.toHaveBeenCalled();\n});"),
  sample("J7", "подмена времени vi.useFakeTimers", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, vi } from \"vitest\";\n\nit(\"works\", () => {\n  vi.useFakeTimers();\n  expect(Date.now()).toBeGreaterThan(0);\n});"),
  sample("J7", "подмена часов vi.setSystemTime", "src/shared/notes/tests/zzSample.test.ts", "import { expect, it, vi } from \"vitest\";\n\nit(\"works\", () => {\n  vi.setSystemTime(0);\n  expect(Date.now()).toBe(0);\n});"),

  // J9-бис: ограничение пометкой; копия перед изменяющим методом
  sample("J9-бис", "CONSTRAINT своей строкой", "src/shared/a.ts", "// CONSTRAINT — the window only grows\nexport const grow = (size: number, next: number): number => Math.max(size, next);"),
  sample("J9-бис", "ОГРАНИЧЕНИЕ блоком", "src/shared/a.ts", "/** ОГРАНИЧЕНИЕ — окно только растёт. */\nexport const grow = (size: number, next: number): number => Math.max(size, next);"),
  sample("J9-бис", "CONSTRAINT хвостом", "src/shared/a.ts", "export const grow = (size: number, next: number): number => Math.max(size, next); // CONSTRAINT — only grows"),
  sample("J9-бис", "копия разворотом перед sort", "src/shared/a.ts", "export const sortedOf = (items: readonly number[]): number[] => [...items].sort((a, b) => a - b);"),
  sample("J9-бис", "копия slice() перед reverse", "src/shared/a.ts", "export function reversedOf(items: number[]): number[] {\n  return items.slice().reverse();\n}"),
  sample("J9-бис", "копия slice(0) перед sort", "src/shared/a.ts", "export const sortedOf = (items: number[]): number[] => items.slice(0).sort((a, b) => a - b);"),
  sample("J9-бис", "копия concat() перед sort", "src/shared/a.ts", "export const sortedOf = (items: number[]): number[] => items.concat().sort((a, b) => a - b);"),
  sample("J9-бис", "копия в tsx перед sort", "src/app/a.tsx", "export const List = ({ rows }: { readonly rows: readonly string[] }) => <ul>{[...rows].sort().map((row) => <li key={row}>{row}</li>)}</ul>;"),
];

// Path B: model rows from the graph, the map and the base, on the stand.
export const SAMPLES_B = [
  sampleB("H6", "слово чужой единицы в имени, отданном наружу", "src/shared/log/zzSampleQuery.ts", "export const queryOfLog = (lines: readonly string[], text: string): string[] =>\n  lines.filter((line) => line.includes(text));"),
  sampleB("H7", "число без имени в доводе", "src/shared/notes/zzSampleCut.ts", "export const firstNotes = (ids: readonly string[]): string[] => ids.slice(0, 427);"),
  sampleB("H7", "число без имени в сравнении, function", "src/shared/notes/zzSampleCut.ts", "export function isLong(text: string): boolean {\n  return text.length > 427;\n}"),
  sampleB("I1", "метка чужих единиц в сравнении", "src/shared/log/zzSampleOutcome.ts", "export const outcomeLine = (outcome: string): string => (outcome === \"saved\" ? \"ok\" : \"retry\");"),
  sampleB("I5", "расчёт повторён внутри узла", "src/shared/notes/zzSampleTotals.ts", "export const grossOf = (price: number, fee: number): number => {\n  const gross = price * 1.2 + fee * 0.5;\n  return gross;\n};\nexport const totalOf = (cost: number, charge: number): number => {\n  const total = cost * 1.2 + charge * 0.5;\n  return total;\n};"),
  sampleB("I5", "строки повторены в другом месте", "src/shared/log/zzSampleQuery.ts", "import { normalizeQuery } from \"../notes/normalizeQuery\";\nimport type { Note } from \"../notes/notes\";\n\nexport const matchingLines = (notes: readonly Note[], query: string): Note[] => {\n  const wanted = normalizeQuery(query);\n  return wanted === \"\"\n    ? [...notes]\n    : notes.filter((note) => note.title.toLowerCase().includes(wanted));\n};"),
  sampleB("J10", "правка файла, до которого доходят тесты", "src/shared/notes/normalizeQuery.ts", "export const normalizeQuery = (query: string): string =>\n  query.trim().toLowerCase().replace(/\\s+/g, \" \");"),
  sampleB("J12", "новый компонент в слое компонентов", "src/components/Badge/zzSampleBadge.tsx", "export const ZzSampleBadge = ({ label }: { readonly label: string }) => <span>{label}</span>;"),
  sampleB("H8", "удаление сняло потребителя имени", "src/shared/notes/zzSample.ts", "", "строку ставит удаление, снявшее потребителя имени существующего узла; образец новым файлом её не ставит — держит тест режимов «меньше потребителей» (graph.modes.part1.test.mjs)"),
  sampleB("J9-тер", "потребитель за областью", "src/shared/notes/zzSample.ts", "", "строку ставит правка существующего узла с потребителем за областью; образец новым файлом её не ставит — держит тест режимов «потребитель за областью — строкой радиуса и вопросом о совместимости»"),
  sampleB("J11", "гарантия называет узел работы", "src/shared/notes/zzSample.ts", "", "строку ставит правка узла, названного гарантией; образец новым файлом её не ставит — держат тесты режимов «гарантия области и новая возможность — строками модели и вопросами J11 и J12» и «правка листа в единице узла гарантии затрагивает гарантию»"),
];
SAMPLES.push(...SAMPLES_B);
