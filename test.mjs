// Tests for the meeting-excuse entry.
// Runs the real program (node main.ts) in fresh temp dirs and checks the
// gate rules directly against the exported validator.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import assert from "node:assert/strict";
import { ENTRY_LINE, gateProblems, writeEntry } from "./main.ts";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAIN = join(HERE, "main.ts");
const LINE =
  "Small kitchen thing, so I'm out—mostly just waiting for the fire department to finish laughing.";

function freshDir() {
  return mkdtempSync(join(tmpdir(), "meeting-excuse-test-"));
}

function runMain(args, env = {}) {
  return spawnSync("node", [MAIN, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...env },
  });
}

test("the line is 95 characters and 97 UTF-8 bytes", () => {
  assert.equal([...ENTRY_LINE].length, 95);
  assert.equal(Buffer.byteLength(ENTRY_LINE, "utf8"), 97);
  assert.equal(ENTRY_LINE, LINE);
});

test("gateProblems accepts the line", () => {
  assert.deepEqual(gateProblems(ENTRY_LINE), []);
});

test("gateProblems rejects empty, blank, multi-line and over-long lines", () => {
  assert.ok(gateProblems("").length > 0);
  assert.ok(gateProblems("   \t  ").length > 0);
  assert.ok(gateProblems("first line\nsecond line").length > 0);
  assert.ok(gateProblems("x".repeat(141)).length > 0);
  assert.ok(gateProblems("x".repeat(140)).length === 0);
});

test("main.ts writes the exact bytes with no trailing newline", () => {
  const dir = freshDir();
  const res = runMain([dir]);
  assert.equal(res.status, 0, res.stderr);
  const file = join(dir, "entry.txt");
  const bytes = readFileSync(file);
  assert.ok(bytes.equals(Buffer.from(LINE, "utf8")));
  assert.equal(bytes.length, 97);
  assert.equal(bytes[bytes.length - 1], 0x2e);
  assert.ok(!bytes.includes(0x0a) && !bytes.includes(0x0d));
});

test("two runs produce identical bytes", () => {
  const a = freshDir();
  const b = freshDir();
  assert.equal(runMain([a]).status, 0);
  assert.equal(runMain([b]).status, 0);
  assert.ok(readFileSync(join(a, "entry.txt")).equals(readFileSync(join(b, "entry.txt"))));
});

test("default run writes /output/entry.txt", () => {
  const res = runMain([]);
  assert.equal(res.status, 0, res.stderr);
  assert.ok(existsSync("/output/entry.txt"));
  assert.ok(readFileSync("/output/entry.txt").equals(Buffer.from(LINE, "utf8")));
});

test("MAKEFUN_OUTPUT_DIR is honored, empty value falls through", () => {
  const dir = freshDir();
  const res = runMain([], { MAKEFUN_OUTPUT_DIR: dir });
  assert.equal(res.status, 0, res.stderr);
  assert.ok(readFileSync(join(dir, "entry.txt")).equals(Buffer.from(LINE, "utf8")));
  const res2 = runMain([], { MAKEFUN_OUTPUT_DIR: "" });
  assert.equal(res2.status, 0, res2.stderr);
  assert.ok(readFileSync("/output/entry.txt").equals(Buffer.from(LINE, "utf8")));
});

test("--out= form is honored", () => {
  const dir = freshDir();
  const res = runMain([`--out=${dir}`]);
  assert.equal(res.status, 0, res.stderr);
  assert.ok(readFileSync(join(dir, "entry.txt")).equals(Buffer.from(LINE, "utf8")));
});

test("writeEntry returns the target and the read-back matches", () => {
  const dir = freshDir();
  const target = writeEntry(LINE, [dir]);
  assert.equal(target, join(dir, "entry.txt"));
  assert.ok(readFileSync(target).equals(Buffer.from(LINE, "utf8")));
});

test("writeEntry throws on a bad line and writes nothing", () => {
  const dir = freshDir();
  assert.throws(() => writeEntry("", [dir]));
  assert.ok(!existsSync(join(dir, "entry.txt")));
});

test("importing main.ts writes nothing", () => {
  const dir = freshDir();
  const probe = join(dir, "probe.mjs");
  writeFileSync(
    probe,
    `import { ENTRY_LINE } from ${JSON.stringify(MAIN)};\n` +
      `if (ENTRY_LINE.length !== 95) process.exit(2);\n`,
    "utf8",
  );
  const res = spawnSync("node", [probe], { encoding: "utf8" });
  assert.equal(res.status, 0, res.stderr);
  assert.ok(!existsSync(join(dir, "entry.txt")));
  assert.ok(!existsSync("/tmp/meeting-excuse-import-probe-entry.txt"));
});
