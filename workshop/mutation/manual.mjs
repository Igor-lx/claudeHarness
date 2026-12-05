// Applies each surviving mutant of a Stryker report to the source by hand and
// runs the two test files; records which ones the tests kill.
// Usage: node manual.mjs <report> <seat> <out> [full] [only-ids-file]
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [report, seat, out, mode, onlyFile] = process.argv.slice(2);
const target = path.join(seat, ".claude/tools/graph.predicates.mjs");
const orig = fs.readFileSync(target, "utf8");
const starts = [0];
for (let i = 0; i < orig.length; i += 1) if (orig[i] === "\n") starts.push(i + 1);
const shift = Number(process.env.SHIFT ?? 0);
const offset = (p) => starts[p.line - 1 + shift] + p.column - 1;
const only = onlyFile ? new Set(JSON.parse(fs.readFileSync(onlyFile, "utf8"))) : null;
const r = JSON.parse(fs.readFileSync(report, "utf8"));
const list = Object.values(r.files)
  .flatMap((f) => f.mutants)
  .filter((m) => only ? only.has(m.id) : m.status === "Survived" || m.status === "NoCoverage");
const args = ["vitest", "run", "--config", "vitest.plain.config.mjs", "--reporter=dot", "--bail=1"];
if (mode !== "full")
  args.push("-t", "^(?!.*(снятие любой альтернативы роняет самопроверку|каждое семя кода проходит форматтер)).*$");
const results = [];
const clean = spawnSync("npx", args, { cwd: seat, encoding: "utf8", timeout: 600_000 });
if (clean.status !== 0) throw new Error("control run without a mutant failed:\n" + clean.stdout.slice(-2000) + clean.stderr.slice(-2000));
try {
  for (const m of list) {
    const a = offset(m.location.start);
    const b = offset(m.location.end);
    fs.writeFileSync(target, orig.slice(0, a) + m.replacement + orig.slice(b));
    const run = spawnSync("npx", args, { cwd: seat, encoding: "utf8", timeout: 600_000 });
    results.push({ id: m.id, line: m.location.start.line, mutator: m.mutatorName, status: m.status, killed: run.status !== 0, replacement: m.replacement });
    fs.writeFileSync(out, JSON.stringify(results));
  }
} finally {
  fs.writeFileSync(target, orig);
}
console.log(`checked ${results.length}, killed ${results.filter((x) => x.killed).length}`);
