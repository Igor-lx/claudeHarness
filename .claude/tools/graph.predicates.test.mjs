import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { compilerAt } from "./graph.parse.mjs";
import * as vocabulary from "./graph.predicates.mjs";

const {
  PREDICATE_CASES,
  classifyRun,
  cutFromSeed,
  falsifyStepVerdict,
  falsifyTraceLine,
  idleReportOf,
  openFindingNames,
  withFalsifyTrace,
  recipeEditOf,
  inComment,
  historyCutNote,
  printedIsRed,
  sectionsOf,
  verifyBriefOf,
  selfCheck,
} = vocabulary;

/** Перевод строки — тот же, которым инструмент разбирает свой вывод. */
const NEWLINE = String.fromCharCode(10);

/** Предикаты области — выводятся из самого модуля, а не перечисляются здесь.
 * Признак: экспортированная функция от ОДНОГО аргумента. `selfCheck` берёт
 * ноль, `inComment` — два, и оба отсеиваются сами. Списком это стояло руками, и
 * список был ложью формы «зелёное молчание»: предикат, добавленный без единого
 * случая, проходил 33 теста из 33 — проверено подсадкой. Обещание «таблица
 * покрывает каждый предикат» держалось вниманием ровно до первого добавления. */
const PREDICATE_NAMES = Object.entries(vocabulary)
  .filter(([, value]) => typeof value === "function" && value.length === 1)
  .map(([name]) => name);

/**
 * Набор на словарь области инструмента.
 *
 * Инструмент — единственная часть обвязки, которая держит все остальные, и до
 * этого файла его не держало ничто: `0` экспортов, обход репозитория при
 * импорте, и потому ни одной точки, куда можно было бы войти тестом. Три
 * дефекта подряд нашлись только потому, что проба случайно посмотрела именно
 * туда, — и все три жили в одном месте: в решении «к какому файлу относится
 * этот вопрос».
 *
 * Таблица случаев живёт **в самом словаре**, а не здесь, и её же гоняет
 * самопроверка инструмента на каждом вызове. Два списка разошлись бы молча:
 * обе стороны были бы зелёными, просто про разное.
 */

describe("словарь области", () => {
  // Та же таблица, что гоняет сам инструмент. Здесь она даёт читаемый отчёт:
  // самопроверка умеет только отказаться работать.
  it.each(PREDICATE_CASES)("%s(%s) === %s", (name, input, want) => {
    expect(PREDICATE_NAMES, `${name} — не предикат области`).toContain(name);
    expect(vocabulary[name](input)).toBe(want);
  });

  // Строку модели о списке читают по образцу: сводка признаков его не печатает.
  // Шаг 6.1 прогона `2026-11-14`.
  it("список, сложенный циклом, назван образцом push", () => {
    const text = "export const L = ({ lines }) => {\n  const rows = [];\n  for (const line of lines) rows.push(<li key={line}>{line}</li>);\n  return <ul>{rows}</ul>;\n};";
    const hits = vocabulary.signalsOf("src/a.tsx", text, { kind: "код", own: new Set() });
    const lists = hits.filter((h) => h.sort === "список");
    expect(lists.filter((h) => h.mark !== "без пустого").map((h) => h.sample)).toEqual(["push"]);
    // Ветки на пустой перечень нет — строка `E11` встаёт и у списка циклом.
    expect(lists.filter((h) => h.mark === "без пустого").map((h) => h.line)).toEqual([3]);
  });

  // Образец строки модели — то, что сессия читает о месте: сводка признаков
  // его не печатает, и мутант, сузивший образец, выживал (`замыкание.1в`).
  it.each([
    ["src/a.ts", "export const w = (): number => window. innerWidth;", "раскладка", ["window. innerWidth"]],
    ["src/a.ts", 'export const h = "50.25vh";', "раскладка", ["50.25vh"]],
    ["src/a.ts", "/* stylelint-disable-next-line color-no-hex */\nexport const k = 1;", "исключение", ["stylelint-disable-next-line"]],
    [
      "src/a.ts",
      "export const key = import.meta.env.VITE_SECRET_NAME;\nexport const other = process.env.REACT_APP_SECRET_NAME;",
      "секрет",
      ["import.meta.env.VITE_SECRET_NAME", "process.env.REACT_APP_SECRET_NAME"],
    ],
    ["src/a.ts", 'export const find = (): unknown => document.querySelector <HTMLElement>("p");', "документ", ["document.querySelector"]],
    ["src/a.ts", 'type Mode = "list" | "grid";\nexport const f = (mode: Mode) => mode;', "режим", ['mode Mode = "list" "grid"']],
    ["src/a.ts", "export const k = (x: number): void => {\n  console.log(x);\n};", "журнал", ["console.log"]],
  ])("образец строки модели целиком: %s %j", (file, text, sort, samples) => {
    const hits = vocabulary.signalsOf(file, text, { kind: "код", own: new Set() });
    expect(hits.filter((h) => h.sort === sort).map((h) => h.sample)).toEqual(samples);
  });

  // Ряд решёток снимает все решётки начала строки, а не одну: иначе знак
  // считался словом. Таблица случаев зовёт предикат одним доводом и решётки не
  // доставала (`замыкание.1в`).
  it("ряд решёток считает слова без решёток", () => {
    expect(vocabulary.commentRunsOf("## two words", true)).toBe("line:1:2:1");
  });

  // Регулярное выражение и форматтер на каждом шаге обхода — строка `G6`;
  // вне обхода строки нет. Свод `свод.2-3.1`, промах `G6`.
  it("регулярное выражение и форматтер в обходе названы аллокацией, вне обхода — нет", () => {
    const text =
      "const once = new RegExp(\"x\");\n" +
      "export const pick = (heads: string[], q: string) =>\n" +
      "  heads.filter((h) => new RegExp(q, \"i\").test(h)).map((h) => new Intl.NumberFormat(\"en\").format(h.length) + RegExp(q).source);\n";
    const hits = vocabulary.signalsOf("src/a.ts", text, { kind: "код", own: new Set() });
    expect(hits.filter((h) => h.sort === "аллокация").map((h) => h.sample)).toEqual([
      "new RegExp в обходе",
      "new Intl.NumberFormat в обходе",
      "RegExp в обходе",
    ]);
  });

  // Тип в клетке модели: черта союза — косой, иначе строка распалась бы
  // по графам таблицы. Замыкание запуска `2026-11-19`, выживший мутант.
  it("пустота в типе значения названа типом с косой вместо черты", () => {
    const text = "export const titles = new Map<string, string | undefined>();\n";
    const hits = vocabulary.signalsOf("src/a.ts", text, { kind: "код", own: new Set() });
    expect(hits.filter((h) => h.sort === "пустота").map((h) => h.sample)).toEqual([
      "Map<string, string / undefined>",
    ]);
  });

  // Отсутствие записи, подменённое пустым умолчанием, — та же пустота без
  // пустоты в типе: «не загружено» и «пусто» отдаются одним значением.
  // Промах свода задачи 1-бис `537` `K4`.
  it("пустое умолчание на поиске названо пустотой, умолчание не на поиске — нет", () => {
    const text =
      "export const tags = (cache: ReadonlyMap<string, readonly string[]>, id: string) => cache.get(id) ?? [];\n" +
      "export const title = (byId: Record<string, string>, id: string) => byId[id] || \"\";\n" +
      "export const items = (list?: string[]) => list ?? [];\n";
    const hits = vocabulary.signalsOf("src/a.ts", text, { kind: "код", own: new Set() });
    expect(hits.filter((h) => h.sort === "пустота").map((h) => [h.line, h.mark])).toEqual([
      [1, "умолчание"],
      [2, "умолчание"],
    ]);
  });

  // Команда, которая ждёт работу, пришедшую входом, без признака «уже идёт»:
  // второй вызов до ответа первого повторяет операцию. Промах свода задачи
  // 1-бис `551` `L3`. Метод записи входа (`api.put`) — тоже команда: перебор
  // форм задачи 1-тер мастерской; метод чтения (`file.text()`) — запрос.
  it("ожидание команды из входа без признака полёта названо полётом, метод записи входа — тоже; признак полёта — нет", () => {
    const text =
      "export const addOnSubmit =\n" +
      "  (post: (t: string) => Promise<void>, append: (t: string) => void) =>\n" +
      "  async (text: string): Promise<void> => {\n" +
      "    await post(text);\n" +
      "    append(text);\n" +
      "  };\n" +
      "export async function save(api: { put: (t: string) => Promise<void> }, t: string) {\n" +
      "  await api.put(t);\n" +
      "}\n" +
      "export async function guarded(send: () => Promise<void>, state: { pending: boolean }) {\n" +
      "  if (state.pending) return;\n" +
      "  await send();\n" +
      "}\n";
    const hits = vocabulary.signalsOf("src/a.ts", text, { kind: "код", own: new Set() });
    expect(hits.filter((h) => h.sort === "полёт").map((h) => [h.line, h.sample]).sort((x, y) => x[0] - y[0])).toEqual([
      [4, "await post("],
      [8, "await api.put("],
    ]);
  });

  // Сеттер, отданный обработчику промиса ссылкой, пишет в состояние так же,
  // как вызванный по месту. Свод второго захода задачи 1-бис, `583` `C9`.
  it("сеттер ссылкой в обработчике промиса — запись: гонка и шаги встают; ссылка не на сеттер — нет", () => {
    const text =
      "export const useTitle = (client: { fetchTitle: (id: string) => Promise<string> }, id: string) => {\n" +
      "  const [title, setTitle] = useState(\"\");\n" +
      "  useEffect(() => {\n" +
      "    void client.fetchTitle(id).then(setTitle);\n" +
      "  }, [client, id]);\n" +
      "  return title;\n" +
      "};\n";
    const hits = vocabulary.signalsOf("src/a.ts", text, { kind: "код", own: new Set() });
    expect(hits.filter((h) => h.sort === "гонка").map((h) => [h.line, h.mark])).toEqual([
      [4, "без отмены"],
    ]);
    const steps =
      "export function remember(push: (t: string) => Promise<void>, setFailed: (e: unknown) => void, t: string) {\n" +
      "  localStorage.setItem(\"last\", t);\n" +
      "  push(t).catch(setFailed);\n" +
      "}\n";
    const stepHits = vocabulary.signalsOf("src/b.ts", steps, { kind: "код", own: new Set() });
    expect(stepHits.filter((h) => h.sort === "шаги").map((h) => h.line)).toEqual([1]);
    const answers =
      "export function reload(load: () => Promise<string[]>, setRows: (r: string[]) => void): number {\n" +
      "  void load().then(setRows);\n" +
      "  return 1;\n" +
      "}\n";
    const answerHits = vocabulary.signalsOf("src/d.ts", answers, { kind: "код", own: new Set() });
    expect(answerHits.filter((h) => h.sort === "команда").map((h) => h.line)).toEqual([1]);
    const plain =
      "export const useLater = (load: () => Promise<string>, report: (t: string) => void) => {\n" +
      "  useEffect(() => {\n" +
      "    void load().then(report).catch(setupFailed);\n" +
      "  }, [load, report]);\n" +
      "};\n";
    const plainHits = vocabulary.signalsOf("src/c.ts", plain, { kind: "код", own: new Set() });
    expect(plainHits.filter((h) => h.sort === "гонка")).toEqual([]);
  });

  // Поле без подписи не видит линт: правило подписи судит элемент `label`, а
  // не поле. Свод второго захода задачи 1-бис, `600` `P4`.
  it("поле ввода без подписи названо доступностью без имени; поле с подписью, `id`, внутри `label` и скрытое — нет", () => {
    const text =
      "export const Row = ({ done, toggle, title, setTitle }) => (\n" +
      "  <li>\n" +
      "    <input type=\"checkbox\" checked={done} onChange={toggle} />\n" +
      "    <input aria-label={title} value={title} onChange={(event) => { setTitle(event.target.value); }} />\n" +
      "    <input id=\"title\" value={title} />\n" +
      "    <label>\n" +
      "      <input type=\"checkbox\" checked={done} />\n" +
      "    </label>\n" +
      "    <input type=\"hidden\" value={title} />\n" +
      "    <textarea value={title} onChange={(event) => { setTitle(event.target.value); }} />\n" +
      "    <select value={title}><option>one</option></select>\n" +
      "  </li>\n" +
      ");\n";
    const hits = vocabulary.signalsOf("src/a.tsx", text, { kind: "код", own: new Set() });
    expect(
      hits.filter((h) => h.sort === "доступность" && h.mark === "без имени").map((h) => [h.line, h.sample]),
    ).toEqual([
      [3, "input"],
      [10, "textarea"],
      [11, "select"],
    ]);
  });

  // Поиск пропускается и внутри `sh -c` и `eval`: исключение идёт вглубь.
  // Работник ревью `процесс.3` прочёл код `cat`.
  it("чтение файла кода оболочкой названо командой, поиск — нет", () => {
    const isCode = (w) => w.endsWith(".ts");
    expect(vocabulary.codeReadByShell("cat src/a.ts", isCode)).toBe("cat");
    expect(vocabulary.codeReadByShell("sh -c 'head src/a.ts'", isCode)).toBe("head");
    expect(vocabulary.codeReadByShell("eval sed -n 1p src/a.ts", isCode)).toBe("sed");
    for (const fine of ["grep x src/a.ts", "sh -c 'rg x src/a.ts'", "eval egrep x src/a.ts", "cat notes.md", "ls src/a.ts"])
      expect(vocabulary.codeReadByShell(fine, isCode), fine).toBe("");
  });

  // Признак текста под именем вида, который заводит сама модель, делит с
  // ним вопросы. Перепроверка `свод.5` задачи 1-бис: `повтор`.
  it("ни один признак текста не носит имени вида, который заводит модель", () => {
    const emitted = new Set(
      PREDICATE_CASES.filter(([name]) => name === "signalsSummary").flatMap(([, input]) => {
        const at = input.indexOf("\n");
        return vocabulary
          .signalsOf(input.slice(0, at), input.slice(at + 1), { kind: "код", own: new Set() })
          .map((h) => h.sort);
      }),
    );
    expect(emitted.has("полёт")).toBe(true);
    expect(vocabulary.MODEL_QUESTION_SORTS.filter((sort) => emitted.has(sort))).toEqual([]);
  });

  it("самопроверка не находит расхождений", () => {
    expect(selfCheck()).toEqual([]);
  });

  it("таблица покрывает каждый предикат области", () => {
    const covered = new Set(PREDICATE_CASES.map(([name]) => name));
    expect(
      PREDICATE_NAMES.length,
      "предикатов не найдено вовсе",
    ).toBeGreaterThan(0);
    for (const name of PREDICATE_NAMES) {
      expect(covered.has(name), `${name} без единого случая`).toBe(true);
    }
  });

  // Различение, а не совпадение: у каждого случая в таблице обязаны быть обе
  // стороны. Список только из `true` зелен и на предикате, который всегда
  // говорит «да».
  //
  // Сторона считается по РОДУ функции, и родов три.
  //
  // У предиката-ВОПРОСА это «да» и «нет».
  //
  // У функции, ПРЕОБРАЗУЮЩЕЙ вход, — «изменила» и «оставила как было»: список
  // из одних изменённых зелен и на функции, которая режет всё подряд, а
  // список из одних нетронутых — на функции, которая не делает ничего.
  //
  // У функции-ПРИГОВОРА — «нашла» и «не нашла»: вход отображается в название
  // дыры либо в пустую строку. Приговор не равен входу никогда, и под
  // правилом преобразования у него выходила одна сторона при обеих в
  // таблице. Род этот не мелочь: список из одних «чисто» зелен на функции,
  // которая молчит всегда, — то есть ровно на сломанной.
  //
  // Прежде требовалось ровно два разных ответа, и род не различался. Первая
  // же преобразующая функция словаря уронила тест пятью разными строками —
  // при том, что обе её стороны в таблице были.
  it("у каждого случая в таблице есть обе стороны", () => {
    const sides = new Map();
    for (const [name, input, want] of PREDICATE_CASES) {
      const seen = sides.get(name) ?? new Set();
      seen.add(
        typeof want === "boolean" ? want : want === "" ? false : input !== want,
      );
      sides.set(name, seen);
    }
    for (const [name, seen] of sides) {
      expect(seen.size, `${name} проверен только одной стороной`).toBe(2);
    }
  });
});

