// Tests for the meeting-excuse entry (main.ts).
// Run: node test.mjs  — every check must pass.
// SPDX-License-Identifier: MIT

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED =
  "Can't join, I got in the wrong Uber, we're on the highway now, and I'm too polite to bring it up.";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const mainTs = join(repoDir, "main.ts");

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

function runMain(outPath) {
  return spawnSync(process.execPath, [mainTs], {
    cwd: repoDir,
    encoding: "utf8",
    env: { ...process.env, ENTRY_OUTPUT_PATH: outPath },
  });
}

const dir = mkdtempSync(join(tmpdir(), "meeting-excuse-test-"));
try {
  const outPath = join(dir, "entry.txt");

  // 1. main.ts runs cleanly and exits 0.
  const first = runMain(outPath);
  check("main.ts exits 0", first.status === 0, `status=${first.status} stderr=${(first.stderr ?? "").trim()}`);
  check("entry.txt is created", existsSync(outPath));

  // 2. The file holds exactly the entry line — byte for byte.
  const bytes = readFileSync(outPath);
  const text = bytes.toString("utf8");
  check("file content is exactly the entry line", text === EXPECTED);
  check("no trailing newline", !text.endsWith("\n") && !text.endsWith("\r"));
  check("no leading/trailing whitespace", text === text.trim());

  // 3. Gate shape: UTF-8, 1–140 characters, not only whitespace.
  const chars = [...text].length;
  check("char count is 97", chars === 97, `got ${chars}`);
  check("char count within 1..140", chars >= 1 && chars <= 140);
  check("not only whitespace", text.trim().length > 0);
  check("round-trips as UTF-8", Buffer.from(text, "utf8").equals(bytes));

  // 4. stdout carries the same single line (plus its own line break).
  check("stdout is the line plus a newline", (first.stdout ?? "") === EXPECTED + "\n");

  // 5. Deterministic: a second run produces identical bytes.
  const second = runMain(outPath);
  const bytes2 = readFileSync(outPath);
  check("second run exits 0", second.status === 0);
  check("second run writes identical bytes", bytes.equals(bytes2));

  // 6. Byte-level shape: exactly 97 bytes, ending on the final period.
  check("output file is exactly 97 bytes", bytes.length === 97, `got ${bytes.length}`);
  check("last byte is the final period", bytes[bytes.length - 1] === 0x2e);

  // 7. Validation: a patched copy with an empty entry line must refuse to write.
  const badDir = mkdtempSync(join(tmpdir(), "meeting-excuse-bad-"));
  try {
    const badMain = join(badDir, "main.ts");
    const badOut = join(badDir, "entry.txt");
    const src = readFileSync(mainTs, "utf8");
    const patched = src.replace(
      '"Can\'t join, I got in the wrong Uber, we\'re on the highway now, and I\'m too polite to bring it up."',
      '""',
    );
    if (patched === src) throw new Error("patch did not apply");
    writeFileSync(badMain, patched, "utf8");
    const bad = spawnSync(process.execPath, [badMain], {
      cwd: repoDir,
      encoding: "utf8",
      env: { ...process.env, ENTRY_OUTPUT_PATH: badOut },
    });
    check("empty line exits non-zero", bad.status !== 0, `status=${bad.status}`);
    check("empty line writes no entry file", !existsSync(badOut));
  } finally {
    rmSync(badDir, { recursive: true, force: true });
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`\n${failures} test(s) failed`);
  process.exit(1);
}
console.log("\nAll tests passed.");
