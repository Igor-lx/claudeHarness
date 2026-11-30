// Path A check of the whole-bar enumeration: each sample of a group module
// goes through signalsSummary, and the criteria its rows ask are counted by
// BAR_SIGNALS - the rule of the holders test (askedBy). Each sample is also
// checked broken before each dot, as the holders test does.
// Run: node workshop/task-plank/check.mjs <group module> [criterion]
import path from "node:path";
import { pathToFileURL } from "node:url";

const [groupFile, only] = process.argv.slice(2);
const pred = await import(new URL("../../.claude/tools/graph.predicates.mjs", import.meta.url));
const { SAMPLES } = await import(pathToFileURL(path.resolve(groupFile)));
const askedBy = (summary) => {
  const asked = new Set();
  for (const hit of summary.split(";").filter(Boolean)) {
    const body = hit.slice(hit.indexOf(":") + 1);
    const cut = body.indexOf("/");
    const sort = cut < 0 ? body : body.slice(0, cut);
    const mark = cut < 0 ? "" : body.slice(cut + 1);
    for (const one of pred.BAR_SIGNALS)
      if (one.sort === sort && (one.mark === undefined || [one.mark].flat().includes(mark)))
        for (const id of one.ids) asked.add(id);
  }
  return asked;
};
const brokenAtDots = (code) => code.replace(/([\w$)\]])\.(?=[A-Za-z_$])/g, "$1\n    .");
let red = 0, n = 0;
for (const one of SAMPLES) {
  if (one.outside !== undefined || one.path === "Б" || (only && one.criterion !== only)) continue;
  for (const [tag, code] of [["", one.code], [" (разрыв)", brokenAtDots(one.code)]]) {
    if (tag && code === one.code) continue;
    n += 1;
    const summary = pred.signalsSummary(`${one.file}\n${code}`);
    const ok = askedBy(summary).has(one.criterion);
    if (!ok) red += 1;
    if (!ok || process.env.ALL) console.log(`${ok ? "ok " : "RED"} ${one.criterion}: ${one.form}${tag} | ${summary}`);
  }
}
console.log(`samples ${n}, red ${red}`);
