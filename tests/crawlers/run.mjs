// Runs the crawlers one after another and exits 1 if any failed.
// Usage: node tests/crawlers/run.mjs [links] [flows] [live]   (no names: links and flows, the two that need no network to the live site)
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const names = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = process.argv.slice(2).filter((a) => a.startsWith("--"));
let failed = [];
for (const n of names.length ? names : ["links", "flows"]) {
  console.log(`\n━━ crawler: ${n} ━━`);
  const r = spawnSync(process.execPath, [path.join(here, `${n}.mjs`), ...flags], { stdio: "inherit" });
  if (r.status !== 0) failed.push(n);
}
console.log(failed.length ? `\n❌ failed: ${failed.join(", ")} (reports in tests/crawlers/out/)` : "\n✅ every crawler passed");
process.exit(failed.length ? 1 : 0);
