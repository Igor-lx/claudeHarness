import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    root: fileURLToPath(new URL(".", import.meta.url)),
    include: [".claude/tools/graph.predicates.test.mjs", ".claude/tools/graph.holders.test.mjs"],
    environment: "node",
    testTimeout: 60_000,
    env: { GRAPH_VERIFY_FULL: "1", CI: "", TMPDIR: "/tmp/harness-run/vt" },
  },
});
