// Groups surviving mutants of a Stryker JSON report by enclosing top-level
// declaration and mutator; prints counts and, with a name filter, the mutants.
import fs from "node:fs";

const [report, source, filter] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(report, "utf8"));
const lines = fs.readFileSync(source, "utf8").split("\n");
const owner = (n) => {
  for (let k = n - 1; k >= 0; k -= 1) {
    const m = /^(?:export\s+)?(?:const|let|function\*?|async function)\s+([\w$]+)/.exec(lines[k]);
    if (m) return m[1];
  }
  return "?";
};
const totals = {};
const groups = new Map();
for (const f of Object.values(r.files))
  for (const m of f.mutants) {
    totals[m.status] = (totals[m.status] ?? 0) + 1;
    if (m.status !== "Survived" && m.status !== "NoCoverage") continue;
    const who = owner(m.location.start.line);
    const key = `${who}\t${m.mutatorName}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  }
console.log(JSON.stringify(totals));
const rows = [...groups].sort((a, b) => b[1].length - a[1].length);
if (!filter) {
  const byOwner = new Map();
  for (const [k, ms] of rows) {
    const o = k.split("\t")[0];
    byOwner.set(o, (byOwner.get(o) ?? 0) + ms.length);
  }
  for (const [o, n] of [...byOwner].sort((a, b) => b[1] - a[1])) console.log(n, o);
} else
  for (const [k, ms] of rows)
    if (k.startsWith(filter + "\t"))
      for (const m of ms)
        console.log(
          `${m.location.start.line}:${m.location.start.column} ${m.mutatorName} ${m.status} => ${JSON.stringify(m.replacement).slice(0, 140)}`,
        );
