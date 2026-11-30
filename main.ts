// The Funniest Excuse for Skipping a Meeting
// make.fun competition: u-aldy998-the-funniest-excuse-for-skipping-a-meeting-b02ac334
//
// Writes exactly one line — the entry — to /output/entry.txt.
// The gate requires UTF-8 text of 1 to 140 characters, not only whitespace,
// so the file holds the line and nothing else: no trailing newline.
//
// SPDX-License-Identifier: MIT

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Design spec candidate C01 (absurd specificity): a last-minute bail-out text
// that reads as a real excuse, lands its laugh on the final clause, and sounds
// like something a person would actually send five minutes before a call.
// Chosen because the punch is the speaker's own politeness trapping them on
// the highway — the excuse IS the predicament, no setup wasted.
const EXCUSE_LINE: string =
  "Can't join, I got in the wrong Uber, we're on the highway now, and I'm too polite to bring it up.";

// Gate: UTF-8 text of 1 to 140 characters, not only whitespace, single line.
function validateEntryLine(line: string): string {
  if (line.trim().length === 0) throw new Error("entry line must not be empty");
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry line must be a single line");
  }
  if ([...line].length > 140) throw new Error("entry line exceeds 140 characters");
  return line;
}

const ENTRY_LINE: string = validateEntryLine(EXCUSE_LINE);

// The harness mounts /output in the grading sandbox. ENTRY_OUTPUT_PATH exists
// only so local tests can redirect the write to a temp directory.
const outputPath: string =
  process.env.ENTRY_OUTPUT_PATH ?? "/output/entry.txt";

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, ENTRY_LINE, "utf8");

// Also print the line to stdout for the run log; the judged artifact is the file.
process.stdout.write(ENTRY_LINE + "\n");
