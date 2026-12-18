// Probe the deterministic catalogue search with likely model queries (read-only; transpiles TS in memory).
// Standalone CommonJS evidence script: it needs require.extensions to load .ts files, so require() is intentional.
/* eslint-disable @typescript-eslint/no-require-imports */
const ts = require(process.cwd() + "/node_modules/typescript");
const fs = require("fs");
require.extensions[".ts"] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, f);
const { searchCatalogue } = require(process.cwd() + "/lib/catalogue/search.ts");
for (const [q, c] of [["agbada", undefined], ["agbada", "mens-ready-to-wear"], ["agbada wedding", "mens-ready-to-wear"], ["men's agbada", undefined], ["agbada for a wedding", undefined], ["wedding agbada", undefined], ["senator", undefined], ["lace gown wedding", undefined]]) {
  const r = searchCatalogue(q, c ? { category: c } : undefined);
  const list = Array.isArray(r) ? r : (r.products ?? r);
  console.log(JSON.stringify(q), c ?? "-", "→", (list || []).map(p => p.id).join(",") || "NO MATCH");
}
