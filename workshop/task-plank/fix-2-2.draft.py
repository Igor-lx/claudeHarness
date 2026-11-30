p = '/home/user/claudeHarness/.claude/tools/graph.predicates.mjs'
s = open(p, encoding='utf-8').read()


def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


# C2: place of a guard and a write - the innermost function, not the top-level statement
rep('''const unguardedWritesOf = (bare) => {
  const spanOf = topSpansOf(bare);
  const guarded = new Map();
  for (const m of bare.matchAll(
    /([\\w$]+)\\s*\\??\\.\\s*(?:includes|some|indexOf)\\s*\\(/g,
  )) {
    if (!guarded.has(m[1])) guarded.set(m[1], new Set());
    guarded.get(m[1]).add(spanOf(m.index));
  }''', '''/** Тела функций текста: `[от, до]` — у стрелки с телом-выражением до
 * запятой либо точки с запятой своего уровня. Метод без `function` и
 * стрелки сюда не попадает: его место — объявление верхнего уровня. */
const functionRangesOf = (bare) => {
  const out = [];
  for (const m of bare.matchAll(/=>\\s*|\\bfunction\\b[^{;]*\\{/g)) {
    let from = m.index + m[0].length;
    let to;
    if (m[0].startsWith("function")) to = closeOf(bare, (from -= 1));
    else if (bare[from] === "{") to = closeOf(bare, from);
    else {
      let depth = 0;
      for (to = from; to < bare.length; to += 1) {
        const c = bare[to];
        if (c === "(" || c === "[" || c === "{") depth += 1;
        else if (c === ")" || c === "]" || c === "}") {
          if (depth === 0) break;
          depth -= 1;
        } else if (depth === 0 && (c === "," || c === ";")) break;
      }
    }
    if (to > from) out.push([from, to]);
  }
  return out;
};
/** Место записи и проверки — самая внутренняя функция вокруг, а без неё —
 * объявление верхнего уровня. Прежде местом было только объявление, и две
 * функции в теле одного хука считались одним путём: проверка в одной
 * прикрывала запись без проверки в другой. Перебор форм `2026-11-30`. */
const placesOf = (bare) => {
  const spanOf = topSpansOf(bare);
  const ranges = functionRangesOf(bare);
  return (i) => {
    let best = null;
    for (const r of ranges) if (r[0] <= i && i <= r[1] && (best === null || r[0] > best[0])) best = r;
    if (best !== null) return best;
    const from = spanOf(i);
    return [from, topSpanEnd(bare, from)];
  };
};
const unguardedWritesOf = (bare) => {
  const spanOf = topSpansOf(bare);
  const placeOf = placesOf(bare);
  const guarded = new Map();
  for (const m of bare.matchAll(
    /([\\w$]+)\\s*\\??\\.\\s*(?:includes|some|indexOf)\\s*\\(/g,
  )) {
    if (!guarded.has(m[1])) guarded.set(m[1], []);
    guarded.get(m[1]).push(placeOf(m.index));
  }''')
rep('''      const s = spanOf(m.index);
      if (spans.has(s) || seen.has(s)) continue;
      if (/\\bnew\\s+Set\\s*\\(/.test(bare.slice(s, topSpanEnd(bare, s)))) continue;
      seen.add(s);''', '''      const s = spanOf(m.index);
      const place = placeOf(m.index)[0];
      if (spans.some(([from, to]) => from <= m.index && m.index <= to) || seen.has(place)) continue;
      if (/\\bnew\\s+Set\\s*\\(/.test(bare.slice(s, topSpanEnd(bare, s)))) continue;
      seen.add(place);''')

# C3: a key written by a compound assignment grows the container too
rep('''"\\\\s*(?:\\\\.\\\\s*(?:set|add|push|unshift)\\\\s*\\\\(|\\\\[[^\\\\]]+\\\\]\\\\s*=(?!=))").test(bare);''',
    '''"\\\\s*(?:\\\\.\\\\s*(?:set|add|push|unshift)\\\\s*\\\\(|\\\\[[^\\\\]]+\\\\]\\\\s*(?:[-+*/%]|\\\\*\\\\*|\\\\?\\\\?|\\\\|\\\\||&&)?=(?![=>]))").test(bare);''')

# C6: a method accumulates in a field by a container method or by a self-referencing assignment
rep('''  each(/\\bthis\\s*\\.\\s*([\\w$]+)\\s*(?:\\+\\+|--|\\+=|-=)/g, bare, (m) => at("поле класса", m.index, m[1]));''',
    '''  // Копят и методом контейнера, и присваиванием, которое читает то же поле.
  each(
    /\\bthis\\s*\\.\\s*([\\w$]+)\\s*(?:\\+\\+|--|[-+*/%]=|\\?\\?=|\\.\\s*(?:push|unshift|splice|set|add)\\s*\\(|=(?![=>])[^;\\n]*\\bthis\\s*\\.\\s*\\1\\b)/g,
    bare,
    (m) => at("поле класса", m.index, m[1]),
  );''')

# C12: a statement broken before a dot is one statement
rep('''    const statements = inner
      .split(/[;\\n]/)''', '''    const statements = inner
      .replace(/\\n\\s*(?=\\??\\.)/g, "")
      .split(/[;\\n]/)''')
open(p, 'w', encoding='utf-8').write(s)
print("ok")
