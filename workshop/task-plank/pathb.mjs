// Path B of the whole-bar enumeration: each path B sample of a group module
// (field `path: "Б"`) goes into a stand copy, `levels` builds the model, and
// the rows standing on the sample file are mapped to the criteria they ask
// through BAR_SIGNALS - the rule of crossCandidatesOf. Copy of task 1-ter's
// pathb.mjs with the samples taken from the group module.
// Run: node workshop/task-plank/pathb.mjs <stand copy> <group module> [criterion]
// The stand copy is a built stand (bar-probe --stand-build); samples are
// written into it one by one and removed after `levels`.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";


const [stand, groupFile, only] = process.argv.slice(2);
if (!groupFile) throw new Error("usage: pathb.mjs <stand copy> <group module> [criterion]");
const { SAMPLES: ALL } = await import(pathToFileURL(path.resolve(groupFile)));
const SAMPLES = ALL.filter((one) => one.path === "Б");
const { BAR_SIGNALS } = await import(path.resolve(stand, ".claude/tools/graph.predicates.mjs"));

// A sample whose file is named zzSample* stands at its own path: its imports
// must resolve to real stand modules. Others go to a default place by kind.
const placeOf = (file) => {
  if (path.basename(file).startsWith("zzSample")) return file;
  if (file.includes("/tests/")) return "src/shared/notes/tests/zzSample.test.ts";
  if (file.startsWith("src/app/")) return `src/app/zzSample${path.extname(file)}`;
  return `src/shared/notes/zzSample${path.extname(file)}`;
};
const askedOf = (sort, mark) => {
  const out = new Set();
  for (const one of BAR_SIGNALS)
    if (one.sort === sort && (one.mark === undefined || [one.mark].flat().includes(mark)))
      for (const id of one.ids) out.add(id);
  return out;
};

let red = 0;
for (const one of SAMPLES) {
  if (only && one.criterion !== only) continue;
  if (one.outside !== undefined) {
    console.log(`OUT ${one.criterion}: ${one.form} | ${one.outside}`);
    continue;
  }
  const at = placeOf(one.file);
  mkdirSync(path.dirname(path.join(stand, at)), { recursive: true });
  writeFileSync(path.join(stand, at), `${one.code}\n`);
  let out = "";
  try {
    out = execFileSync("node", [".claude/tools/graph.mjs", "levels", at], {
      cwd: stand,
      encoding: "utf8",
      env: { ...process.env, CLAUDE_CODE_CHILD_SESSION: "" },
    });
  } catch (error) {
    out = String(error.stdout ?? "");
  }
  rmSync(path.join(stand, at));
  // A levels row: "  sort: what [mark] — where"; the address is printed from
  // the source root, with a line number, unless the fact stands on the file.
  const relAt = at.replace(/^src\//, "");
  const rows = [];
  for (const line of out.split("\n")) {
    const m = /^ {2}([^:]+): (.*?)(?: \[([^\]]*)\])?(?: — (\S+))?$/.exec(line);
    if (!m || (m[4] && m[4] !== relAt && !m[4].startsWith(relAt + ":"))) continue;
    rows.push({ sort: m[1], mark: m[3] ?? "" });
  }
  const asked = new Set(rows.flatMap((r) => [...askedOf(r.sort, r.mark)]));
  const ok = asked.has(one.criterion);
  if (!ok) red += 1;
  console.log(`${ok ? "ok " : "RED"} ${one.criterion}: ${one.form} | ${rows.map((r) => r.sort + (r.mark ? "/" + r.mark : "")).join(", ")}`);
}
console.log(`red ${red}`);
