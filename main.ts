// The Funniest Excuse for Skipping a Meeting — make.fun one-liner entry.
//
// The chosen line (design-spec candidate C01) wins on absurd specificity:
// a wrong Uber, a highway, and the most polite failure mode of all — being
// too polite to say anything about it. One setup clause, one escalation,
// and the punch lands on the final beat ("too polite to bring it up"),
// with no apology and no mercy. 97 characters, one sentence, one line.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const MEETING_EXCUSE =
  "Can't join, I got in the wrong Uber, we're on the highway now, and I'm too polite to bring it up.";

export const MAX_ENTRY_CHARS = 140;

export const DEFAULT_OUTPUT_DIR = "/output";

export function validateExcuse(line: string): string {
  if (line.trim().length === 0) {
    throw new Error("entry line must not be empty or whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
  if (line.length > MAX_ENTRY_CHARS) {
    throw new Error(
      `entry line must be at most ${MAX_ENTRY_CHARS} characters (got ${line.length})`,
    );
  }
  return line;
}

export function writeExcuse(
  line: string,
  outputDir: string = DEFAULT_OUTPUT_DIR,
): number {
  const valid = validateExcuse(line);
  mkdirSync(outputDir, { recursive: true });
  // No trailing newline: the file must be exactly the line, byte for byte.
  const target = join(outputDir, "entry.txt");
  writeFileSync(target, valid, "utf8");
  // Read-back check: what landed on disk must equal the line exactly,
  // so a partial write or stray newline can never slip through silently.
  const back = readFileSync(target, "utf8");
  if (back !== valid) {
    throw new Error("read-back mismatch: entry.txt does not equal the line");
  }
  return Buffer.byteLength(valid, "utf8");
}

const isMain = process.argv[1] != null &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href;

if (isMain) {
  const dir = process.argv[2] ?? DEFAULT_OUTPUT_DIR;
  writeExcuse(MEETING_EXCUSE, dir);
  process.stdout.write(MEETING_EXCUSE);
}
