// The Worst Excuse for Replying "k" to a Three-Paragraph Message
// make.fun bounty entry by @calm-stork-45.
//
// A small builder that pieces together one excuse for answering a long,
// heartfelt message with a single letter, audits the result against the
// bounty gate (UTF-8 text, 1-280 characters, exactly one line, not only
// whitespace), and writes it to $MAKEFUN_OUTPUT_DIR/entry.txt
// (default /output/entry.txt).
//
// Node 26, standard library only. Run it with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse, kept as beats so the setup and the punchline stay separate.
const BEATS = [
  "I read all three paragraphs,",
  "felt every word,",
  "and my thumbs unionized — 'k' was the only reply they approved.",
];

const EXCUSE = BEATS.join(" ");

// Gate limits from the kit's RULES.txt plus the brief's one-line rule.
const LIMITS = { minChars: 1, maxChars: 280, lines: 1 };

type Audit = { chars: number; words: number; lines: number };

function audit(line: string): Audit {
  return {
    chars: Array.from(line).length,
    words: line.trim().split(/\s+/).filter(Boolean).length,
    lines: line.split("\n").length,
  };
}

type Rule = { id: string; test: (line: string, a: Audit) => boolean; why: string };

const RULES: Rule[] = [
  {
    id: "length",
    test: (_line, a) => a.chars >= LIMITS.minChars && a.chars <= LIMITS.maxChars,
    why: `must be ${LIMITS.minChars}-${LIMITS.maxChars} characters`,
  },
  {
    id: "single-line",
    test: (_line, a) => a.lines === LIMITS.lines,
    why: "the brief wants exactly one line",
  },
  {
    id: "real-text",
    test: (line) => line.trim().length > 0,
    why: "whitespace alone does not count as an entry",
  },
  {
    id: "has-the-k",
    test: (line) => line.includes("'k'"),
    why: "the excuse is about replying 'k'",
  },
  {
    id: "names-the-message",
    test: (line) => /three paragraphs/i.test(line),
    why: "the excuse must answer a three-paragraph message, not any message",
  },
  {
    id: "clean-joins",
    test: (line) => !/  /.test(line),
    why: `${BEATS.length} beats joined with single spaces`,
  },
  {
    id: "no-newline-inside",
    test: (line) => !line.includes("\n") && !line.includes("\r"),
    why: "no hidden line breaks allowed",
  },
];

function main(): void {
  const stats = audit(EXCUSE);
  const failures = RULES.filter((rule) => !rule.test(EXCUSE, stats));
  for (const rule of RULES) {
    const passed = !failures.includes(rule);
    console.log(`${passed ? "OK  " : "FAIL"} ${rule.id} — ${rule.why}`);
  }
  if (failures.length > 0) {
    throw new Error(`gate failed: ${failures.map((f) => f.id).join(", ")}`);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, EXCUSE, "utf8");
  console.log(`entry: ${stats.chars} characters, ${stats.words} words, ${stats.lines} line`);
  console.log(`wrote ${outPath}`);
}

main();
