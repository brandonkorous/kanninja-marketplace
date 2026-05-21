// Generates the Gemini CLI extension under gemini/.
import { resetPaths, emit } from './source.mjs';

export function buildGemini(src) {
  const { config, skill, recipes } = src;
  const { product, version } = config;
  let n = 0;
  resetPaths(['gemini']);

  // Extension manifest. Gemini consumes the same remote MCP server over
  // streamable HTTP via `httpUrl`.
  emit('gemini/gemini-extension.json', {
    name: 'kanninja',
    version,
    description: product.description,
    mcpServers: {
      [config.mcp.serverName]: { httpUrl: config.mcp.remote.url },
    },
    contextFileName: 'GEMINI.md',
  });
  n++;

  // Context file — the fluency skill body. Gemini has no skill frontmatter.
  emit('gemini/GEMINI.md', `# ${product.name}\n\n${skill.body}\n`);
  n++;

  // Custom commands — one TOML per recipe, namespaced as /kanninja:<id>.
  for (const r of recipes) {
    emit(`gemini/commands/kanninja/${r.id}.toml`,
      `description = ${JSON.stringify(r.summary)}\n\nprompt = """\n${r.body}\n"""\n`);
    n++;
  }

  emit('gemini/README.md', geminiReadme(src));
  n++;
  return n;
}

function geminiReadme({ config, recipes }) {
  const { product } = config;
  const cmds = recipes.map((r) => `- \`/kanninja:${r.id}\` — ${r.summary}`).join('\n');
  return `# ${product.name} — Gemini CLI extension

${product.tagline}

This folder is a complete Gemini CLI extension.

## Install

Link it locally:

\`\`\`
gemini extensions link ./gemini
\`\`\`

\`gemini extensions install <git-url>\` expects \`gemini-extension.json\` at a
repo root — to use it, publish this \`gemini/\` folder as its own repo.

## What you get

- **MCP server** — the kanNINJA tools at ${config.mcp.remote.url}, over streamable HTTP.
- **Context** — \`GEMINI.md\` gives Gemini kanNINJA's vocabulary and conventions.
- **Commands**

${cmds}

---
Generated from \`shared/\` by the kanNINJA marketplace build. Do not edit by hand.
`;
}