/**
 * Форму от причины отделяет первое тире записи, и матрица `bar-hold` печатает
 * то, что до него. Тире внутри формы срезало её посреди фразы, а остаток
 * уходил в причину: у `K1`, `K2`, `A14`, `A6-бис`, `I5`, `C2`, `E3`, `T1`
 * (перебор форм задачи 1-тер). Признак — слово причины после второго тире.
 */
it("форму от причины отделяет первое тире записи", () => {
  const cut = [];
  for (const [id, raw] of Object.entries(vocabulary.BAR_FORMS))
    for (const one of Array.isArray(raw) ? raw : []) {
      const why = String(one).slice(String(one).indexOf(" — ") + 3).replace(/«[^»]*»/g, "");
      if (/\s—\s(?:признак|образ|сверк|правил|модел|индекс|повтор ищут|проверку)/.test(why))
        cut.push(id + ": " + String(one).slice(0, 60));
    }
  expect(cut).toEqual([]);
});

/**
 * Каждая альтернатива образца словаря держится случаем: снятая, она роняет
 * самопроверку. Случаи держали одну-две формы признака из многих, и форма,
 * выпавшая правкой, уходила без красного — замерено прогоном проб: `650`
 * альтернатив из `805` снимались молча, среди них образец, не узнававший
 * кириллическую пометку ограничения вовсе. Альтернатива, которую не ловит ни
 * один случай, либо получает случай, либо мёртвая и снимается.
 *
 * Образцы, собранные из строк, сюда не попадают: их альтернативы держат
 * случаи предикатов, которые их собирают. `inComment` — двух доводов, и его
 * держат тесты ниже.
 */
