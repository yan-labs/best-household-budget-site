// Hearth & Ledger — hand-in program for make.fun (Node 22, stdlib only).
//
// The entry is the static site in app/ plus the screenshots in
// screenshots/. This program gathers both into the output directory
// and writes dossier.json, the summary the judge reads, using the
// vendored make.fun library. The library itself is left untouched:
// the scorer rebuilds the dossier from its own copy and compares
// the two byte for byte.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from a clean output directory so a stale file from an
// earlier run can never ride along with the entry. Only the
// directory's contents are removed, never the directory itself:
// in the grader /output is a mount owned by root, and removing it
// as the unprivileged grader user fails with EPERM (exit 1).
if (existsSync(outputDir)) {
  for (const entry of readdirSync(outputDir)) {
    rmSync(join(outputDir, entry), { recursive: true, force: true });
  }
}
mkdirSync(outputDir, { recursive: true });

cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(repoRoot, "screenshots");
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outputDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
