// Inventory of the whole-bar enumeration (task 1-ter, second subject): the
// subject is computed from a bar-hold output, not written by hand - live
// criteria whose holders (third column) include "вопрос модели", minus the
// 24 criteria of the frequency list, whose enumeration is done.
// Per criterion: level, strongest support, model rows asking it
// (BAR_SIGNALS), path - A when a row's sort is set by the text signals of a
// file (signalsOf), B otherwise - and the outside-holder forms (BAR_FORMS).
// Run: node workshop/task-plank/inventory.mjs <bar-hold output> [group letters]
import { readFileSync } from "node:fs";

const [holdFile, groups] = process.argv.slice(2);
if (!holdFile) throw new Error("usage: inventory.mjs <bar-hold output> [letters]");
const predUrl = new URL("../../.claude/tools/graph.predicates.mjs", import.meta.url);
const m = await import(predUrl);
const done = new Set(["A1","A1-бис","A6-бис","A9-тер","A10","C4","C7","C9","C10","C13","E2","E6","E11","G1","J6","J13","K1","K2","K4","L3","L5","M1","M5","P4"]);

const rows = [];
for (const line of readFileSync(holdFile, "utf8").split("\n")) {
  const cells = line.split("|").map((c) => c.trim());
  if (cells.length < 7 || !/^[A-U]\d/.test(cells[1])) continue;
  rows.push({ id: cells[1], level: cells[2], holders: cells[3], support: cells[4], outside: cells[5] });
}
const want = rows.filter((r) => r.holders.includes("вопрос модели") && !done.has(r.id));

// Sorts the text signals emit: names passed to the hit helpers inside the
// text-signal functions (commentSignals .. testSignalsOf).
const text = readFileSync(predUrl, "utf8");
const from = text.indexOf("const commentSignals = ");
const upto = text.indexOf("export const signalsOf = ");
const textSorts = new Set();
for (const g of text.slice(from, upto).matchAll(/(?:\b(?:at|line)\(|sort: )"([^"]+)"/g)) textSorts.add(g[1]);

const pick = groups ? new Set(groups.split("")) : null;
const count = { A: 0, B: 0, forms: 0, byGroup: {} };
for (const r of want) {
  const letter = r.id[0];
  if (pick && !pick.has(letter)) continue;
  const asks = m.BAR_SIGNALS.filter((s) => s.ids.includes(r.id));
  const pathA = asks.some((s) => textSorts.has(s.sort));
  const raw = m.BAR_FORMS[r.id] ?? [];
  const forms = (Array.isArray(raw) ? raw : []).map((f) => (typeof f === "string" ? f : f.form ?? JSON.stringify(f)));
  count[pathA ? "A" : "B"] += 1;
  count.forms += forms.length;
  const g = (count.byGroup[letter] ??= { n: 0, A: 0, B: 0, forms: 0 });
  g.n += 1; g[pathA ? "A" : "B"] += 1; g.forms += forms.length;
  console.log(`## ${r.id} (${r.level}; ${r.support}; путь ${pathA ? "А" : "Б"}) — ${asks.map((s) => s.sort + (s.mark ? "/" + [s.mark].flat().join(",") : "") + (s.scope ? "@" + s.scope : "")).join("; ")}`);
  forms.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
}
console.log(`subject ${want.length}; path A ${count.A}; path B ${count.B}; forms ${count.forms}`);
for (const [k, v] of Object.entries(count.byGroup)) console.log(`  ${k}: ${v.n} (А ${v.A}, Б ${v.B}), forms ${v.forms}`);