describe("каждая альтернатива образца в словаре держится случаем", () => {
  it("снятие любой альтернативы роняет самопроверку", async () => {
    const toolDir = path.dirname(fileURLToPath(import.meta.url));
    const ts = compilerAt(path.join(toolDir, "..", ".."));
    expect(ts, "без компилятора образцы не найти").not.toBe(null);
    const name = "graph.predicates.mjs";
    const src = fs.readFileSync(path.join(toolDir, name), "utf8");
    const file = ts.createSourceFile(
      name,
      src,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.JS,
    );
    const exempt = file.statements
      .filter(
        (st) =>
          ts.isVariableStatement(st) &&
          st.declarationList.declarations.some(
            (d) => d.name.getText(file) === "inComment",
          ),
      )
      .map((st) => [st.getStart(file), st.end]);
    // Спаны альтернатив в каждой группе тела, включая внешнюю.
    const groupsOf = (body) => {
      const out = [];
      const stack = [{ start: 0, bars: [] }];
      for (let k = 0; k < body.length; k += 1) {
        const ch = body[k];
        if (ch === "\\") k += 1;
        else if (ch === "[") {
          for (k += 1; k < body.length && body[k] !== "]"; k += 1)
            if (body[k] === "\\") k += 1;
        } else if (ch === "(") {
          const lead = /^\?(?:[:=!]|<[=!]|<[A-Za-z_$][\w$]*>)/.exec(
            body.slice(k + 1),
          );
          stack.push({ start: k + 1 + (lead?.[0].length ?? 0), bars: [] });
        } else if (ch === ")") {
          const g = stack.pop();
          if (g.bars.length > 0) out.push({ ...g, end: k });
        } else if (ch === "|") stack[stack.length - 1].bars.push(k);
      }
      if (stack[0].bars.length > 0) out.push({ ...stack[0], end: body.length });
      return out;
    };
    const mutants = [];
    const visit = (node) => {
      if (
        node.kind === ts.SyntaxKind.RegularExpressionLiteral &&
        !exempt.some(([a, b]) => node.getStart(file) >= a && node.end <= b)
      ) {
        const text = node.getText(file);
        const close = text.lastIndexOf("/");
        const body = text.slice(1, close);
        for (const g of groupsOf(body)) {
          const cuts = [g.start, ...g.bars.map((b) => b + 1)];
          const ends = [...g.bars, g.end];
          for (let k = 0; k < cuts.length; k += 1) {
            const [a, b] =
              k === 0 ? [cuts[0], cuts[1]] : [ends[k - 1], ends[k]];
            mutants.push({
              where:
                file.getLineAndCharacterOfPosition(node.getStart(file)).line +
                1,
              alternative: body.slice(cuts[k], ends[k]),
              text:
                src.slice(0, node.getStart(file)) +
                "/" +
                body.slice(0, a) +
                body.slice(b) +
                text.slice(close) +
                src.slice(node.end),
            });
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(file);
    expect(
      mutants.length,
      "образцов с альтернативами не нашлось",
    ).toBeGreaterThan(500);
    const box = fs.mkdtempSync(path.join(os.tmpdir(), "formy-"));
    try {
      mutants.forEach((one, k) => {
        fs.mkdirSync(path.join(box, "m" + k));
        fs.writeFileSync(path.join(box, "m" + k, name), one.text);
      });
      // Мутант — свежий модуль, а модуль процесс не выгружает: пачка на
      // процесс держит память в пределах, процессы идут по ядрам.
      const worker = path.join(box, "worker.mjs");
      // Адрес модуля — ссылкой на файл: голый путь Windows импорт не берёт,
      // и каждый мутант читался бы убитым.
      fs.writeFileSync(
        worker,
        "import { pathToFileURL } from 'node:url';\n" +
          "const out = [];\n" +
          "for (const d of process.argv.slice(2)) {\n" +
          "  try { out.push((await import(pathToFileURL(d + '/" +
          name +
          "').href)).selfCheck().length); }\n" +
          "  catch { out.push(-1); }\n" +
          "}\n" +
          "console.log(JSON.stringify(out));\n",
      );
      const BATCH = 60;
      const batches = [];
      for (let k = 0; k < mutants.length; k += BATCH)
        batches.push(
          mutants
            .slice(k, k + BATCH)
            .map((_, j) => path.join(box, "m" + (k + j))),
        );
      const runBatch = (dirs) =>
        new Promise((done, fail) => {
          const child = spawn(process.execPath, [worker, ...dirs], {
            stdio: ["ignore", "pipe", "inherit"],
          });
          let said = "";
          child.stdout.on("data", (x) => (said += x));
          child.on("error", fail);
          child.on("close", () => done(JSON.parse(said.trim() || "[]")));
        });
      // Контроль: исходный модуль через тот же путь грузится и проходит
      // самопроверку. Без него сломанный исполнитель убивал бы каждого.
      fs.mkdirSync(path.join(box, "control"));
      fs.writeFileSync(path.join(box, "control", name), src);
      expect(await runBatch([path.join(box, "control")])).toEqual([0]);
      const counts = [];
      const lanes = Math.max(1, Math.min(4, os.cpus().length));
      for (let k = 0; k < batches.length; k += lanes)
        for (const one of await Promise.all(
          batches.slice(k, k + lanes).map(runBatch),
        ))
          counts.push(...one);
      expect(counts.length).toBe(mutants.length);
      const survivors = mutants
        .filter((_, k) => counts[k] === 0)
        .map((one) => one.where + ": −" + one.alternative);
      expect(survivors).toEqual([]);
    } finally {
      fs.rmSync(box, { recursive: true, force: true });
    }
  }, 600000);
});

/**
 * Держатель «линт» — словарь «критерий → правила» — обещает, что цепочка
 * краснеет на нарушении. Это правда, только пока семя конфига линта включает
 * каждое названное правило ошибкой: предупреждение цепочку не роняет, а
 * правило с опечаткой в имени не включено вовсе. Тест читает семя тем же
 * линтом, которым его гоняет проект, и потому идёт только там, где линт
 * поставлен, — в посадке.
 */
describe("держатель «линт» и семя конфига линта", () => {
  const seed = fileURLToPath(new URL("../seat/templates/eslint.config.mjs", import.meta.url));
  const severity = (value) => {
    const raw = Array.isArray(value) ? value[0] : value;
    return { off: 0, warn: 1, error: 2 }[raw] ?? raw;
  };
  const rulesOf = async (file) => {
    const { ESLint } = await import("eslint");
    const lint = new ESLint({ cwd: process.cwd(), overrideConfigFile: seed });
    const config = await lint.calculateConfigForFile(file);
    return Object.fromEntries(
      Object.entries(config.rules ?? {}).map(([rule, value]) => [rule, severity(value)]),
    );
  };
  const named = [...new Set(Object.values(vocabulary.BAR_LINT).flat())].sort();

  it("каждое правило держателя включено ошибкой в исходниках", async () => {
    const rules = await rulesOf("src/zz/probe.tsx");
    const weak = named.filter((rule) => rules[rule] !== 2);
    expect(weak, "правила держателя, которые семя не включает ошибкой").toEqual([]);
  }, 180000);

  it("в тестовых файлах выключены ровно объявленные правила держателя", async () => {
    const rules = await rulesOf("src/zz/tests/probe.test.tsx");
    const off = named.filter((rule) => rules[rule] === 0);
    expect(off).toEqual([...vocabulary.BAR_LINT_OFF_IN_TESTS].sort());
    const weak = named.filter(
      (rule) => !vocabulary.BAR_LINT_OFF_IN_TESTS.has(rule) && rules[rule] !== 2,
    );
    expect(weak, "правила держателя, ослабленные в тестах без объявления").toEqual([]);
  }, 180000);
});

/**
 * Семя кода приезжает отформатированным: иначе звено формата нового проекта
 * краснеет до первой собственной строки. Сверка «Семена приезжают
 * отформатированными» видит в проекте одни семена с суффиксом отложенного, а
 * прочие, пока они лежат на полке, форматтер проекта не видит: папку обвязки
 * проект из него исключает. Тест читает каждое семя тем форматтером, которым
 * его гоняет проект, и с настройками семени, и потому идёт только там, где
 * форматтер поставлен, — в посадке. Найдено прогоном звеньев стенда: семя
 * настройки инструмента держало две строки шире поля.
 */
describe("семена кода приезжают отформатированными", () => {
  // Что форматтер проекта разбирает по расширению, кроме прозы: её проект
  // из форматтера исключает.
  const FORMATTED = /\.(?:[cm]?[jt]sx?|json|css|scss|less|html)$/;
  it("каждое семя кода проходит форматтер с настройками семени", async () => {
    const prettier = await import("prettier");
    const shelf = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
    const map = JSON.parse(fs.readFileSync(path.join(shelf, "seat", "map.json"), "utf8"));
    // Семя, которое ложится в папку обвязки, форматтер проекта не видит и там.
    const seeds = [...(map.copy ?? []), ...(map.onSubject ?? []), ...(map.onTransition ?? [])]
      .filter((e) => !e.to.startsWith(".claude/") && FORMATTED.test(e.to))
      .map((e) => e.from);
    expect(seeds.length, "семян кода в карте не нашлось").toBeGreaterThan(3);
    const rough = [];
    for (const from of seeds) {
      const at = path.join(shelf, from);
      const filepath = at.replace(/\.seed$/, "");
      const options = (await prettier.resolveConfig(filepath)) ?? {};
      if (!(await prettier.check(fs.readFileSync(at, "utf8"), { ...options, filepath })))
        rough.push(from);
    }
    expect(rough, "семена, которые форматтер проекта переписал бы").toEqual([]);
  }, 180000);
});

/**
 * Обращение к имени, которого нет, роняет ветку только у того, кто в неё
 * попал: правка, снявшая местное выражение, оставила второе обращение к нему,
 * и режимы `levels` и `bar` падали на любом проекте с единицей переноса.
 * Модули инструмента читаются линтом посадки одним правилом.
 */
describe("код инструмента", () => {
  it("каждое имя, на которое ссылается модуль инструмента, объявлено", async () => {
    const { ESLint } = await import("eslint");
    const { default: globals } = await import("globals");
    const lint = new ESLint({
      cwd: path.dirname(fileURLToPath(import.meta.url)),
      overrideConfigFile: true,
      overrideConfig: {
        languageOptions: { ecmaVersion: "latest", sourceType: "module", globals: globals.node },
        rules: { "no-undef": "error" },
      },
    });
    const results = await lint.lintFiles(["*.mjs"]);
    expect(results.map((r) => path.basename(r.filePath))).toContain("graph.mjs");
    const undeclared = results.flatMap((r) =>
      r.messages.map((m) => path.basename(r.filePath) + ":" + m.line + ": " + m.message),
    );
    expect(undeclared).toEqual([]);
  }, 180000);
});

describe("inComment", () => {
  // Своя группа: предикат берёт не путь, а строку и позицию, и таблицей путей
  // его не выразить.
  it("видит хвост строчного комментария", () => {
    const line = "const a = 1; // имя";
    expect(inComment(line, line.indexOf("имя"))).toBe(true);
  });

  it("не считает комментарием код перед ним", () => {
    const line = "const a = 1; // имя";
    expect(inComment(line, line.indexOf("const"))).toBe(false);
  });

  it("видит строку блочного комментария и её продолжение", () => {
    expect(inComment("  /* имя", 5)).toBe(true);
    expect(inComment("   * имя", 5)).toBe(true);
  });

  it("не считает комментарием обычный код", () => {
    const line = 'export const NAME = "x";';
    expect(inComment(line, line.indexOf("NAME"))).toBe(false);
  });
});

describe("sectionsOf", () => {
  // Разбор вывода прогона. Находкой считается строка с отступом в четыре
  // пробела — той же формой, какой их печатают все сверки; счётная строка в
  // два пробела находкой не является и попасть в множество не должна.
  const run = [
    "=== Первая ===",
    "  проверено: 3, ведут в никуда: 1",
    "    файл.md: путь/в/никуда",
    "=== Вторая ===",
    "  расхождений: 0",
    "",
  ].join(NEWLINE);

  it("собирает секции и их строки находок", () => {
    const got = sectionsOf(run, NEWLINE);
    expect([...got.keys()]).toEqual(["Первая", "Вторая"]);
    expect([...got.get("Первая")]).toEqual(["    файл.md: путь/в/никуда"]);
    expect(got.get("Вторая").size).toBe(0);
  });

  it("не считает находкой счётную строку в два пробела", () => {
    const got = sectionsOf(run, NEWLINE);
    for (const red of got.values())
      for (const line of red) expect(line.startsWith("    ")).toBe(true);
  });
});

describe("verifyBriefOf", () => {
  // Короткий вывод сверки: находки и предупреждения целиком, ослепшие — по
  // имени, зелёные — счётом.
  const WARN = "прогон не роняет";
  const lines = [
    "──────────────",
    "=== Красная ===",
    "  осмотрено файлов: 3",
    "    src/a.ts — не так",
    "=== Зелёная ===",
    "  осмотрено файлов: 3",
    "  нарушений: 0",
    "=== Слепая ===",
    "  осмотрено пометок: 0",
    "=== Версии (предупреждение, прогон не роняет) ===",
    "    npm ниже проверенной",
  ];
  const out = verifyBriefOf(lines, WARN);

  it("держит всё до первой секции и каждую секцию с находкой целиком", () => {
    expect(out.slice(0, 4)).toEqual(lines.slice(0, 4));
    expect(out).toContain("=== Версии (предупреждение, прогон не роняет) ===");
    expect(out).toContain("    npm ниже проверенной");
  });

  it("зелёную секцию не печатает, ослепшую называет по имени, всё считает", () => {
    expect(out).not.toContain("=== Зелёная ===");
    expect(out).toContain("  осмотрено ноль: Слепая");
    expect(out.at(-1)).toBe(
      "  сверок: 4, с находками: 1, с предупреждением: 1, зелёных не показано: 2 — полный вывод: `graph.mjs verify --full`",
    );
  });

  it("смягчённую секцию печатает и считает отдельно от красных", () => {
    const got = verifyBriefOf(lines, WARN, new Set(["Красная"]));
    expect(got).toContain("    src/a.ts — не так");
    expect(got.at(-1)).toBe(
      "  сверок: 4, с находками: 0, с предупреждением: 1, держит посадка либо шаг перехода: 1, зелёных не показано: 2 — полный вывод: `graph.mjs verify --full`",
    );
  });

  // Пропуск по истории в мелкой копии уходил вместе с зелёной секцией:
  // конвейер, берущий репозиторий мелким клоном, его не видел.
  it("строку пропуска мелкой копии из зелёной секции печатает под её именем", () => {
    const cut = historyCutNote("своды по истории не сверены", "abcdef0123456789");
    expect(cut).toBe(
      "не сверено в мелкой копии: коммита abcdef012345 в ней нет — своды по истории не сверены; полная история: `git fetch --unshallow`",
    );
    expect(historyCutNote("починки не счесть", null)).toContain("не сверено в мелкой копии: истории глубже вершины в ней нет — починки не счесть");
    const got = verifyBriefOf(
      ["=== Зелёная ===", "  осмотрено коммитов: 0", "  " + cut, "=== Ещё ===", "  нарушений: 0"],
      WARN,
    );
    expect(got.slice(0, 2)).toEqual(["=== Зелёная ===", "  " + cut]);
    expect(got).not.toContain("=== Ещё ===");
    expect(printedIsRed(got, WARN, new Set())).toBe(false);
    expect(got.at(-1)).toContain("зелёных не показано: 2");
  });

  // Баннер телом зелёной секции уходил вместе с ней: `npm run check` молчал,
  // что посадка не закончена.
  it("баннер телом зелёной секции печатает со всем, что под ним, а саму секцию — нет", () => {
    const rule = "──────────────────────────────────────────────";
    const banner = [
      "",
      rule,
      "ПОСАДКА НЕ ЗАВЕРШЕНА",
      rule,
      "  Флаг посадки стоит.",
    ];
    const got = verifyBriefOf(
      [
        "=== Зелёная ===",
        "  осмотрено файлов: 3",
        ...banner,
        "=== Ещё ===",
        "  нарушений: 0",
      ],
      WARN,
    );
    expect(got.slice(0, banner.length)).toEqual(banner);
    expect(got).not.toContain("=== Зелёная ===");
    expect(got).not.toContain("  осмотрено файлов: 3");
  });
});

describe("printedIsRed", () => {
  // Вердикт прогона по напечатанному. Смягчённая секция печатает находки той
  // же формой, что и любая, — иначе рецепт фальсификации её не узнает, — и
  // прогон не роняет только она сама, а не всё, что идёт за ней.
  const WARN = "прогон не роняет";
  const none = new Set();
  const lines = [
    "=== Шаблон ===",
    "  осталось: 1",
    "    CLAUDE.md: <ИМЯ ПРОЕКТА>",
    "=== Версии (предупреждение, прогон не роняет) ===",
    "    npm выше проверенной",
    "=== Карта ===",
    "  не упомянуто: 0",
  ];

  it("краснеет на находке в обычной секции", () => {
    expect(printedIsRed(lines, WARN, none)).toBe(true);
  });

  it("не краснеет на находке предупреждения", () => {
    expect(printedIsRed(lines.slice(3), WARN, none)).toBe(false);
  });

  it("не краснеет на находке смягчённой секции", () => {
    expect(printedIsRed(lines, WARN, new Set(["Шаблон"]))).toBe(false);
  });

  it("смягчение кончается на заголовке следующей секции", () => {
    const after = [...lines, "    src/zzProbe.ts"];
    expect(printedIsRed(after, WARN, new Set(["Шаблон"]))).toBe(true);
  });

  it("строка в два пробела находкой не является", () => {
    expect(printedIsRed(["=== А ===", "  проверено: 3"], WARN, none)).toBe(
      false,
    );
  });
});

describe("recipeEditOf", () => {
  // Выведено одиннадцатой посадкой, проект F: конфиг сборщика под
  // `singleQuote`, и рецепты, написанные по семени двойными, места не находили.
  const step = { find: 'include: ["src/**/*.test.{ts,tsx}"],', replace: 'include: ["src/**/*.test.{ts,tsx}", ".claude/x"],' };

  it("дословное место правится как есть", () => {
    expect(recipeEditOf('a\n  include: ["src/**/*.test.{ts,tsx}"],\n', step)).toBe(
      'a\n  include: ["src/**/*.test.{ts,tsx}", ".claude/x"],\n',
    );
  });

  it("место в одинарных кавычках находится, и замена пишется теми же", () => {
    expect(recipeEditOf("  include: ['src/**/*.test.{ts,tsx}'],\n", step)).toBe(
      "  include: ['src/**/*.test.{ts,tsx}', '.claude/x'],\n",
    );
    expect(recipeEditOf("from 'vitest/config';", { find: 'from "vitest/config"', replace: 'from "vite"' })).toBe(
      "from 'vite';",
    );
  });

  it("места нет ни в каком написании — null; без кавычек второго поиска нет", () => {
    expect(recipeEditOf("include: [`src`],", step)).toBeNull();
    expect(recipeEditOf("| a |", { find: "| b |", replace: "| c |" })).toBeNull();
    // Знак `$` в замене — текст, а не подстановка.
    expect(recipeEditOf("x", { find: "x", replace: "$&$&" })).toBe("$&$&");
  });
});

describe("cutFromSeed", () => {
  // Выведено одиннадцатой посадкой, проект E: файл базы, из которого сняли
  // записи о каркасе по инструкции, получал совет заменить его редакцией полки.
  const seed = "# Карта\n\n<!-- КАРКАС -->\n| `src/app/App.tsx` | каркас |\n<!-- /КАРКАС -->\n\nтекст\n";

  it("только вырезано — да; концы строк и пустые строки не в счёт", () => {
    expect(cutFromSeed("# Карта\n\nтекст\n", seed)).toBe(true);
    expect(cutFromSeed("# Карта\r\nтекст\r\n", seed)).toBe(true);
    expect(cutFromSeed(seed, seed)).toBe(true);
  });

  it("своя строка либо другой порядок — нет", () => {
    expect(cutFromSeed("# Карта\n\nтекст прежней редакции\n", seed)).toBe(false);
    expect(cutFromSeed("текст\n# Карта\n", seed)).toBe(false);
  });
});

describe("idleReportOf", () => {
  // Рецепт не прогонялся по двум разным причинам, и каждая печатается своей.
  // Прежде обе выходили «предмета в этом проекте нет»: сверка раскладки,
  // молчащая при долге перехода, читалась беспредметной, и причину искали
  // чтением кода. Выведено одиннадцатой посадкой, проект F.
  it("молчащая намеренно сверка — своей секцией и со своей причиной", () => {
    const lines = idleReportOf(
      ["Отложенное семя"],
      [{ section: "Новый узел лежит по раскладке", note: "  отступление объявлено решением либо долгом перехода: раскладка проекта своя" }],
    );
    expect(lines).toContain("=== БЕЗ ПРЕДМЕТА: РЕЦЕПТ ЕСТЬ, ЛОМАТЬ НЕЧЕГО ===");
    expect(lines).toContain("  Отложенное семя — предмета в этом проекте нет");
    expect(lines).toContain("=== СВЕРКА МОЛЧИТ НАМЕРЕННО: РЕЦЕПТ НЕ ПРОГОНЯЛСЯ ===");
    expect(lines).toContain(
      "  Новый узел лежит по раскладке — отступление объявлено решением либо долгом перехода: раскладка проекта своя",
    );
    expect(lines.join(NEWLINE)).not.toMatch(/по раскладке — предмета/);
  });

  it("пустая секция не печатается вовсе", () => {
    expect(idleReportOf([], [])).toEqual([]);
    const onlyQuiet = idleReportOf([], [{ section: "А", note: "  причина" }]);
    expect(onlyQuiet.join(NEWLINE)).not.toContain("БЕЗ ПРЕДМЕТА");
    expect(idleReportOf(["А"], []).join(NEWLINE)).not.toContain("МОЛЧИТ НАМЕРЕННО");
  });

  it("сверка с несколькими рецептами названа одной строкой", () => {
    const lines = idleReportOf(["А", "Б", "А"], []);
    expect(lines.filter((l) => l.startsWith("  А — "))).toHaveLength(1);
    expect(lines).toContain("  Б — предмета в этом проекте нет");
  });

  // Сверку, которую сценарий посадки здесь не исполняет, рецепт не будит:
  // секции нет ни до поломки, ни после. Прежде такой рецепт печатался
  // «устаревшим», и посаженный проект краснел двадцатью строками
  // самопроверок обвязки. Найдено холодным прогоном `2026-11-01`.
  it("заглушённая сценарием сверка — своей секцией, одной строкой со своей причиной", () => {
    const lines = idleReportOf(["А"], [], [
      { section: "Доктрина в бюджете", why: "самопроверка обвязки" },
      { section: "Доктрина в бюджете", why: "самопроверка обвязки" },
      { section: "Звено цепочки не задвоено", why: "сверка формы стека" },
    ]);
    expect(lines).toContain("=== СВЕРКА ЗАГЛУШЕНА СЦЕНАРИЕМ ПОСАДКИ: РЕЦЕПТ НЕ ПРОГОНЯЛСЯ ===");
    expect(lines.filter((l) => l === "  Доктрина в бюджете — самопроверка обвязки")).toHaveLength(1);
    expect(lines).toContain("  Звено цепочки не задвоено — сверка формы стека");
    expect(idleReportOf(["А"], []).join(NEWLINE)).not.toContain("ЗАГЛУШЕНА");
  });

  it("каждая секция — пустая строка, заголовок, строки, итоговая строка", () => {
    expect(
      idleReportOf(["А"], [{ section: "Б", note: " причина " }], [{ section: "В", why: "почему" }]),
    ).toEqual([
      "",
      "=== БЕЗ ПРЕДМЕТА: РЕЦЕПТ ЕСТЬ, ЛОМАТЬ НЕЧЕГО ===",
      "  А — предмета в этом проекте нет",
      "  Рецепт приехал с обвязкой и здесь не на чем сработать. Заведётся предмет — сработает сам.",
      "",
      "=== СВЕРКА МОЛЧИТ НАМЕРЕННО: РЕЦЕПТ НЕ ПРОГОНЯЛСЯ ===",
      "  Б — причина",
      "  Предмет есть, а сверка в чистом прогоне назвала, почему о нём молчит. Уйдёт причина — рецепт пойдёт сам.",
      "",
      "=== СВЕРКА ЗАГЛУШЕНА СЦЕНАРИЕМ ПОСАДКИ: РЕЦЕПТ НЕ ПРОГОНЯЛСЯ ===",
      "  В — почему",
      "  Сверку здесь не исполняет сценарий посадки (`shelfOnly` и `foreignOff` карты посадки): ломать её незачем.",
    ]);
  });
});

describe("шаг перехода «Рецепты фальсификации»", () => {
  // Переход закрылся, ни разу не позвав `falsify`: шага не было, и три
  // рецепта остались без места. Выведено переходом сессией `2026-11-01`.
  const heading = "| № | Шаг | Объём | Чем проверяется |";
  const plan = [
    "## Знание",
    "",
    heading,
    "| --- | --- | --- | --- |",
    "| 3 | Рецепты фальсификации | рецептов | `graph.mjs falsify` |",
    "",
    "## Долг перехода",
  ].join(NEWLINE);
  const none = new Set();

  it("строка итога ложится под таблицей знания, а повторная — на место прежней", () => {
    const first = withFalsifyTrace(plan, falsifyTraceLine("2026-11-01", ["А", "Б"]), heading);
    const rows = first.split(NEWLINE);
    expect(rows[5]).toBe("");
    expect(rows[6]).toBe(
      "Фальсификация на этом проекте, `2026-11-01`: рецептов обвязки, не нашедших места и не перенацеленных, — `2`: «А», «Б».",
    );
    expect(rows.at(-1)).toBe("## Долг перехода");
    const second = withFalsifyTrace(first, falsifyTraceLine("2026-11-02", []), heading);
    expect(second.split(NEWLINE).filter((l) => l.startsWith("Фальсификация на этом проекте"))).toEqual([
      "Фальсификация на этом проекте, `2026-11-02`: рецептов обвязки, не нашедших места и не перенацеленных, — `0`.",
    ]);
    expect(withFalsifyTrace("без таблицы", "x", heading)).toBeNull();
    // Строка с пробелами по краям — та же строка: второй она не заводится.
    const padded = first.replace(/\nФальсификация на этом проекте([^\n]*)/, "\n  Фальсификация на этом проекте$1  ");
    expect(falsifyStepVerdict(padded, { stepOpen: false, namedOpen: none }).looked).toBe(1);
    expect(withFalsifyTrace(padded, "новая", heading).split(NEWLINE).filter((l) => l.includes("Фальсификация"))).toEqual([]);
    // Строка итога первой строкой файла заменяется на месте.
    expect(withFalsifyTrace(falsifyTraceLine("2026-11-01", []) + NEWLINE + plan, "новая", heading).split(NEWLINE)[0]).toBe("новая");
    // Шапка с пробелами в конце, шапка первой строкой, таблица в конце файла.
    expect(withFalsifyTrace(plan.replace(heading, heading + "  "), "новая", heading)).toContain(NEWLINE + "новая" + NEWLINE);
    const bare = [heading, "| --- | --- | --- | --- |", "| 3 | шаг | — | `graph.mjs falsify` |"].join(NEWLINE);
    expect(withFalsifyTrace(bare, "новая", heading)).toBe(bare + NEWLINE + NEWLINE + "новая");
    expect(withFalsifyTrace(plan.split(NEWLINE).join("\r\n"), "x", heading)).toContain("\r\n");
  });

  it("шаг открыт — ход; закрыт без строки итога — красное", () => {
    expect(falsifyStepVerdict(plan, { stepOpen: true, namedOpen: none })).toEqual({
      looked: 0,
      said: "шаг открыт: `graph.mjs falsify` на этом проекте ещё не прогонялся",
      gaps: [],
    });
    const closed = falsifyStepVerdict(plan, { stepOpen: false, namedOpen: none });
    expect(closed.said).toBeNull();
    expect(closed.gaps).toEqual([
      "шаг «Рецепты фальсификации» закрыт, а строки итога `falsify` в файле перехода нет: вернуть шаг в таблицу знания и прогнать `graph.mjs falsify`",
    ]);
  });

  it("закрыт: ноль рецептов — чисто; рецепт без места — красное, пока его сверку не назвала открытая находка", () => {
    const clean = withFalsifyTrace(plan, falsifyTraceLine("2026-11-01", []), heading);
    expect(falsifyStepVerdict(clean, { stepOpen: false, namedOpen: none })).toEqual({
      looked: 1,
      said: "шаг закрыт: прогон 2026-11-01, рецептов под свой проект не осталось",
      gaps: [],
    });
    const left = withFalsifyTrace(plan, falsifyTraceLine("2026-11-01", ["Звено цепочки не задвоено"]), heading);
    const red = falsifyStepVerdict(left, { stepOpen: false, namedOpen: none });
    expect(red.gaps).toHaveLength(1);
    expect(red.gaps[0]).toMatch(/^«Звено цепочки не задвоено» — рецепт не нашёл места и не перенацелен/);
    const named = falsifyStepVerdict(left, { stepOpen: false, namedOpen: new Set(["Звено цепочки не задвоено"]) });
    expect(named.gaps).toEqual([]);
    expect(falsifyStepVerdict(left, { stepOpen: true, namedOpen: none }).said).toBe(
      "шаг открыт: прогон 2026-11-01, не перенацелено рецептов 1",
    );
  });

  it("строка итога дважды и число, не сошедшееся с именами, — красное в любом состоянии шага", () => {
    const line = falsifyTraceLine("2026-11-01", []);
    const twice = withFalsifyTrace(plan, line, heading) + NEWLINE + line;
    expect(falsifyStepVerdict(twice, { stepOpen: true, namedOpen: none }).gaps[0]).toMatch(/стоит в файле перехода 2 раза/);
    const lying = withFalsifyTrace(plan, line.replace("— `0`", "— `3`"), heading);
    expect(falsifyStepVerdict(lying, { stepOpen: false, namedOpen: none }).gaps).toEqual([
      "строка итога `falsify` называет `3` рецептов, а имён в ней 0 — прогнать `graph.mjs falsify`, он перепишет строку",
    ]);
  });

  it("открытыми находками считаются только открытые строки реестра, имена — ёлочками в «Что найдено»", () => {
    const head = "| № | Что найдено | Где нашли | Чем закрыто | Чем держится | Состояние |";
    const registry = [
      head,
      "| --- | --- | --- | --- | --- | --- |",
      "| 1 | рецепт «Сверка А» не перенацелить | переход | | нечем | открыта |",
      "| 2 | рецепт «Сверка Б» сломан | переход | `abc123` | «Сверка Б» | закрыта |",
      "",
      "| 3 | «Сверка В» после таблицы | — | | | открыта |",
    ].join(NEWLINE);
    expect([...openFindingNames(registry, head)]).toEqual(["Сверка А"]);
    expect([...openFindingNames("нет таблицы", head)]).toEqual([]);
    // Строки, похожие на реестр, без его шапки — не реестр.
    expect([...openFindingNames(["текст", "| 1 | «Сверка Г» | — | | | открыта |"].join(NEWLINE), head)]).toEqual([]);
    // Шапка с пробелами в конце и таблица в конце файла.
    const tail = [head + "  ", "| --- | --- | --- | --- | --- | --- |", "| 4 | «Сверка Д» | — | | | открыта |"].join(NEWLINE);
    expect([...openFindingNames(tail, head)]).toEqual(["Сверка Д"]);
  });
});

describe("classifyRun", () => {
  // Исход посаженной поломки. Сравниваются СТРОКИ находок, а не флаг
  // «красная»: пока сравнивался флаг, сверка, красная ДО поломки, не могла
  // быть засчитана ни при каком исходе — то есть в живом проекте, где
  // красные сверки есть по определению, здоровая сверка выглядела сломанной.
  const at = (pairs) =>
    new Map(pairs.map(([name, lines]) => [name, new Set(lines)]));

  it("прибавившаяся строка — поймала", () => {
    const clean = at([["А", []]]);
    const after = at([["А", ["    находка"]]]);
    expect(classifyRun(clean, after, "А").how).toBe("caught");
  });

  it("сверка, КРАСНАЯ ДО ПОЛОМКИ, всё равно ловит прибавку", () => {
    const clean = at([["А", ["    старая находка"]]]);
    const after = at([["А", ["    старая находка", "    новая находка"]]]);
    expect(classifyRun(clean, after, "А").how).toBe("caught");
  });

  it("появившаяся секция — поймала", () => {
    const clean = at([]);
    const after = at([["А", []]]);
    expect(classifyRun(clean, after, "А").how).toBe("caught");
  });

  it("пропавшая секция — рецепт устарел", () => {
    const clean = at([["А", []]]);
    const after = at([]);
    expect(classifyRun(clean, after, "А").how).toBe("broken");
  });

  it("прибавилось у ДРУГОЙ сверки — поломка ушла не туда, и та названа", () => {
    const clean = at([
      ["А", []],
      ["Б", []],
    ]);
    const after = at([
      ["А", []],
      ["Б", ["    находка"]],
    ]);
    const got = classifyRun(clean, after, "А");
    expect(got.how).toBe("astray");
    expect(got.why).toContain("Б");
  });

  it("не изменилось нигде — не дошла ни до одной", () => {
    const clean = at([
      ["А", []],
      ["Б", ["    старая"]],
    ]);
    const after = at([
      ["А", []],
      ["Б", ["    старая"]],
    ]);
    expect(classifyRun(clean, after, "А").how).toBe("nowhere");
  });

  it("исчезнувшая у соседа строка поломкой не считается", () => {
    // Убыль — не прибавка. Иначе рецепт, случайно ПОЧИНИВШИЙ чужую находку,
    // числился бы ушедшим не туда, и настоящая причина осталась бы скрытой.
    const clean = at([
      ["А", []],
      ["Б", ["    старая"]],
    ]);
    const after = at([
      ["А", []],
      ["Б", []],
    ]);
    expect(classifyRun(clean, after, "А").how).toBe("nowhere");
  });
});

describe("рецепт под другим именем семени остаётся рецептом семени", () => {
  const seeded = (to) => to === "vite.config.ts";
  const projectName = (file) =>
    file === "vite.config.ts" ? "vitest.config.ts" : file;

  it("одиночный: правит имя проекта, а в семя метит по прежнему адресу", () => {
    const r = vocabulary.localiseRecipe({ file: "vite.config.ts" }, projectName);
    expect(r.file).toBe("vitest.config.ts");
    expect(vocabulary.recipeStepFromSeed(r, seeded)).toBe(true);
  });

  it("составной: шаг в семя под другим именем — тоже семя", () => {
    const r = vocabulary.localiseRecipe(
      { edits: [{ file: "src/App.tsx" }, { file: "vite.config.ts" }] },
      projectName,
    );
    expect(r.edits.map((e) => e.file)).toEqual(["src/App.tsx", "vitest.config.ts"]);
    expect(r.edits.map((e) => vocabulary.recipeStepFromSeed(e, seeded))).toEqual([
      false,
      true,
    ]);
  });

  it("файл, семенем не приезжающий, семенем и не становится", () => {
    const r = vocabulary.localiseRecipe({ file: "src/App.tsx" }, projectName);
    expect(vocabulary.recipeStepFromSeed(r, seeded)).toBe(false);
  });

  it("шаг без файла судится по папке, которую заводит", () => {
    const asked = [];
    vocabulary.recipeStepFromSeed({ mkdir: "src/zz" }, (at) => asked.push(at));
    expect(asked).toEqual(["src/zz"]);
  });
});

it("тип ответа: начало тела за ним либо -1, когда тела нет", () => {
  expect(vocabulary.afterReturnType("f(): number {}", 3)).toBe(12);
  expect(vocabulary.afterReturnType("f()", 3)).toBe(-1);
  expect(vocabulary.afterReturnType("f(): number;", 3)).toBe(-1);
  expect(vocabulary.afterReturnType("f(): number) {}", 3)).toBe(-1);
  expect(vocabulary.afterReturnType("f(): number", 3)).toBe(-1);
  // Конец объявления и непарная скобка кончают поиск, даже если тело дальше.
  expect(vocabulary.afterReturnType("f(): number; {}", 3)).toBe(-1);
  expect(vocabulary.afterReturnType("f(): number = {}", 3)).toBe(-1);
  expect(vocabulary.afterReturnType("f(): A)( x {}", 3)).toBe(-1);
  // Скобка тела только на своём уровне: тип ответа с функцией внутри.
  const nested = "f(): (() => { a: number }) {}";
  expect(vocabulary.afterReturnType(nested, 3)).toBe(nested.lastIndexOf("{"));
  const shape = "f(): { a: number; b: string } {}";
  expect(vocabulary.afterReturnType(shape, 3)).toBe(shape.lastIndexOf("{"));
  // Тип ответа читается на 400 знаков от двоеточия и не дальше.
  expect(vocabulary.afterReturnType("f(): A" + " ".repeat(396) + "{}", 3)).toBe(402);
  expect(vocabulary.afterReturnType("f(): A" + " ".repeat(397) + "{}", 3)).toBe(-1);
  expect(vocabulary.afterReturnType("f(): " + "A | ".repeat(120) + "B {}", 3)).toBe(-1);
});

describe("словари модели свода без пустых записей", () => {
  it("у каждого вида строки модели уровень из четырёх", () => {
    const sorts = new Set([...vocabulary.BAR_SIGNALS, ...vocabulary.BAR_CUTS].map((row) => row.sort));
    const levels = ["единица", "узел", "слой", "приложение"];
    expect([...sorts].filter((sort) => !levels.includes(vocabulary.MODEL_LEVEL[sort]))).toEqual([]);
  });

  it("строка вопроса спрашивает хотя бы один критерий, критерий со сверками называет хотя бы одну", () => {
    const empty = [...vocabulary.BAR_SIGNALS, ...vocabulary.BAR_CUTS].filter(
      (row) => !Array.isArray(row.ids) || row.ids.length === 0,
    );
    expect(empty.map((row) => row.sort)).toEqual([]);
    // Слова вопроса печатает свод: пустые спрашивают ни о чём.
    const mute = vocabulary.BAR_SIGNALS.filter((row) => typeof row.words !== "string" || row.words.trim() === "");
    expect(mute.map((row) => row.sort)).toEqual([]);
    const noChecks = Object.entries(vocabulary.BAR_CHECKS).filter(
      ([, checks]) => !Array.isArray(checks) || checks.length === 0 || checks.some((one) => one === ""),
    );
    expect(noChecks.map(([id]) => id)).toEqual([]);
  });

  // Решение о формах в живом словаре сверял только `bar-hold` дочерним
  // процессом, и пустая форма проходила набор этого модуля (`замыкание.1б`).
  it("решение о формах каждого критерия записано по форме", () => {
    const ids = Object.keys(vocabulary.BAR_FORMS);
    expect(ids.length).toBeGreaterThan(0);
    expect(ids.filter((id) => !/^(?:закрыто|форм: [1-9])/.test(vocabulary.barFormsOf(id)))).toEqual([]);
  });
});

describe("рецепт без предмета по своему условию не прогоняется", () => {
  // Проект: поле `layers` задано, `isolationHeading` пусто, скрипт `lint` есть,
  // звено `mutate` не живо, интерфейса нет, раздел `K` жив; лежат
  // `eslint.config.mjs`, `vite.config.ts` и отложенное `stryker.config.json.seat`.
  const at = (over = {}) => ({
    stepIdle: () => false,
    config: { layers: {}, isolationHeading: null },
    scripts: { lint: "eslint ." },
    linkLives: (name) => ["lint", "test"].includes(name),
    seatCopy: [
      { to: "vite.config.ts", onlyWith: "globals" },
      { to: "src/test-setup.ts", onlyWith: "globals" },
      { to: "index.html", onlyWhenEmpty: true },
      { to: "stryker.config.json", neededBy: "mutate" },
    ],
    seedHolds: (e) => e.to !== "src/test-setup.ts",
    hasUi: () => false,
    frameLives: () => false,
    // Как `path.join` в режиме: адрес не строкой — ошибка, а не «нет файла».
    exists: (rel) => {
      if (typeof rel !== "string") throw new TypeError("адрес не строкой");
      return ["eslint.config.mjs", "vite.config.ts", "stryker.config.json.seat", "src/a.ts"].includes(rel);
    },
    otherName: (rel) => (rel === "eslint.config.js" ? "eslint.config.mjs" : rel),
    sectionLive: (letter) => letter === "K",
    ...over,
  });
  const idle = (r, over) => vocabulary.recipeIdleByDesign({ file: "src/a.ts", ...r }, at(over));

  it("рецепт на лежащий файл без условий прогоняется; шаг, названный беспредметным, — нет", () => {
    expect(idle({})).toBe(false);
    expect(idle({}, { stepIdle: () => true })).toBe(true);
  });

  it("поле настройки: `whenNull` — пока пусто, `whenSet` — пока задано", () => {
    expect([idle({ whenNull: "isolationHeading" }), idle({ whenNull: "layers" })]).toEqual([false, true]);
    expect([idle({ whenSet: "layers" }), idle({ whenSet: "isolationHeading" })]).toEqual([false, true]);
  });

  it("скрипт и звено: без скрипта либо с неживым звеном предмета нет", () => {
    expect([idle({ whenScript: "lint" }), idle({ whenScript: "e2e" })]).toEqual([false, true]);
    expect([idle({ whenLink: ["lint"] }), idle({ whenLink: ["lint", "mutate"] })]).toEqual([false, true]);
  });

  it("условие семени: `whenSeedOn` — при выполненном, `whenSeedOff` — при невыполненном", () => {
    expect([idle({ whenSeedOn: "vite.config.ts" }), idle({ whenSeedOn: "src/test-setup.ts" })]).toEqual([
      false,
      true,
    ]);
    expect([idle({ whenSeedOff: "src/test-setup.ts" }), idle({ whenSeedOff: "vite.config.ts" })]).toEqual([
      false,
      true,
    ]);
  });

  it("интерфейс, файл под другим именем и живой раздел", () => {
    expect([idle({ whenUi: true }), idle({ whenUi: true }, { hasUi: () => true })]).toEqual([true, false]);
    expect([idle({ whenFrame: true }), idle({ whenFrame: true }, { frameLives: () => true })]).toEqual([true, false]);
    expect([idle({ whenFile: "eslint.config.js" }), idle({ whenFile: ".eslintrc.json" })]).toEqual([false, true]);
    expect([idle({ whenSectionOff: "T" }), idle({ whenSectionOff: "K" })]).toEqual([false, true]);
  });

  it("шаг в файл, которого нет: условное, каркасное, отложенное и неживое звено — без предмета", () => {
    expect(idle({ file: "src/test-setup.ts" })).toBe(true);
    expect(idle({ file: "index.html" })).toBe(true);
    const lives = { linkLives: () => true };
    expect(idle({ file: "stryker.config.json" }, lives)).toBe(true);
    expect(idle({ file: "stryker.config.json" }, { exists: () => false })).toBe(true);
    expect(idle({ file: "stryker.config.json" }, { ...lives, exists: () => false })).toBe(false);
    expect(idle({ file: "src/b.ts" })).toBe(false);
    // Файл лежит — предмет есть, каким бы ни было его семя.
    expect(idle({ file: "index.html" }, { exists: (rel) => rel === "index.html" })).toBe(false);
    expect(idle({ edits: [{ file: "src/a.ts" }, { file: "index.html" }] })).toBe(true);
    expect(idle({ edits: [{ create: { path: "x" } }] })).toBe(false);
  });

  it("шаг знания: открыт, закрыт и перехода нет — у каждого из трёх условий", () => {
    const open = () => [{ line: "| Рецепты фальсификации | открыт |" }];
    const closed = () => [];
    const none = () => null;
    const step = (r, stepsOf) => vocabulary.stepIdleOf({ ...r }, stepsOf);
    const P = "Рецепты фальсификации";
    expect([step({ whenStepOpen: P }, open), step({ whenStepOpen: P }, closed), step({ whenStepOpen: P }, none)]).toEqual([false, true, true]);
    expect([step({ whenStepClosed: P }, closed), step({ whenStepClosed: P }, open), step({ whenStepClosed: P }, none)]).toEqual([false, true, true]);
    expect([step({ unlessStepOpen: P }, closed), step({ unlessStepOpen: P }, none), step({ unlessStepOpen: P }, open)]).toEqual([false, false, true]);
    // Без образца файл перехода не читается вовсе.
    expect(step({}, () => { throw new Error("читали шаги без образца"); })).toBe(false);
  });

  // Условие рецепта, которого этот тест не проходит, решает фальсификацию
  // одной своей ветки: вторая не исполняется нигде. Держит вид: каждое поле
  // условия, которое несут рецепты, названо в тестах условий.
  it("каждое поле условия рецептов названо в тестах условий", () => {
    const here = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
    const recipes = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "falsify.json"), "utf8")).recipes;
    const keys = [...new Set(recipes.flatMap((r) => Object.keys(r)).filter((k) => /^(?:when|unless)[A-Z]/.test(k)))];
    expect(keys.length).toBeGreaterThan(10);
    expect(keys.filter((k) => !here.includes("{ " + k + ":")), "условие без теста").toEqual([]);
  });

  // Рецепт, ломающий одну сторону двусторонней сверки, держит только её:
  // вторая ветка ломается без признака, и `falsify` печатает «поймали все».
  // Сторону называет строка таблицы сверок; оговорка рядом с ней сторону
  // снимает. Выведено: шаг `процесс.4` — обратную сторону «Покрытия карты» не
  // ломал ни рецепт, ни тест.
  it("сверка, объявленная в обе стороны, держит рецепт на каждую сторону", () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const recipes = JSON.parse(fs.readFileSync(path.join(here, "falsify.json"), "utf8")).recipes;
    const rows = fs
      .readFileSync(path.join(here, "checks.md"), "utf8")
      .split("\n")
      .filter((l) => l.startsWith("| ") && !l.startsWith("| ---"));
    const SIDE = /в обе стороны|обратная сторона/gi;
    const WAIVED = /не заводится|не нужна|не проверяется|нет намеренно/;
    const twoSided = rows
      .filter((l) => [...l.matchAll(SIDE)].some((m) => !WAIVED.test(l.slice(m.index, m.index + 60))))
      .map((l) => l.split("|")[1].trim());
    expect(twoSided.length).toBeGreaterThan(15);
    const lacking = twoSided.flatMap((name) => {
      const own = recipes.filter((r) => r.section === name);
      return [
        ...(own.some((r) => r.side === undefined) ? [] : [name + " — прямая сторона без рецепта"]),
        ...(own.some((r) => r.side === "reverse") ? [] : [name + " — обратная сторона без рецепта"]),
      ];
    });
    expect(lacking).toEqual([]);
    // Пометка стороны стоит только у рецепта двусторонней сверки и только одна.
    const stray = recipes
      .filter((r) => r.side !== undefined)
      .filter((r) => r.side !== "reverse" || !twoSided.includes(r.section))
      .map((r) => r.section + " — " + String(r.side));
    expect(stray).toEqual([]);
  });
});

