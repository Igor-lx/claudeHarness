// Step перебор.4 of task 1-ter: do the planted lines of each neighbour plant
// land on a page the review reads? Each batch of neighbour plants (twelve per
// sandbox - the cover pool) is planted from the stand, `bar` and
// `bar-read` run in the sandbox without a session, and the culprit lines of
// every plant are matched against the pages of the "Прочитано" table: a code
// page or a neighbour slice of the same file whose line range covers them.
// The enumeration is incremental: only plants numbered above <after> - the
// book size at the last enumeration - are checked.
// Run: node workshop/task-1ter/neighbour.mjs <built stand> <scratch dir> [after]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

const [stand, scratch, after = "0"] = process.argv.slice(2);
if (!stand || !scratch) throw new Error("usage: neighbour.mjs <built stand> <scratch dir> [after]");
const book = JSON.parse(readFileSync(path.join(stand, ".claude/tools/bar-probes.json"), "utf8"));
const numbers = book.plants
  .map((p, i) => [i + 1, p])
  .filter(([n, p]) => n > Number(after) && p.change === "сосед")
  .map(([n]) => n);
// The cover pool holds twelve plants per sandbox (`546949c`).
const BATCH = 12;
const env = { ...process.env, CLAUDE_CODE_CHILD_SESSION: "" };
const run = (cwd, args, extra = {}) => {
  try {
    return execFileSync("node", [".claude/tools/graph.mjs", ...args], { cwd, encoding: "utf8", env: { ...env, ...extra } });
  } catch (error) {
    return String(error.stdout ?? "");
  }
};

// A plant the sandbox did not hold ("не вместились") goes to the next one:
// the machine check needs no session, so splitting costs nothing here.
let missed = 0;
let queue = [...numbers];
while (queue.length > 0) {
  const batch = queue.slice(0, BATCH);
  const dir = path.join(scratch, `n${batch[0]}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  run(stand, ["bar-probe", `--batch=${batch.join(",")}`], { TMPDIR: dir });
  const record = readdirSync(dir).find((n) => n.endsWith(".plant.json"));
  if (record === undefined) {
    console.log(`SKIP ${batch.join(",")}: not planted`);
    break;
  }
  const { plants, box } = JSON.parse(readFileSync(path.join(dir, record), "utf8"));
  const held = new Set(plants.map((p) => p.number));
  console.log(`sandbox: ${held.size} of ${batch.length}`);
  queue = [...batch.filter((n) => !held.has(n)), ...queue.slice(BATCH)];
  run(box, ["bar"]);
  run(box, ["bar-read"]);
  const protocol = readFileSync(path.join(box, ".context/bar-protocol.md"), "utf8");
  const pages = [...protocol.matchAll(/^\| \d+ \| (?:код|сосед) `([^`]+)`, строки (\d+)–(\d+)/gm)].map((m) => ({
    file: m[1],
    from: Number(m[2]),
    to: Number(m[3]),
  }));
  const relOf = (abs) => path.relative(path.join(box, "src"), abs).split(path.sep).join("/");
  for (const plant of plants) {
    const gaps = [];
    plant.files.forEach((file, i) => {
      const [from, to] = plant.lines[i] ?? plant.lines[0];
      const rel = relOf(file);
      const covered = pages.some((p) => p.file === rel && p.from <= from && p.to >= to);
      if (!covered) gaps.push(`${rel}:${from}-${to} (pages: ${pages.filter((p) => p.file === rel).map((p) => `${p.from}-${p.to}`).join(", ") || "none"})`);
    });
    if (gaps.length > 0) missed += 1;
    console.log(`${gaps.length === 0 ? "ok  " : "MISS"} ${plant.number} ${plant.criterion}${gaps.length ? " | " + gaps.join("; ") : ""}`);
  }
  rmSync(dir, { recursive: true, force: true });
}
console.log(`neighbour plants ${numbers.length}, missed ${missed}`);
