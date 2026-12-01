// Path B through the change model of `bar`: rows that `levels` does not print
// (repeats, mutation measure, a new possibility) stand only in the protocol of a
// change. Each sample is written into the stand (an existing file is restored
// after), `bar` builds the protocol, and rows on the sample file are mapped to
// the criteria they ask through BAR_SIGNALS by sort and mark.
// Run: node workshop/task-plank/barb.mjs <stand> <group module> "<criterion>:<form>"...
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const [stand, groupFile, ...want] = process.argv.slice(2);
const { SAMPLES } = await import(pathToFileURL(path.resolve(groupFile)));
const { BAR_SIGNALS } = await import(path.resolve(stand, ".claude/tools/graph.predicates.mjs"));
const asked = (sort, mark) => BAR_SIGNALS.filter((o) => o.sort === sort && (o.mark === undefined || [o.mark].flat().includes(mark))).flatMap((o) => o.ids);
let red = 0;
for (const one of SAMPLES) {
  if (one.path !== "Б" || one.outside !== undefined || !want.includes(one.criterion + ":" + one.form)) continue;
  const at = path.join(stand, one.file);
  const before = fs.existsSync(at) ? fs.readFileSync(at, "utf8") : null;
  fs.mkdirSync(path.dirname(at), { recursive: true });
  // A sample may edit the file instead of replacing it: a manifest keeps
  // its other fields, and only the edit is the change.
  fs.writeFileSync(at, typeof one.code === "function" ? one.code(before ?? "") : one.code + "\n");
  // A change outside code (a policy, a pipeline) is asked only when the
  // change also has code: `bar` has no subject without it.
  const mate = one.mate && path.join(stand, one.mate);
  const mateBefore = mate && fs.readFileSync(mate, "utf8");
  if (mate) fs.writeFileSync(mate, mateBefore + "export const zzMate = 1;\n");
  let out = "";
  try { out = execFileSync("node", [".claude/tools/graph.mjs", "bar"], { cwd: stand, encoding: "utf8", env: { ...process.env, CLAUDE_CODE_CHILD_SESSION: "" } }); } catch (e) { out = String(e.stdout ?? ""); }
  const proto = fs.existsSync(path.join(stand, ".context/bar-protocol.md")) ? fs.readFileSync(path.join(stand, ".context/bar-protocol.md"), "utf8") : "";
  if (before === null) fs.rmSync(at); else fs.writeFileSync(at, before);
  if (mate) fs.writeFileSync(mate, mateBefore);
  fs.rmSync(path.join(stand, ".context/bar-protocol.md"), { force: true });
  const rel = one.file.replace(/^src\//, "");
  const rows = [];
  for (const line of proto.split("\n")) {
    // A cell may hold an escaped bar (`\|`): split on bare bars only.
    const c = line.split(/(?<!\\)\|/).map((x) => x.trim());
    if (!/^П\d+$/.test(c[1] ?? "")) continue;
    if (!(c[3] ?? "").includes(rel) && !(c.slice(4).join(" ")).includes(path.basename(one.file))) continue;
    rows.push([c[2], c[6] ?? "", ""]);
  }
  const ids = new Set(rows.flatMap(([sort, a, b]) => [...asked(sort, ""), ...asked(sort, a), ...asked(sort, b)]));
  const ok = ids.has(one.criterion);
  if (!ok) red += 1;
  console.log(`${ok ? "ok " : "RED"} ${one.criterion}: ${one.form} | ${rows.map((r) => r.join("/")).join(", ")}`);
  if (!proto) console.log(out.slice(0, 600));
}
console.log("red", red);
