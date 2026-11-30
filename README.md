# The Funniest Excuse for Skipping a Meeting

A make.fun one-liner entry: one sentence, 97 characters, no mercy.

> Can't join, I got in the wrong Uber, we're on the highway now, and I'm too polite to bring it up.

## Why this line

The joke wins on absurd specificity. A wrong Uber, a highway, and the most
polite failure mode imaginable — being too polite to say anything about it.
One setup clause, one escalation, and the punch lands on the final beat
("too polite to bring it up"). No apology, no explanation, no mercy.

## Run

```sh
node main.ts [output-dir]
```

Writes the line to `<output-dir>/entry.txt` with no trailing newline.
The output directory defaults to `/output`.

## Test

```sh
node test.mjs
```

Checks the exact output bytes (97 bytes, single line, no trailing newline),
determinism, the default output directory, and that the validator rejects
empty, whitespace-only, multi-line, and over-long lines.

## License

MIT — see [LICENSE](LICENSE).
