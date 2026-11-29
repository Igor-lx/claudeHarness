// Inventory of task 1-ter: per criterion, the model rows asking it (BAR_SIGNALS)
// and the outside-holder forms (BAR_FORMS). Run: node workshop/task-1ter/inventory.mjs
const m = await import(new URL("../../.claude/tools/graph.predicates.mjs", import.meta.url));
const want = ["A1","A1-бис","A6-бис","A9-тер","A10","C4","C7","C9","C10","C13","E2","E6","E11","G1","J6","J13","K1","K2","K4","L3","L5","M1","M5","P4"];
let total = 0;
for (const id of want) {
  const rows = m.BAR_SIGNALS.filter((s) => s.ids.includes(id)).map((s) => s.sort + (s.mark ? "/" + [s.mark].flat().join(",") : ""));
  const forms = (m.BAR_FORMS[id] ?? []).map((f) => (typeof f === "string" ? f : JSON.stringify(f)));
  total += forms.length;
  console.log(`## ${id} — rows: ${rows.join("; ") || "—"}`);
  forms.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
}
console.log("forms total", total);
