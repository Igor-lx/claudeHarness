p = '/home/user/claudeHarness/.claude/tools/graph.predicates.mjs'
s = open(p, encoding='utf-8').read()


def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


# Loop body without braces: one statement up to its semicolon.
helper = '''/** Тело цикла после закрывающей скобки заголовка `q`: блок в фигурных
 * скобках либо один оператор до точки с запятой своего уровня — цикл без
 * скобок форматтер оставляет как есть, и прежде его тело не читалось вовсе.
 * Перебор форм `2026-11-30`. */
const loopBodyOf = (bare, q) => {
  let b = q + 1;
  while (/\\s/.test(bare[b] ?? "")) b += 1;
  if (bare[b] === "{") {
    const e = closeOf(bare, b);
    return e > b ? [b, e] : null;
  }
  let depth = 0;
  for (let e = b; e < bare.length; e += 1) {
    const c = bare[e];
    if (c === "(" || c === "[" || c === "{") depth += 1;
    else if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) return e > b ? [b, e] : null;
      depth -= 1;
      if (depth === 0 && c === "}") return [b, e + 1];
    } else if (depth === 0 && c === ";") return [b, e];
  }
  return null;
};
const codeSignalsOf = (file, text, own) => {'''
rep('const codeSignalsOf = (file, text, own) => {', helper)

rep('''  each(/\\b(?:for|while)\\s*\\(/g, bare, (m) => {
    const q = closeOf(bare, m.index + m[0].length - 1);
    if (q < 0) return;
    const b = bare.indexOf("{", q);
    if (b < 0 || bare.slice(q + 1, b).trim() !== "") return;
    const e = closeOf(bare, b);
    if (e > b && /\\bawait\\b/.test(bare.slice(b, e))) at("пакет", m.index, "await в цикле");
  });''', '''  each(/\\b(?:for|while)\\s*\\(/g, bare, (m) => {
    const q = closeOf(bare, m.index + m[0].length - 1);
    const body = q < 0 ? null : loopBodyOf(bare, q);
    if (body !== null && /\\bawait\\b/.test(bare.slice(...body))) at("пакет", m.index, "await в цикле");
  });''')
rep('''  each(/\\b(?:for|while)\\s*\\(/g, bare, (m) => {
    const q = closeOf(bare, m.index + m[0].length - 1);
    if (q < 0) return;
    const b = bare.indexOf("{", q);
    if (b < 0 || bare.slice(q + 1, b).trim() !== "") return;
    const e = closeOf(bare, b);
    if (e > b) loops.push([b, e]);
  });''', '''  each(/\\b(?:for|while)\\s*\\(/g, bare, (m) => {
    const q = closeOf(bare, m.index + m[0].length - 1);
    const body = q < 0 ? null : loopBodyOf(bare, q);
    if (body !== null) loops.push(body);
  });''')

# F3: an expression body broken before a dot runs on
rep('''    const end = bare[s] === "{" ? closeOf(bare, s) : bare.indexOf(NEWLINE, s);
    if (end < 0) return;
    const body = bare.slice(s, end);''', '''    // Тело-выражение кончается переводом строки, за которым не продолжение
    // цепочки: форматтер переносит `a\\n  .b` и тело на этом не кончается.
    let end = bare[s] === "{" ? closeOf(bare, s) : bare.indexOf(NEWLINE, s);
    while (bare[s] !== "{" && end >= 0 && /^\\s*\\??\\./.test(bare.slice(end + 1, end + 40)))
      end = bare.indexOf(NEWLINE, end + 1);
    if (end < 0) end = bare.length;
    const body = bare.slice(s, end);''')
open(p, 'w', encoding='utf-8').write(s)
print("ok")

s = open(p, encoding='utf-8').read()
rep('''    const inputs = new Set(
      topLevelParts(one.params, 0)
        .map((part) => /^\\s*([A-Za-z_$][\\w$]*)\\s*(?:[?:=]|$)/.exec(part.text)?.[1])
        .filter((name) => name !== undefined),
    );
    // Команда — ожидание отдельным оператором: ответ, взятый присваиванием,
    // — запрос, а не повтор операции.''', '''    // Вход — и имя параметра, и поле входа, разобранного на поля: компонент
    // берёт команду из входа `{ onSave }`. Перебор форм `2026-11-30`.
    const inputs = new Set(
      topLevelParts(one.params, 0).flatMap((part) => {
        const name = /^\\s*([A-Za-z_$][\\w$]*)\\s*(?:[?:=]|$)/.exec(part.text)?.[1];
        if (name !== undefined) return [name];
        const fields = /^\\s*\\{([^}]*)\\}/.exec(part.text)?.[1] ?? "";
        return fields
          .split(",")
          .map((x) => /^\\s*(?:\\.\\.\\.)?\\s*([A-Za-z_$][\\w$]*)/.exec(x.split(":").at(-1).split("=")[0])?.[1])
          .filter((x) => x !== undefined);
      }),
    );
    // Команда — ожидание отдельным оператором либо вызов, отброшенный `void`,
    // в том числе телом стрелки обработчика: ответ, взятый присваиванием,
    // — запрос, а не повтор операции.''')
rep('''    for (const m of code.matchAll(/(?:^|[;{}\\n])\\s*(await\\s+([A-Za-z_$][\\w$]*)''', '''    for (const m of code.matchAll(/(?:^|[;{}\\n]|=>)\\s*((?:await|void)\\s+([A-Za-z_$][\\w$]*)''')
open(p, 'w', encoding='utf-8').write(s)
print("ok2")
