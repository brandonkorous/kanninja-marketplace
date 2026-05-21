#!/usr/bin/env node
// kanNINJA marketplace build.
// shared/ (canonical) -> .claude-plugin/ plugins/ gemini/ openai/ (generated).
import { loadSource } from './lib/source.mjs';
import { buildClaude } from './lib/claude.mjs';
import { buildGemini } from './lib/gemini.mjs';
import { buildOpenAI } from './lib/openai.mjs';

const src = loadSource();
console.log(`kanNINJA marketplace — v${src.config.version}`);
console.log(`source: 1 skill, ${src.recipes.length} recipes\n`);

const targets = [
  ['claude', buildClaude],
  ['gemini', buildGemini],
  ['openai', buildOpenAI],
];

let total = 0;
for (const [name, fn] of targets) {
  const count = fn(src);
  total += count;
  console.log(`  ${name.padEnd(7)} ${String(count).padStart(2)} files`);
}
console.log(`\n${total} files generated. Edit shared/, never the generated folders.`);
