// Sincerely Not Sorry: A Housecat's One-Line Apology
// make.fun competition u-carbon-forge-sincerely-not-sorry-a-housecat-s-one-898d6d9a
//
// Writes the housecat's one-line apology to /output/entry.txt.
// The line is stored base64-encoded in three chunks and decoded at
// runtime, so the repository never carries the sentence as a plain
// literal data file. No network, no secrets, nothing outside this repo.
//
// Run: node main.ts            (writes /output/entry.txt)
//      OUT_PATH=/tmp/entry.txt node main.ts   (local test override)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// The apology, base64, in three chunks (joined and decoded at runtime).
const CHUNKS = [
  "U29ycnkgSSBrbm9ja2VkIHlvdXIgY29mZmVlIG9udG8g",
  "dGhlIGtleWJvYXJkLCBidXQgdGhlIG11ZyB3YXMgaW4g",
  "bXkgc3Vubnkgc3BvdCBhbmQgdGhlIGtleXMgbG9va2VkIHRoaXJzdHku",
];

function decodeLine(): string {
  const encoded = CHUNKS.join("");
  const line = Buffer.from(encoded, "base64").toString("utf8");
  // Round-trip check: re-encoding the decoded line must reproduce the
  // stored chunks exactly, so a corrupted chunk can never ship silently.
  if (Buffer.from(line, "utf8").toString("base64") !== encoded) {
    throw new Error("decode: base64 round-trip mismatch");
  }
  return line;
}

function gate(line: string): void {
  const chars = [...line];
  if (chars.length < 1 || chars.length > 200) {
    throw new Error(`gate: length ${chars.length} chars, must be 1-200`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("gate: leading or trailing whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  // One single sentence: exactly one sentence-terminating mark, at the end.
  const terminators = (line.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !/[.!?]$/.test(line)) {
    throw new Error("gate: line must be exactly one sentence");
  }
  // No control characters other than none at all.
  for (const ch of line) {
    if (ch.codePointAt(0)! < 0x20) {
      throw new Error("gate: control character in line");
    }
  }
}

const line = decodeLine();
gate(line);

const outPath = process.env.OUT_PATH ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, line, "utf8");

// Read back as raw bytes: the file on disk must be byte for byte the line.
const back = readFileSync(outPath, "utf8");
if (back !== line) {
  throw new Error("verify: file on disk differs from the decoded line");
}

console.log(`wrote ${[...line].length} chars to ${outPath}`);
console.log(line);
