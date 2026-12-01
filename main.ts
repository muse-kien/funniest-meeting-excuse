// One line out of a meeting, written to entry.txt.
//
// The line below is the whole entry: a text-message excuse, sent five
// minutes before the call starts, about a small kitchen thing that got
// slightly out of hand. Nothing else is judged, so this program does one
// job — write that line, byte for byte, to the output file.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

export const ENTRY_LINE =
  "Small kitchen thing, so I'm out—mostly just waiting for the fire department to finish laughing.";

export const GATE_MIN_CHARS = 1;
export const GATE_MAX_CHARS = 140;

// Returns every problem with a line; an empty list means it passes.
export function gateProblems(line) {
  const problems = [];
  if (line.trim().length === 0) {
    problems.push("line must not be empty or whitespace-only");
  }
  if (/[\n\r\u0000-\u001f\u007f\u2028\u2029]/.test(line)) {
    problems.push("line must be a single line with no control characters");
  }
  const chars = [...line].length;
  if (chars < GATE_MIN_CHARS || chars > GATE_MAX_CHARS) {
    problems.push(
      `line is ${chars} characters, outside the ${GATE_MIN_CHARS}-${GATE_MAX_CHARS} gate`,
    );
  }
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > GATE_MAX_CHARS) {
    problems.push(`line is ${bytes} bytes, over the ${GATE_MAX_CHARS}-byte cap`);
  }
  return problems;
}

function outputDir(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--out" || arg === "--output-dir") {
      const next = argv[i + 1];
      if (next !== undefined && next.trim() !== "") return next.trim();
    }
    if (arg.startsWith("--out=") || arg.startsWith("--output-dir=")) {
      const value = arg.slice(arg.indexOf("=") + 1).trim();
      if (value !== "") return value;
    }
    // A bare positional argument is the output directory itself.
    if (!arg.startsWith("--")) {
      const value = arg.trim();
      if (value !== "") return value;
    }
  }
  for (const name of ["MAKEFUN_OUTPUT_DIR", "OUTPUT_DIR"]) {
    const value = (process.env[name] ?? "").trim();
    if (value !== "") return value;
  }
  return "/output";
}

export function writeEntry(line, argv = process.argv.slice(2)) {
  const problems = gateProblems(line);
  if (problems.length > 0) {
    throw new Error(`entry line fails the gate: ${problems.join("; ")}`);
  }
  const dir = outputDir(argv);
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, line, "utf8");
  const back = readFileSync(target, "utf8");
  if (back !== line) {
    throw new Error("read-back mismatch: entry.txt does not equal the line");
  }
  return target;
}

// Run only when invoked directly (node main.ts), never when imported.
// realpathSync on both sides so a symlinked invocation still counts;
// if that lookup fails, fall back to matching the script name.
function isDirectRun() {
  const script = process.argv[1];
  if (!script) return false;
  try {
    return realpathSync(script) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return script.endsWith("main.ts");
  }
}

if (isDirectRun()) {
  const target = writeEntry(ENTRY_LINE);
  console.log(`wrote ${[...ENTRY_LINE].length} characters to ${target}`);
}
