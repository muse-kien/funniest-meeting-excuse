// Tests for the meeting-excuse one-liner entry.
// Every check runs the real program (node main.ts) in a fresh temp dir;
// the validator checks run patched copies of main.ts with a bad line.
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MEETING_EXCUSE, validateExcuse, writeExcuse } from "./main.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAIN = join(HERE, "main.ts");
const LINE =
  "Can't join, I got in the wrong Uber, we're on the highway now, and I'm too polite to bring it up.";

let passed = 0;
let failed = 0;

function check(name, ok, extra = "") {
  if (ok) {
    passed++;
    console.log(`ok - ${name}`);
  } else {
    failed++;
    console.log(`FAIL - ${name}${extra ? ` (${extra})` : ""}`);
  }
}

function freshDir() {
  return mkdtempSync(join(tmpdir(), "excuse-test-"));
}

function runMain(args) {
  return spawnSync("node", [MAIN, ...args], { encoding: "utf8" });
}

// Run the entry once into a fresh dir and hand back its output bytes.
function runOnce() {
  const dir = freshDir();
  const res = runMain([dir]);
  const file = join(dir, "entry.txt");
  const bytes = existsSync(file) ? readFileSync(file) : null;
  return { dir, res, file, bytes };
}

// --- happy path ---

{
  const { res, bytes } = runOnce();
  check("main.ts exits 0", res.status === 0, `status=${res.status}`);
  check("entry.txt exists", bytes !== null);
  check(
    "entry.txt bytes equal the line exactly",
    bytes !== null && bytes.equals(Buffer.from(LINE, "utf8")),
  );
  check("entry.txt is exactly 97 bytes", bytes !== null && bytes.length === 97);
  check(
    "no trailing newline (last byte is the final period)",
    bytes !== null && bytes[bytes.length - 1] === 0x2e,
  );
  check(
    "output is a single line",
    bytes !== null &&
      !bytes.includes(0x0a) &&
      !bytes.includes(0x0d),
  );
  check(
    "output byte length equals line byte length",
    bytes !== null && bytes.length === Buffer.byteLength(LINE, "utf8"),
  );
}

{
  const { res } = runOnce();
  check("stdout is exactly the line", res.stdout === LINE);
}

{
  const first = runOnce();
  const second = runOnce();
  check(
    "deterministic: two runs produce identical bytes",
    first.bytes !== null &&
      second.bytes !== null &&
      first.bytes.equals(second.bytes),
  );
}

{
  const res = runMain([]);
  const bytes = existsSync("/output/entry.txt")
    ? readFileSync("/output/entry.txt")
    : null;
  check("default dir writes /output/entry.txt", res.status === 0);
  check(
    "default-dir output equals the line",
    bytes !== null && bytes.equals(Buffer.from(LINE, "utf8")),
  );
}

// --- validator: patched copies of main.ts with a bad line ---

function runPatched(badLine) {
  const dir = freshDir();
  const src = readFileSync(MAIN, "utf8");
  const patched = src.replace(JSON.stringify(LINE), JSON.stringify(badLine));
  if (patched === src) {
    throw new Error("patched copy: line literal not found in main.ts");
  }
  const copy = join(dir, "main.ts");
  writeFileSync(copy, patched, "utf8");
  const outDir = join(dir, "out");
  const res = spawnSync("node", [copy, outDir], { encoding: "utf8" });
  return { res, outFile: join(outDir, "entry.txt") };
}

for (const [name, bad] of [
  ["empty line", ""],
  ["whitespace-only line", "   \t  "],
  ["multi-line line", "first line\nsecond line"],
  ["141-char line", "x".repeat(141)],
]) {
  const { res, outFile } = runPatched(bad);
  check(
    `validator rejects ${name}`,
    res.status !== 0,
    `status=${res.status}`,
  );
  check(
    `no entry.txt written for ${name}`,
    !existsSync(outFile),
  );
}

// --- direct import checks (Node strips types from .ts natively) ---

check("exported MEETING_EXCUSE equals the line", MEETING_EXCUSE === LINE);
check(
  "validateExcuse accepts the real line unchanged",
  validateExcuse(LINE) === LINE,
);
for (const [name, bad] of [
  ["empty", ""],
  ["whitespace-only", "   "],
  ["multi-line", "a\nb"],
  ["141-char", "y".repeat(141)],
]) {
  let threw = false;
  try {
    validateExcuse(bad);
  } catch {
    threw = true;
  }
  check(`validateExcuse throws on ${name} line`, threw);
}

{
  const dir = freshDir();
  const n = writeExcuse(LINE, dir);
  const bytes = readFileSync(join(dir, "entry.txt"));
  check("writeExcuse returns 97 (byte count)", n === 97);
  check(
    "writeExcuse writes exact bytes (read-back verified)",
    bytes.equals(Buffer.from(LINE, "utf8")),
  );
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
