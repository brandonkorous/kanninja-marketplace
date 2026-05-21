// Generates the Claude Code marketplace at the repo root:
// .claude-plugin/marketplace.json + plugins/kanninja/.
import { resetPaths, emit } from './source.mjs';

const PLUGIN = 'plugins/kanninja';

export function buildClaude(src) {
  const { config, skill, recipes } = src;
  const { product, vendor, version, keywords, license } = config;
  const author = { name: vendor.name, email: vendor.email };
  const repository = `https://github.com/${config.repo}`;
  let n = 0;
  resetPaths(['.claude-plugin', 'plugins']);

  // Marketplace catalog — must sit at the repo root so users can run
  // `/plugin marketplace add <owner>/<repo>` directly.
  emit('.claude-plugin/marketplace.json', {
    name: config.marketplace,
    owner: author,
    metadata: { description: `${product.name} — ${product.tagline}` },
    plugins: [{
      name: 'kanninja',
      source: `./${PLUGIN}`,
      description: product.description,
      version,
      author,
      homepage: product.homepage,
      repository,
      license,
      keywords,
      category: 'productivity',
    }],
  });
  n++;

  // Plugin manifest. commands/, skills/, and .mcp.json are auto-discovered.
  emit(`${PLUGIN}/.claude-plugin/plugin.json`, {
    name: 'kanninja',
    description: product.description,
    version,
    author,
    homepage: product.homepage,
    repository,
    license,
    keywords,
  });
  n++;

  // MCP server — hosted remote. The client runs OAuth on first call.
  emit(`${PLUGIN}/.mcp.json`, {
    mcpServers: {
      [config.mcp.serverName]: {
        type: config.mcp.remote.transport,
        url: config.mcp.remote.url,
      },
    },
  });
  n++;

  // Fluency skill — emitted verbatim; shared/skill.md is already a valid SKILL.md.
  emit(`${PLUGIN}/skills/kanninja/SKILL.md`, skill.raw);
  n++;

  // Workflow commands — one /kanninja:<id> per recipe.
  for (const r of recipes) {
    emit(`${PLUGIN}/commands/${r.id}.md`,
      `---\ndescription: ${r.summary}\n---\n\n${r.body}\n`);
    n++;
  }

  emit(`${PLUGIN}/README.md`, pluginReadme(src));
  n++;

  return n;
}

function pluginReadme({ config, recipes }) {
  const { product } = config;
  const cmds = recipes.map((r) => `- \`/kanninja:${r.id}\` — ${r.summary}`).join('\n');
  return `# ${product.name} plugin

${product.description}

## Commands

${cmds}

## Skill

\`kanninja\` — teaches Claude kanNINJA's vocabulary (Dojo, Kata, Column, Clan)
and the read-before-write conventions for the MCP tools.

## MCP server

Connects to the hosted kanNINJA MCP server at ${config.mcp.remote.url}.
The first tool call triggers an OAuth sign-in — no API key to manage.

---
Generated from \`shared/\` by the kanNINJA marketplace build. Do not edit by hand.
`;
}
