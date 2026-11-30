// Разбор модуля: что он берёт и что отдаёт.
//
// Одна запись на текст модуля, и её читают все места инструмента, которым
// нужны импорты и экспорты: граф, имена взятого и отданного, поверхность,
// привязки модели свода, импорт листа стилей, переотдача целиком, константы
// настроек. Прежде каждое место держало свой образец, и расходились они без
// признака: разбор графа понимал форму, которой не понимал разбор имён.
//
// Реализаций две, запись у них одна: регулярными выражениями и компилятором
// TypeScript из пакетов проекта. Вход — текст как есть: снимать ли
// комментарии, решает зовущий, как решал и прежде.

import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { commentlessOf } from "./graph.predicates.mjs";

const NAME = /^[A-Za-z_$][\w$]*$/;

/** Строка импорта и переотдачи: `import … from "x"`, `export … from "x"`.
 * Клаузе запрещено содержать кавычку и точку с запятой: с `[\s\S]*?` разбор
 * перешагивал через импорт-побочный-эффект и склеивал его со следующей
 * строкой. Пробела за словом язык не требует: `import{a}from"b"`. */
const FROM =
  /(?:^|\n)\s*(import|export)(?![\w$])\s*([^;"']*?)\s*from\s*["']([^"']+)["']/g;
/** Импорт-побочный-эффект: ребро графа без имён. */
const BARE = /(?:^|\n)\s*import\s*["']([^"']+)["']/g;
/** Имя, объявленное экспортом в самом файле. Одна форма на оба разбора —
 * экспортов и объявлений: прежний список слов не знал `async`, `let`, `var`,
 * `declare` и `function*`, и асинхронная функция не числилась экспортом
 * вовсе — ни мёртвым, ни взятым. Пространство имён и звёздочку генератора
 * через пробел — `function *g` — не знал ни один из двух разборов. */
const OWN =
  /export\s+(?:declare\s+)?(?:async\s+)?(?:(?:const|let|var|class|abstract\s+class|interface|type|enum|namespace|module)\s+|function\s*\*?\s*)([A-Za-z_$][\w$]*)/g;
/** Экспорт разбором объекта либо массива: `export const { a } = o`. Имена —
 * привязки образца, их достаёт `bindingNamesOf`. */
const OWN_PATTERN = /export\s+(?:declare\s+)?(?:const|let|var)\s*(?=[{[])/g;
/** `export { … }` и `export type { … }` — с источником и без. */
const BRACED = /export\s*(?:type\s*)?\{([^}]*)\}/g;
/** `export { … }` без источника: отдаёт наружу своё либо взятое импортом. */
const LOCAL = /export\s*(?:type\s*)?\{([^}]*)\}(?!\s*from)/g;
/** Константа со значением, отданная наружу с начала строки: таблица
 * настроек. Имя — до его конца: без границы `LIMITx` давало константу
 * `LIMIT`; отступ и пробелы — любые. */
const CONSTANT = /^[ \t]*export\s+const\s+([A-Z][A-Z0-9_]*)(?![\w$])/gm;
/** Импорт во время работы: `import("x")` и `require("x")` с адресом
 * строкой — и со вторым доводом, `import("./x.json", { with: … })`. */
const DYNAMIC =
  /(?<![\w$.])(import|require)\s*\(\s*(["'`])([^"'`$\n]+)\2\s*(?:,[^()]*)?\)/g;
/** Импорт во время работы с адресом-шаблоном: постоянное начало до первой
 * подстановки и хвост после последней. */
const TEMPLATED =
  /(?<![\w$.])(import|require)\s*\(\s*`([^`$]*)\$\{([^`]*)`\s*(?:,[^()]*)?\)/g;
/** Импорт во время работы с адресом-значением: переменной, вызовом,
 * сложением строк. */
const VALUED = /(?<![\w$.])(import|require)\s*\(\s*(?=[A-Za-z_$(])/g;
/** Импорты во время работы в тексте, найденные образцом. Тип
 * `import("x").T` и `typeof import("x")` — не ребро исполнения: сборка его
 * стирает. Комментарии, строчные и блочные, снимает общий разбор: длина
 * текста прежняя, и смещения адресов верны. */
const dynamicOf = (src) => {
  const text = commentlessOf(src);
  const out = [];
  for (const m of text.matchAll(DYNAMIC)) {
    const call = m[1];
    const after = text.slice(m.index + m[0].length);
    if (
      call === "import" &&
      (/typeof\s*$/.test(text.slice(Math.max(0, m.index - 16), m.index)) ||
        /^\s*\.\s*[A-Za-z_$][\w$]*(?!\s*[(\w$])/.test(after))
    )
      continue;
    // Конец — за кавычкой адреса, а не за последней кавычкой вызова: во
    // втором доводе свои строки.
    out.push({
      spec: m[3],
      end: m.index + m[0].indexOf(m[2]) + m[3].length + 2,
      call,
    });
  }
  return out;
};

/** Импорты во время работы, чей адрес собран выражением: `call`,
 * постоянное начало `prefix`, постоянный хвост `suffix` и смещение довода
 * `at`. У адреса-значения начало и хвост пусты. */
const computedOf = (src) => {
  const text = commentlessOf(src);
  const out = [];
  for (const m of text.matchAll(TEMPLATED))
    out.push({
      call: m[1],
      prefix: m[2],
      suffix: m[3].slice(m[3].lastIndexOf("}") + 1),
      at: m.index + m[0].indexOf("`"),
    });
  for (const m of text.matchAll(VALUED))
    out.push({ call: m[1], prefix: "", suffix: "", at: m.index + m[0].length });
  return out.sort((x, y) => x.at - y.at);
};

/** Скобки клаузы — части по запятой, с пометкой «только тип». */
const specifiersOf = (clause) => {
  const braces = clause.match(/\{([\s\S]*)\}/);
  if (braces === null) return [];
  const out = [];
  for (const raw of braces[1].split(",")) {
    const part = raw.trim();
    if (part === "") continue;
    const typeOnly = /^type\s+/.test(part);
    const [there, here] = part.replace(/^type\s+/, "").split(/\s+as\s+/);
    out.push({ there, here: here ?? there, typeOnly });
  }
  return out;
};

/** Клауза до первой запятой — местное имя взятого по умолчанию: оно стоит
 * первым; скобки и `* as` именем не бывают. Не имя — пустая строка. */
const defaultLocalOf = (clause) => {
  const name = clause.replace(/^type\s+/, "").split(",")[0].trim();
  return NAME.test(name) ? name : "";
};

/** Части текста по разделителю вне скобок. */
const topSplit = (text, sep) => {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i += 1) {
    if ("{[(".includes(text[i])) depth += 1;
    else if ("}])".includes(text[i])) depth -= 1;
    else if (text[i] === sep && depth === 0) {
      out.push(text.slice(from, i));
      from = i + 1;
    }
  }
  return [...out, text.slice(from)];
};

/** Образец разбора с начала `src[at]` — до парной скобки. */
const patternAt = (src, at) => {
  let depth = 0;
  for (let i = at; i < src.length; i += 1) {
    if ("{[(".includes(src[i])) depth += 1;
    else if ("}])".includes(src[i]) && --depth === 0)
      return src.slice(at, i + 1);
  }
  // Образец не закрыт — файл посреди правки: хвост берётся целиком, а место
  // закрывающей скобки, которую срежет разбор, занимает пробел.
  return src.slice(at) + " ";
};

/** Привязки образца разбора: `{ a, b: c, ...d }` — `a`, `c`, `d`;
 * `[x, , y = 1]` — `x`, `y`. Значение по умолчанию отбрасывается. */
const bindingNamesOf = (pattern) =>
  topSplit(pattern.slice(1, -1), ",").flatMap((raw) => {
    // Значение по умолчанию — справа от «=», привязка у объекта — справа от
    // «:»; у элемента массива двоеточия вне скобок нет.
    const part = topSplit(
      topSplit(raw.trim().replace(/^\.\.\./, ""), "=")[0],
      ":",
    )
      .at(-1)
      .trim();
    if (part.startsWith("{") || part.startsWith("[")) return bindingNamesOf(part);
    return NAME.test(part) ? [part] : [];
  });

/** Начало строки верхнего уровня, с которого идёт следующее объявление:
 * объявление типа без точки с запятой кончается переводом строки перед ним. */
const STATEMENT_START =
  /^(?:export|import|type|interface|declare|const|let|var|function|class|enum|async|abstract|namespace|module)\b/;
/** Объявление типа верхнего уровня с начала `text[at]`: псевдоним либо
 * интерфейс, с `export` и `declare` впереди. */
const TYPE_DECLARATION =
  /^(?:export\s+)?(?:declare\s+)?(?:type\s+[A-Za-z_$][\w$]*|interface\s+[A-Za-z_$][\w$]*)/;
/** Длина строки импорта либо переотдачи одних типов с начала `rest`, иначе
 * ноль: `import type …`, `export type { … }` — с источником и без, — либо
 * скобки, где каждое имя помечено `type`. */
const typeTransferAt = (rest) => {
  const whole = /^import\s+type\b[^;"']*?from\s*["'][^"']+["']\s*;?/.exec(rest);
  if (whole !== null) return whole[0].length;
  const braced =
    /^(import|export)\s*(type\s*)?\{([^}]*)\}(\s*from\s*["'][^"']+["'])?\s*;?/.exec(
      rest,
    );
  if (braced === null || (braced[1] === "import" && braced[4] === undefined))
    return 0;
  const parts = braced[3]
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p !== "");
  return parts.length > 0 &&
    (braced[2] !== undefined || parts.every((p) => /^type\s/.test(p)))
    ? braced[0].length
    : 0;
};

/** Модуль из одних объявлений типов: каждая строка верхнего уровня —
 * псевдоним типа, интерфейс, импорт либо переотдача одних типов. Сборка
 * стирает такой модуль целиком, и тесту в нём проверять нечего. Пустой
 * модуль — не из типов. Разбор не уверен — не из типов: такой модуль
 * считается кодом, как и прежде. */
const typesOnlyOf = (src) => {
  const text = commentlessOf(src);
  let at = 0;
  let seen = 0;
  for (;;) {
    while (/\s/.test(text.charAt(at))) at += 1;
    if (at >= text.length) return seen > 0;
    const rest = text.slice(at);
    const transfer = typeTransferAt(rest);
    if (transfer > 0) {
      at += transfer;
      seen += 1;
      continue;
    }
    if (!TYPE_DECLARATION.test(rest)) return false;
    // До конца объявления: точка с запятой вне скобок либо перевод строки
    // вне скобок перед началом следующего объявления.
    let depth = 0;
    let i = at;
    for (; i < text.length; i += 1) {
      const ch = text[i];
      if ("{[(<".includes(ch)) depth += 1;
      else if ("}])>".includes(ch) && !(ch === ">" && text[i - 1] === "="))
        depth -= 1;
      else if (depth === 0 && ch === ";") {
        i += 1;
        break;
      } else if (
        depth === 0 &&
        ch === "\n" &&
        STATEMENT_START.test(text.slice(i + 1).trimStart())
      )
        break;
      if (depth < 0) return false;
    }
    at = i;
    seen += 1;
  }
};

/** Разбор текста модуля регулярными выражениями.
 *
 * `froms` — строки `import`/`export … from` по порядку: ключевое слово,
 * адрес как написан, `typeOnly` — вся строка о типах, `star` — звёздочка в
 * клаузе, `namespace` — имя после `* as`, `specifiers` — скобки: имя там,
 * имя здесь, пометка «только тип», `defaultLocal` — местное имя взятого по
 * умолчанию либо пустая строка, `end` — смещение за кавычкой адреса.
 * `bare` — импорты-побочные-эффекты: адрес и `end`. `own` — имена,
 * объявленные экспортом; `hasDefault` — есть `export default`;
 * `defaultBinding` — имя в `export default X;`; `local` — `export { … }` без
 * источника: имя здесь и имя наружу; `surface` — всё, что модуль отдаёт по
 * имени; `constants` — константы, отданные с начала строки; `dynamic` —
 * импорты во время работы: адрес, `end` и вызов — `import` либо `require`;
 * `computed` — импорты во время работы с адресом, собранным выражением;
 * `typesOnly` — модуль из одних объявлений типов. */
export const parseModuleRegex = (src) => {
  const froms = [];
  for (const m of src.matchAll(FROM)) {
    const clause = m[2];
    froms.push({
      keyword: m[1],
      spec: m[3],
      typeOnly: /^type\b/.test(clause),
      star: clause.includes("*"),
      namespace: /\*\s*as\s+([\w$]+)/.exec(clause)?.[1] ?? null,
      specifiers: specifiersOf(clause),
      defaultLocal: defaultLocalOf(clause),
      end: m.index + m[0].length,
    });
  }
  const bare = [...src.matchAll(BARE)].map((m) => ({
    spec: m[1],
    end: m.index + m[0].length,
  }));
  const own = new Set([...src.matchAll(OWN)].map((m) => m[1]));
  for (const m of src.matchAll(OWN_PATTERN))
    for (const name of bindingNamesOf(patternAt(src, m.index + m[0].length)))
      own.add(name);
  const hasDefault = /export\s+default\s/.test(src);
  const defaultBinding =
    /export\s+default\s+([A-Za-z_$][\w$]*)\s*;/.exec(src)?.[1] ?? null;
  const local = [];
  for (const m of src.matchAll(LOCAL))
    for (const raw of m[1].split(",")) {
      const part = raw.trim().replace(/^type\s+/, "");
      if (part === "") continue;
      const [here, out] = part.split(/\s+as\s+/);
      local.push({ here, out: out ?? here });
    }
  // `export type { … }` — тоже экспорт: разбор, требовавший скобку сразу за
  // словом `export`, такого типа не видел вовсе.
  const surface = new Set(own);
  if (hasDefault) surface.add("default");
  for (const m of src.matchAll(BRACED))
    for (const raw of m[1].split(",")) {
      const part = raw.trim().replace(/^type\s+/, "");
      const name = part.split(/\s+as\s+/).at(-1);
      if (NAME.test(name)) surface.add(name);
    }
  const constants = [...src.matchAll(CONSTANT)].map((m) => m[1]);
  return {
    froms,
    bare,
    own,
    hasDefault,
    defaultBinding,
    local,
    surface,
    constants,
    dynamic: dynamicOf(src),
    computed: computedOf(src),
    typesOnly: typesOnlyOf(src),
  };
};

/** Тот же разбор компилятором TypeScript: запись той же формы.
 *
 * Видит только строки верхнего уровня, а импорт и экспорт внутри строки,
 * шаблона и комментария — нет. `ts` — модуль компилятора, его даёт
 * `compilerAt`; `file` — имя файла: вид исходника компилятор выводит из его
 * расширения сам, и `.ts` не читает обобщение стрелочной функции разметкой. */
export const parseModuleTs = (src, ts, file = "module.tsx") => {
  const source = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, false);
  const froms = [];
  const bare = [];
  const own = new Set();
  let hasDefault = false;
  let defaultBinding = null;
  const local = [];
  const braced = [];
  const constants = [];
  const modifies = (node, kind) =>
    (ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []) : []).some(
      (m) => m.kind === kind,
    );
  const bindingNamesOfNode = (name) =>
    ts.isIdentifier(name)
      ? [name.text]
      : name.elements.flatMap((e) =>
          ts.isOmittedExpression(e) ? [] : bindingNamesOfNode(e.name),
        );
  const specifiersOfNode = (elements) =>
    elements.map((e) => ({
      there: (e.propertyName ?? e.name).text,
      here: e.name.text,
      typeOnly: e.isTypeOnly,
    }));
  for (const st of source.statements) {
    if (ts.isImportDeclaration(st)) {
      const spec = st.moduleSpecifier.text;
      const end = st.moduleSpecifier.end;
      const clause = st.importClause;
      if (clause === undefined) {
        bare.push({ spec, end });
        continue;
      }
      const bindings = clause.namedBindings;
      const namespace =
        bindings !== undefined && ts.isNamespaceImport(bindings)
          ? bindings.name.text
          : null;
      froms.push({
        keyword: "import",
        spec,
        typeOnly: clause.isTypeOnly,
        star: namespace !== null,
        namespace,
        specifiers:
          bindings !== undefined && ts.isNamedImports(bindings)
            ? specifiersOfNode(bindings.elements)
            : [],
        defaultLocal: clause.name?.text ?? "",
        end,
      });
      continue;
    }
    if (ts.isExportDeclaration(st)) {
      const exported = st.exportClause;
      const named =
        exported !== undefined && ts.isNamedExports(exported)
          ? exported.elements
          : [];
      for (const e of named) braced.push(e.name.text);
      if (st.moduleSpecifier === undefined) {
        for (const e of named)
          local.push({ here: (e.propertyName ?? e.name).text, out: e.name.text });
        continue;
      }
      froms.push({
        keyword: "export",
        spec: st.moduleSpecifier.text,
        typeOnly: st.isTypeOnly,
        star: exported === undefined || ts.isNamespaceExport(exported),
        namespace:
          exported !== undefined && ts.isNamespaceExport(exported)
            ? exported.name.text
            : null,
        specifiers: specifiersOfNode(named),
        defaultLocal: "",
        end: st.moduleSpecifier.end,
      });
      continue;
    }
    if (ts.isExportAssignment(st)) {
      if (st.isExportEquals) continue;
      hasDefault = true;
      if (ts.isIdentifier(st.expression)) defaultBinding = st.expression.text;
      continue;
    }
    if (!modifies(st, ts.SyntaxKind.ExportKeyword)) continue;
    if (modifies(st, ts.SyntaxKind.DefaultKeyword)) {
      hasDefault = true;
      continue;
    }
    if (ts.isVariableStatement(st)) {
      const constant =
        (st.declarationList.flags & ts.NodeFlags.Const) !== 0 &&
        !modifies(st, ts.SyntaxKind.DeclareKeyword);
      for (const d of st.declarationList.declarations) {
        for (const name of bindingNamesOfNode(d.name)) own.add(name);
        if (
          constant &&
          ts.isIdentifier(d.name) &&
          /^[A-Z][A-Z0-9_]*$/.test(d.name.text)
        )
          constants.push(d.name.text);
      }
      continue;
    }
    if (
      (ts.isFunctionDeclaration(st) ||
        ts.isClassDeclaration(st) ||
        ts.isInterfaceDeclaration(st) ||
        ts.isTypeAliasDeclaration(st) ||
        ts.isEnumDeclaration(st) ||
        ts.isModuleDeclaration(st)) &&
      st.name !== undefined &&
      ts.isIdentifier(st.name)
    )
      own.add(st.name.text);
  }
  const surface = new Set(own);
  if (hasDefault) surface.add("default");
  for (const name of braced) surface.add(name);
  // Импорт во время работы — вызов на любой глубине, а не строка верхнего
  // уровня. Тип `import("x").T` — узел типа, а не вызов, и сюда не попадает.
  const dynamic = [];
  const computed = [];
  const visit = (node) => {
    // Второй довод — настройки импорта, `{ with: … }`: адрес — первый.
    if (ts.isCallExpression(node) && node.arguments.length > 0) {
      const arg = node.arguments[0];
      const call =
        node.expression.kind === ts.SyntaxKind.ImportKeyword
          ? "import"
          : ts.isIdentifier(node.expression) &&
              node.expression.text === "require"
            ? "require"
            : null;
      if (call !== null && (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg))) {
        if (!arg.text.includes("\n")) dynamic.push({ spec: arg.text, end: arg.end, call });
      } else if (call !== null)
        computed.push({
          call,
          prefix: ts.isTemplateExpression(arg) ? arg.head.text : "",
          suffix: ts.isTemplateExpression(arg) ? arg.templateSpans[arg.templateSpans.length - 1].literal.text : "",
          at: arg.getStart(source),
        });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  // Из одних типов: псевдоним, интерфейс, импорт и переотдача, где о типах
  // вся строка либо каждое имя в скобках.
  const typeOnlyNames = (elements) =>
    elements.length > 0 && elements.every((e) => e.isTypeOnly);
  const typesOnly =
    source.statements.length > 0 &&
    source.statements.every(
      (st) =>
        ts.isInterfaceDeclaration(st) ||
        ts.isTypeAliasDeclaration(st) ||
        (ts.isImportDeclaration(st) &&
          st.importClause !== undefined &&
          (st.importClause.isTypeOnly ||
            (st.importClause.name === undefined &&
              st.importClause.namedBindings !== undefined &&
              ts.isNamedImports(st.importClause.namedBindings) &&
              typeOnlyNames(st.importClause.namedBindings.elements)))) ||
        (ts.isExportDeclaration(st) &&
          (st.isTypeOnly ||
            (st.exportClause !== undefined &&
              ts.isNamedExports(st.exportClause) &&
              typeOnlyNames(st.exportClause.elements)))),
    );
  return {
    froms,
    bare,
    own,
    hasDefault,
    defaultBinding,
    local,
    surface,
    constants,
    dynamic,
    computed,
    typesOnly,
  };
};

/** Компилятор TypeScript из пакетов проекта, корень которого `repoRoot`;
 * пакета нет — `null`. Пакет проекта лежит в `node_modules` его папки либо
 * выше по дереву; найденный по `NODE_PATH` — глобальная установка, которой
 * проект не объявлял, и она не в счёт. */
export const compilerAt = (repoRoot) => {
  // Пакет ищется по пути, а не по разрешённому адресу: пакет, поставленный
  // ссылкой, разрешается в чужую папку, и песочница пробы, связывающая
  // пакеты проекта, молча разбирала код регулярными выражениями. Найдено
  // прогоном проб.
  for (let dir = path.resolve(repoRoot); ; dir = path.dirname(dir)) {
    const ts = compilerOf(
      path.join(dir, "node_modules", "typescript", "package.json"),
    );
    if (ts !== null) return ts;
    if (path.dirname(dir) === dir) return null;
  }
};

/** Компилятор пакета, чей манифест `manifest`; манифеста нет либо кода при
 * нём нет — `null`. Манифест без кода пакетом не является: песочница
 * фальсификации держит одни манифесты и лежит внутри проекта, и поиск идёт
 * выше — к его пакетам. */
const compilerOf = (manifest) => {
  if (!existsSync(manifest)) return null;
  try {
    return createRequire(manifest)("typescript");
  } catch (e) {
    if (e?.code === "MODULE_NOT_FOUND") return null;
    throw e;
  }
};

/** Разбор регулярными выражениями — запасной и для тех, кому графа не надо. */
export const regexParser = {
  name: "регулярные выражения",
  parse: (src) => parseModuleRegex(src),
};

/** Разбор для проекта с корнем `repoRoot`: компилятором, когда он есть
 * среди пакетов проекта, иначе регулярными выражениями. `name` — какой
 * выбран, `parse(src, file)` — сам разбор. */
export const parserFor = (repoRoot) => {
  const ts = compilerAt(repoRoot);
  return ts === null
    ? regexParser
    : {
        name: "компилятор TypeScript " + ts.version,
        parse: (src, file) => parseModuleTs(src, ts, file),
      };
};

const PRINT_WIDTH = 80;
const QUOTED_TAIL = /["']([^"']+)["'];?\s*$/;
const NAMED_IMPORT = /^import\s+(type\s+)?\{([^}]*)\}\s+from\s+["']([^"']+)["'];?$/;
const isPackage = (spec) => !spec.startsWith(".") && !spec.startsWith("/");

/** Импорты в шапке модуля: строки начала и конца, адрес, текст одной
 * строкой. Шапка кончается на первой строке, которая не импорт, не пустая и
 * не комментарий. */
const importHeadOf = (lines) => {
  const found = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (line === "" || line.startsWith("//")) {
      i += 1;
      continue;
    }
    if (line.startsWith("/*")) {
      while (i < lines.length && !lines[i].includes("*/")) i += 1;
      i += 1;
      continue;
    }
    if (!/^import\b/.test(line)) break;
    let end = i;
    while (end < lines.length - 1 && !QUOTED_TAIL.test(lines[end])) end += 1;
    const flat = lines.slice(i, end + 1).join(" ").replace(/\s+/g, " ").trim();
    found.push({ start: i, end, flat, spec: QUOTED_TAIL.exec(lines[end])?.[1] ?? "" });
    i = end + 1;
  }
  return found;
};

const namedOf = (flat) => {
  const m = NAMED_IMPORT.exec(flat);
  if (m === null) return null;
  const names = m[2].split(",").map((n) => n.trim()).filter(Boolean);
  return { typeOnly: m[1] !== undefined, names, spec: m[3] };
};

const printedNamed = ({ typeOnly, names, spec }) => {
  const head = "import " + (typeOnly ? "type " : "");
  const line = head + "{ " + names.join(", ") + ' } from "' + spec + '";';
  return line.length <= PRINT_WIDTH
    ? [line]
    : [head + "{", ...names.map((n) => "  " + n + ","), '} from "' + spec + '";'];
};

/** Текст модуля с добавленными строками импорта, поставленными так, как их
 * поставил бы человек: имена — в импорт того же модуля, если он есть; пакет
 * — за последним пакетом, а без пакетов — первым, отделённый пустой строкой
 * от адресов проекта; адрес проекта — за последним импортом; в модуле без
 * импортов — наверх, с пустой строкой перед кодом. Слитый импорт шире
 * строки печатается по имени на строку, как его печатает форматтер. */
export const withImportsAdded = (src, imports) => {
  const eol = src.includes("\r\n") ? "\r\n" : "\n";
  let lines = src.split(/\r?\n/);
  for (const one of imports) {
    const head = importHeadOf(lines);
    const added = namedOf(one.trim());
    const same =
      added === null
        ? undefined
        : head.find((h) => {
            const n = namedOf(h.flat);
            return n !== null && n.spec === added.spec && n.typeOnly === added.typeOnly;
          });
    if (same !== undefined) {
      const was = namedOf(same.flat);
      const bare = (n) => n.replace(/^type\s+/, "");
      const have = new Set(was.names.map(bare));
      const names = [...was.names, ...added.names.filter((n) => !have.has(bare(n)))];
      lines = [
        ...lines.slice(0, same.start),
        ...printedNamed({ ...was, names }),
        ...lines.slice(same.end + 1),
      ];
      continue;
    }
    if (head.some((h) => h.flat === one.trim())) continue;
    const spec = QUOTED_TAIL.exec(one)?.[1] ?? "";
    if (head.length === 0) {
      lines = [one, ...(lines[0] === "" ? [] : [""]), ...lines];
      continue;
    }
    const packages = head.filter((h) => isPackage(h.spec));
    if (isPackage(spec) && packages.length > 0) {
      const at = packages.at(-1).end + 1;
      lines = [...lines.slice(0, at), one, ...lines.slice(at)];
    } else if (isPackage(spec)) {
      const at = head[0].start;
      lines = [...lines.slice(0, at), one, "", ...lines.slice(at)];
    } else {
      const at = head.at(-1).end + 1;
      lines = [...lines.slice(0, at), one, ...lines.slice(at)];
    }
  }
  return lines.join(eol);
};
