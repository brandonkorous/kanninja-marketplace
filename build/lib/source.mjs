// Loads the canonical shared/ source and provides emit helpers.
// Generated output is written into this same repo: the generator and the
// generated marketplace share one repo root.
import {
  readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync, existsSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHARED = join(ROOT, 'shared');

/** Parse `---` YAML-ish frontmatter. Supports scalars and `[a, b]` arrays. */
export function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw.trim() };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if (val.startsWith('[') && val.endsWith(']')) {
      data[kv[1]] = val.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      if (/^(".*"|'.*')$/.test(val)) val = val.slice(1, -1);
      data[kv[1]] = val;
    }
  }
  return { data, body: m[2].trim() };
}

/** Read shared/ into a single object. The only place that touches shared/. */
export function loadSource() {
  const config = JSON.parse(readFileSync(join(SHARED, 'kanninja.config.json'), 'utf8'));
  const skillRaw = readFileSync(join(SHARED, 'skill.md'), 'utf8');
  const skill = { ...parseFrontmatter(skillRaw), raw: skillRaw.trim() + '\n' };
  const recipesDir = join(SHARED, 'recipes');
  const recipes = readdirSync(recipesDir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const { data, body } = parseFrontmatter(readFileSync(join(recipesDir, f), 'utf8'));
      return { ...data, body };
    });
  return { config, skill, recipes };
}

/** Remove generated paths (relative to repo root) before a rebuild. */
export function resetPaths(paths) {
  for (const p of paths) {
    const full = join(ROOT, p);
    if (existsSync(full)) rmSync(full, { recursive: true, force: true });
  }
}

/** Write one file relative to the repo root. Objects serialize as JSON. */
export function emit(relPath, content) {
  const full = join(ROOT, relPath);
  mkdirSync(dirname(full), { recursive: true });
  const text = typeof content === 'string'
    ? content
    : JSON.stringify(content, null, 2) + '\n';
  writeFileSync(full, text);
}
