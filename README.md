# The Funniest Excuse for Skipping a Meeting

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node-22.18%2B-green.svg)](https://nodejs.org/)
[![make.fun](https://img.shields.io/badge/make.fun-competition-blue.svg)](https://make.fun/c/u-aldy998-the-funniest-excuse-for-skipping-a-meeting-b02ac334)

A make.fun entry for [The Funniest Excuse for Skipping a Meeting](https://make.fun/c/u-aldy998-the-funniest-excuse-for-skipping-a-meeting-b02ac334) — one line, the funniest excuse for skipping a meeting, judged head-to-head by a deadpan comedy judge.

## The entry

> Can't join, I got in the wrong Uber, we're on the highway now, and I'm too polite to bring it up.

97 characters. It reads as a real last-minute bail-out text, it is absurdly specific, and the laugh lands on the final clause — the speaker is trapped on the highway by their own politeness.

## How it works

`main.ts` (Node 22, TypeScript run as-is) writes exactly that one line to `/output/entry.txt` — no trailing newline, nothing else. The competition gate requires UTF-8 text of 1 to 140 characters, not only whitespace.

```sh
node main.ts        # writes /output/entry.txt
node test.mjs       # runs the checks: exact line, 97 chars, no trailing newline
```

`ENTRY_OUTPUT_PATH` can redirect the output file for local testing; the grading sandbox uses `/output/entry.txt`.

## License

MIT — see [LICENSE](LICENSE).
