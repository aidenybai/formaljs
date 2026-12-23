import { spawnSync } from "node:child_process";
import { existsSync, globSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

interface Check {
  file: string;
  command: string;
  args: string[];
}

const TLAPS = /^\s*EXTENDS\b[^\n]*\bTLAPS\b/m;
const LEAN_AXIOM =
  /^\s*(?:@\[[^\]]*\]\s*)?(?:(?:private|protected|noncomputable|unsafe)\s+)*axiom\b/m;

const problems: string[] = [];
const checks: Check[] = [];

const files = globSync("**/*.{tla.ts,tla,lean}", {
  exclude: (path) => path.includes("node_modules"),
}).toSorted();

for (const file of files) {
  if (file.endsWith(".tla.ts")) {
    checks.push({ file, command: "tla", args: [file, "-noGenerateSpecTE"] });
    continue;
  }
  const source = readFileSync(file, "utf8");
  if (file.endsWith(".lean")) {
    if (LEAN_AXIOM.test(source)) problems.push(`${file} declares an axiom, so it isn't a proof`);
    // Lean only warns about "sorry", which skips a proof.
    checks.push({ file, command: "lean", args: ["-DwarningAsError=true", file] });
    continue;
  }
  const hasConfiguration = existsSync(file.replace(/\.tla$/, ".cfg"));
  const hasProofs = TLAPS.test(source);
  if (hasConfiguration) {
    checks.push({ file, command: "tla", args: [file, "-noGenerateSpecTE"] });
  }
  if (hasProofs) {
    const cache = mkdtempSync(join(tmpdir(), "formaljs-"));
    checks.push({ file, command: "tla", args: ["tlapm", "--strict", "--cache-dir", cache, file] });
  }
  if (!hasConfiguration && !hasProofs) {
    problems.push(
      `${file} has no .cfg file to check it with, and doesn't extend TLAPS to prove it`,
    );
  }
}

if (checks.length === 0) problems.push("There are no models to verify");

for (const check of checks) {
  console.log(`\n${check.command} ${check.args.join(" ")}`);
  const result = spawnSync(check.command, check.args, { stdio: "inherit" });
  if (result.error) {
    problems.push(
      check.command === "lean"
        ? `${check.file} needs Lean. Install it from https://lean-lang.org/install`
        : `${check.file}: ${result.error.message}`,
    );
  } else if (result.status !== 0) {
    problems.push(`${check.file} failed with ${result.signal ?? `exit code ${result.status}`}`);
  }
}

if (problems.length > 0) {
  console.error(`\n${problems.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(
    `\nVerified ${new Set(checks.map((check) => check.file)).size} of ${files.length} models`,
  );
}
