// The Worst Excuse for Replying k to a Three-Paragraph Message
// make.fun bounty entry by @calm-stork-45.
//
// The program holds one original excuse line, checks it against the
// competition gate (UTF-8 text, 1 to 280 characters, exactly one line,
// not only whitespace), and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt). It logs the verified counts so the run
// record shows the gate was met.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry line: one excuse, one line, no trailing newline in the text.
const ENTRY =
  "I read all three paragraphs, felt every word, and my thumbs unionized — 'k' was the only reply they approved.";

// Gate limits from the kit's RULES.txt: 1 to 280 characters, one line.
const MAX_CHARS = 280;

function main(): void {
  // Count characters the way the scorer does: Unicode code points,
  // so the em dash counts as one character, not two UTF-16 units.
  // (The entry has exactly one such character, so both counts agree
  // here — 109 either way — but code points are the safer measure.)
  const chars = [...ENTRY].length;
  const lines = ENTRY.split("\n").length;

  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(
      `entry is ${chars} characters, outside the 1-${MAX_CHARS} gate`,
    );
  }
  if (lines !== 1) {
    throw new Error(`entry has ${lines} lines, gate requires exactly 1`);
  }
  if (ENTRY.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

  console.log(`entry: ${chars} characters, ${lines} line(s) — gate OK`);
  console.log(`wrote ${outPath}`);
  console.log(ENTRY);
}

main();