/**
 * Шапка правила о коде грузит правило, когда сессия открыла файл под её
 * образец, а инструмент судит код по своему перечню расширений. Два перечня
 * расходились: шапки знали `.mjs` и `.mts`, обход корпуса — нет, а `.styl`
 * знал только инструмент. Шапки сличаются с перечнем словаря. Шапка без
 * образца по расширению — правило о документах, а не о коде, и её не сличают.
 */
describe("шапки правил о коде — перечнем словаря", () => {
  // `styles.md` приходит с листом стилей, а не с кодом: его шапка — ровно
  // расширения стилей словаря.
  it("расширения в шапке каждого правила с образцом — ровно расширения кода и стилей, у styles.md — стилей", () => {
    const rules = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "rules");
    const want = [...vocabulary.CODE_EXTENSIONS, ...vocabulary.STYLE_EXTENSIONS].sort();
    const styles = [...vocabulary.STYLE_EXTENSIONS].sort();
    let headed = 0;
    for (const name of fs.readdirSync(rules).filter((n) => n.endsWith(".md"))) {
      const head = /^---\n([\s\S]*?)\n---\n/.exec(fs.readFileSync(path.join(rules, name), "utf8"));
      if (
        head === null ||
        !/^paths:/m.test(head[1]) ||
        !/"\*\*\/\*\./.test(head[1])
      )
        continue;
      headed += 1;
      const exts = [...head[1].matchAll(/"\*\*\/\*\.\{([^}]+)\}"/g)].flatMap((m) => m[1].split(","));
      expect(exts.sort(), name).toEqual(name === "styles.md" ? styles : want);
    }
    expect(headed).toBeGreaterThanOrEqual(4);
  });

  // Шапка `base-format.md` называет файлы базы поимённо, а таблица «Файлы»
  // того же файла — их состав. Файл, вписанный в таблицу без строки в шапке,
  // правило при записи в него не приносит. Карта и факты исключены намеренно:
  // их открывают на каждом входе.
  it("шапка base-format.md называет каждый файл базы своей таблицы, кроме карты и фактов", () => {
    const at = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "rules", "base-format.md");
    const text = fs.readFileSync(at, "utf8");
    const head = /^---\n([\s\S]*?)\n---\n/.exec(text)[1];
    const named = [...head.matchAll(/"\*\*\/\.context\/([^"]+)"/g)].map((m) => m[1]).sort();
    const table = [...text.matchAll(/^\| `([^`]+\.md)` \|/gm)]
      .map((m) => m[1])
      .filter((f) => f !== "00-map.md" && f !== "01-facts.md")
      .sort();
    expect(table.length).toBeGreaterThan(10);
    expect(named).toEqual(table);
  });
});

/**
 * Страница чтения лежит файлом в папке рядом с протоколом, и политика приходит
 * в контекст вместе с первой прочитанной страницей. Приносит её шапка правила:
 * без образца папки страниц в шапке страница — файл, который среда не узнаёт.
 */
describe("шапки правил называют папку страниц чтения", () => {
  // `code.md` образца не несёт: своду из него нужны два раздела, на которые
  // ссылаются тела `A16` и `H3`, и их печатает страница критерия, а целиком
  // он лежал бы в каждом обращении свода (разбор журнала пробы `2026-10-13`).
  it("quality.md и quality-scoped.md несут образец папки страниц, code.md — нет", () => {
    const rules = path.join(
      path.dirname(fileURLToPath(import.meta.url)),
      "..",
      "rules",
    );
    const pattern = '"**/' + vocabulary.BAR_PAGES_DIR + '/*.md"';
    for (const [name, carries] of [
      ["quality.md", true],
      ["quality-scoped.md", true],
      ["code.md", false],
    ]) {
      const head = /^---\n([\s\S]*?)\n---\n/.exec(
        fs.readFileSync(path.join(rules, name), "utf8"),
      );
      expect(head, name).not.toBeNull();
      if (carries) expect(head[1], name).toContain(pattern);
      else expect(head[1], name).not.toContain(pattern);
    }
  });
});

describe("расширения звеньев и линта семени — перечнем словаря", () => {
  it("звено типов читает TypeScript, звено линта — весь код, линт семени разбирает каждое расширение кода", () => {
    const shelf = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
    const map = JSON.parse(fs.readFileSync(path.join(shelf, "seat", "map.json"), "utf8"));
    const link = (name) => map.chainScripts.find((one) => one.name === name).needsFiles.slice().sort();
    expect(link("typecheck")).toEqual([...vocabulary.TS_EXTENSIONS].sort());
    expect(link("lint")).toEqual([...vocabulary.CODE_EXTENSIONS].sort());
    const lint = fs.readFileSync(path.join(shelf, "seat", "templates", "eslint.config.mjs"), "utf8");
    const linted = new Set(
      [...lint.matchAll(/"\*\*\/\*\.\{([^}]+)\}"/g)].flatMap((m) => m[1].split(",")),
    );
    expect([...linted].sort()).toEqual([...vocabulary.CODE_EXTENSIONS].sort());
  });
});

/**
 * Тела критериев по разделам политики: их печатает режим `bar-read`.
 */
describe("тела критериев политики", () => {
  const policy = [
    "## A. Границы",
    "",
    "**A4. Флаг, меняющий смысл функции, — это две функции.** (единица)",
    "Если внутри `if (flag)` разделяет тело пополам — тело и было двумя телами.",
    "",
    "**H8-бис. Абстракция стоит на устойчивом понятии.** (узел)",
    "Признак ошибки — параметр, добавленный «чтобы подошло и для второго случая».",
    "",
    "**E9. Краевое — шире, чем числа.** (единица)",
    "Проверяются и события: повторное нажатие, двойное срабатывание.",
    "",
    "## Пример в прозе",
    "",
    "**Z1. Не критерий: раздела с буквой нет.** (единица)",
  ].join(NEWLINE);

  it("тела по разделам с буквой, хвост дописан к тексту, а не к телу", () => {
    const bodies = vocabulary.policyBodiesOf(policy, (id) => (id === "A4" ? NEWLINE + "хвост" : ""));
    expect(bodies.map((b) => b.id)).toEqual(["A4", "H8-бис", "E9"]);
    expect(bodies[0].text.endsWith(NEWLINE + "хвост")).toBe(true);
    expect(bodies[0].own.endsWith("хвост")).toBe(false);
  });
});

/**
 * Кандидаты перекрёстной сверки: другие критерии того же вопроса модели на
 * месте находки — строки, чей вопрос задан и критерию находки. Строка
 * «внешнее» спрашивает `K1`, `K2`, `E3`, `D3`, `A14` и `A11`, с пометкой
 * «сеть» — ещё `K3`, `K4` и `L4`; строка «флаг» — `B1` и `A4`.
 */
describe("ссылки на строки модели после пересборки", () => {
  const to = new Map([
    ["П1", "П1"],
    ["П2", "П3"],
    ["П3", "П4"],
    ["П4", null],
  ]);
  it("номер и диапазон — по новым номерам; разорванный диапазон — списком", () => {
    expect(vocabulary.modelRefsShifted("П2 разобран; П1 тоже", to)).toEqual({
      text: "П3 разобран; П1 тоже",
      gone: false,
    });
    expect(vocabulary.modelRefsShifted("П2–П3", to).text).toBe("П3–П4");
    expect(vocabulary.modelRefsShifted("П1–П3", to).text).toBe("П1, П3, П4");
  });
  it("ссылка на исчезнувшую строку — ответ не переносится; чужой номер не трогается", () => {
    expect(vocabulary.modelRefsShifted("см. П4", to).gone).toBe(true);
    expect(vocabulary.modelRefsShifted("П9 и СвП2", to)).toEqual({
      text: "П9 и СвП2",
      gone: false,
    });
  });
});

describe("кандидаты перекрёстной сверки", () => {
  const live = (...ids) => new Set(ids);

  it("строка, спрашивающая критерий находки, даёт остальных своих — живых, по имени", () => {
    expect(
      vocabulary.crossCandidatesOf("K1", {
        rows: [{ sort: "внешнее", mark: "" }],
        live: live("K2", "E3", "A14", "B1"),
      }),
    ).toEqual(["A14", "E3", "K2"]);
  });

  it("булевы поля типа спрашивают и сочетания, и явные состояния", () => {
    expect(
      vocabulary.crossCandidatesOf("B8", {
        rows: [{ sort: "флаги", mark: "вход" }],
        live: live("C1", "C8", "B8"),
      }),
    ).toEqual(["C1", "C8"]);
  });

  it("строка, не спрашивающая критерий находки, кандидатов не даёт", () => {
    const rows = [{ sort: "флаг", mark: "" }];
    expect(vocabulary.crossCandidatesOf("B5", { rows, live: live("A4", "B1") })).toEqual([]);
    expect(vocabulary.crossCandidatesOf("B1", { rows, live: live("A4", "B1") })).toEqual(["A4"]);
  });

  // Узел, который сам ходит наружу, спрашивают и о смешении порядка шагов с
  // исполнением. Промах свода проб `2026-11-07`.
  it("обращение наружу спрашивает и разделение оркестрации с механизмом", () => {
    expect(
      vocabulary.crossCandidatesOf("A14", {
        rows: [{ sort: "внешнее", mark: "" }],
        live: live("A11", "A7-бис", "K1"),
      }),
    ).toEqual(["A11", "A7-бис", "K1"]);
  });

  // Ответ сети, заменённый пустым по проверке `ok`, без перехвата: вопрос о
  // стратегии отказа будит обращение в сеть. Промах пачки проб `2026-11-07`.
  it("обращение в сеть спрашивает и стратегию отказа", () => {
    expect(
      vocabulary.crossCandidatesOf("K4", {
        rows: [{ sort: "внешнее", mark: "сеть" }],
        live: live("K3", "L4", "E7"),
      }),
    ).toEqual(["E7", "K3", "L4"]);
  });

  // Ответ сети, отданный булевым `response.ok`: отказ сервера читается
  // законным «нет». Промах свода задачи 1-бис `625`.
  it("обращение в сеть спрашивает, чем отказ отличается от законного ответа", () => {
    const rows = [{ sort: "внешнее", mark: "сеть" }];
    expect(vocabulary.crossCandidatesOf("K4", { rows, live: live("E6", "K3") })).toEqual(["E6", "K3"]);
    expect(vocabulary.crossCandidatesOf("E6", { rows, live: live("E7", "K4") })).toEqual(["E7", "K4"]);
  });

  it("пометка строки выбирает и свой вопрос, и вопрос без пометки", () => {
    expect(
      vocabulary.crossCandidatesOf("K3", {
        rows: [{ sort: "внешнее", mark: "сеть" }],
        live: live("K1", "K4", "L4", "K5"),
      }),
    ).toEqual(["K1", "K4", "L4"]);
  });
});

/**
 * Список сверок, которые держатся пунктом долга перехода, — данные; проза
 * посадки и код сверок называют его же. Таблица фазы 3 называла две сверки из
 * пяти, и посадка не знала, чем держать три другие. Выведено: четвёртая
 * посадка в живой проект.
 */
/**
 * Ключ хранилища из вызова функции ключа. Выведено: шестая посадка в живой
 * проект — `keyFor("books")` и строка `"reading-log:books"` читались двумя
 * ключами.
 */
describe("ключ из вызова функции ключа", () => {
  const PREFIX = 'const PREFIX = "app";\n';
  it.each([
    ["функция со сложением", PREFIX + 'export function keyFor(c: string): string {\n  return PREFIX + ":" + c;\n}\n', "app:books"],
    ["стрелка с шаблонной строкой", PREFIX + "export const keyFor = (c: string) => `${PREFIX}/${c}`;\n", "app/books"],
    ["стрелка с телом", 'const keyFor = (c) => {\n  return "k-" + c;\n};\n', "k-books"],
    ["возврат без точки с запятой", 'function keyFor(c) { return "k" + c }\n', "kbooks"],
    ["литерал в одинарных кавычках", "function keyFor(c) { return 'k.' + c; }\n", "k.books"],
  ])("%s", (_, body, key) => {
    expect(vocabulary.keyFromCall(body, "keyFor", "books")).toBe(key);
  });
  it.each([
    ["вызов метода в теле", "function keyFor(c) { return c.toUpperCase(); }\n"],
    ["неизвестное имя в шаблоне", "function keyFor(c) { return `${c}:${OTHER}`; }\n"],
    ["неизвестное имя в сложении", "function keyFor(c) { return OTHER + c; }\n"],
    ["константа не строкой", "const N = 4;\nfunction keyFor(c) { return N + c; }\n"],
    ["другая функция", "function other(c) { return c; }\n"],
  ])("%s — ключа нет", (_, body) => {
    expect(vocabulary.keyFromCall(body, "keyFor", "books")).toBeNull();
  });
});

describe("сверки, держимые пунктом долга, названы везде одним списком", () => {
  const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
  const read = (rel) => fs.readFileSync(path.join(TOOL_DIR, rel), "utf8");

  it("каждую сверку списка зовёт помощник, называет таблица перехода и таблица сверок", () => {
    const tool = read("graph.mjs");
    const transition = read("../seat/transition.md");
    const checks = read("checks.md");
    const phase3 = transition.slice(transition.indexOf("## Что идёт в долг перехода"));
    expect(vocabulary.HELD_BY_DEBT_ROW.length).toBeGreaterThan(0);
    for (const name of vocabulary.HELD_BY_DEBT_ROW) {
      expect(tool, name).toContain('heldOpen("' + name + '"');
      expect(phase3, name).toContain("«" + name + "»");
      expect(checks, name).toContain("| " + name + " |");
    }
    const called = [...tool.matchAll(/heldOpen\("([^"]+)"/g)].map((m) => m[1]);
    expect([...new Set(called)].sort()).toEqual([...vocabulary.HELD_BY_DEBT_ROW].sort());
  });
});

/**
 * Смягчение неслитым семенем стоит на ключе карты посадки: ключ, которого в
 * карте нет, не смягчает ничего, и посадка краснеет без признака причины.
 */
describe("сверки, держимые неслитым семенем, стоят на семенах карты", () => {
  const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
  it("каждый ключ — семя карты посадки, каждая сверка — строка таблицы сверок", () => {
    const map = JSON.parse(
      fs.readFileSync(path.join(TOOL_DIR, "..", "seat", "map.json"), "utf8"),
    );
    const checks = fs.readFileSync(path.join(TOOL_DIR, "checks.md"), "utf8");
    const seeds = new Set(map.copy.map((e) => e.from));
    const entries = Object.entries(vocabulary.HELD_BY_WAITING_SEED);
    expect(entries.length).toBeGreaterThan(0);
    for (const [from, names] of entries) {
      expect(seeds.has(from), from).toBe(true);
      for (const name of names) expect(checks, name).toContain("| " + name + " |");
    }
  });
});

/**
 * Рецепт копии под другое имя: после подстановки имени проекта файл и копия
 * совпадали, и поломка ложилась сама на себя. Выведено: четвёртая посадка в
 * живой проект — `.node-version` вместо `.nvmrc`.
 */
describe("рецепт копии под имя проекта", () => {
  it("копия, совпавшая с файлом, встаёт под имя семени", () => {
    const named = { ".nvmrc": ".node-version" };
    const recipe = vocabulary.localiseRecipe(
      { section: "проба", file: ".nvmrc", copyTo: ".node-version" },
      (f) => named[f] ?? f,
    );
    expect(recipe).toMatchObject({ file: ".node-version", copyTo: ".nvmrc", seedFile: ".nvmrc" });
    const plain = vocabulary.localiseRecipe(
      { section: "проба", file: ".nvmrc", copyTo: ".node-version" },
      (f) => f,
    );
    expect(plain).toMatchObject({ file: ".nvmrc", copyTo: ".node-version" });
  });
});

/**
 * Карта называет, что обвязке принадлежит в смешанных папках; прочее там —
 * проектное. Имя обвязки, не названное картой, снимок перестал бы возить.
 */
describe("смешанные папки обвязки названы картой целиком", () => {
  it("каждое имя в смешанной папке полки названо картой", () => {
    const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
    const shelf = path.join(TOOL_DIR, "..");
    const map = JSON.parse(fs.readFileSync(path.join(shelf, "seat", "map.json"), "utf8"));
    const mixed = Object.entries(map.harnessInside ?? {});
    expect(mixed.length).toBeGreaterThan(0);
    for (const [dir, mine] of mixed)
      expect(fs.readdirSync(path.join(shelf, dir)).sort(), dir).toEqual([...mine].sort());
  });
});

describe("формы состояния", () => {
  // Контейнер модуля, объявленный константой, — состояние наравне с `let`:
  // каталог свода `свод.2-3.2` не числил файл с `new Map` модуля среди
  // файлов с состоянием, а признак «модульное» модели его видел.
  it("модульная переменная — `let` и контейнер `new Map`/`Set`, объявленный константой", () => {
    const { stateFormOf } = vocabulary;
    expect(stateFormOf("let count = 0;\n")).toBe("модульная переменная");
    expect(stateFormOf("const rows = new Map<string, HTMLElement>();\n")).toBe(
      "модульная переменная",
    );
    expect(stateFormOf("export const seen: Set<string> = new Set();\n")).toBe(
      "модульная переменная",
    );
    expect(stateFormOf("const cache: WeakMap<object, number> = new WeakMap();\n")).toBe(
      "модульная переменная",
    );
    // Таблица-константа и контейнер внутри функции — не состояние модуля.
    expect(stateFormOf("const LIMITS = [1, 2, 3];\n")).toBe("");
    expect(stateFormOf("export const f = () => {\n  const seen = new Set();\n};\n")).toBe("");
  });
});
