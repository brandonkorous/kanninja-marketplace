// Generates the OpenAI / ChatGPT connector package under openai/.
import { resetPaths, emit } from './source.mjs';

export function buildOpenAI(src) {
  const { config, skill, recipes } = src;
  const { product, vendor, version } = config;
  let n = 0;
  resetPaths(['openai']);

  // Connector descriptor — carries the metadata an Apps SDK submission needs.
  emit('openai/connector.json', {
    name: product.name,
    description: product.description,
    version,
    vendor,
    homepage: product.homepage,
    mcp: {
      url: config.mcp.remote.url,
      transport: 'streamable_http',
      authorization: config.mcp.remote.auth,
    },
    categories: ['productivity', 'project-management'],
    suggestedPrompts: recipes.map((r) => ({
      id: r.id,
      name: r.name,
      summary: r.summary,
      prompt: r.body,
    })),
  });
  n++;

  // System instructions — the fluency skill body.
  emit('openai/instructions.md', `# ${product.name}\n\n${skill.body}\n`);
  n++;

  emit('openai/README.md', openaiReadme(src));
  n++;
  return n;
}

function openaiReadme({ config, recipes }) {
  const { product } = config;
  const prompts = recipes.map((r) => `- **${r.name}** — ${r.summary}`).join('\n');
  return `# ${product.name} — OpenAI / ChatGPT connector

${product.tagline}

OpenAI has no self-serve plugin marketplace file. kanNINJA reaches ChatGPT as
an **MCP connector** — the same hosted server Claude and Gemini use.

## Use it now (developer mode)

1. ChatGPT → Settings → Connectors → Advanced → enable Developer mode.
2. Add a connector pointing at \`${config.mcp.remote.url}\`.
3. Authorize — kanNINJA runs OAuth; no API key needed.

## Ship it to everyone (Apps SDK)

To list kanNINJA in ChatGPT for all users, submit it through the OpenAI
Apps SDK review process. \`connector.json\` carries the metadata that
submission needs — MCP URL, auth scheme, description. \`instructions.md\`
is the system guidance for the app.

## Suggested prompts

ChatGPT has no command files, so the shared recipes surface as suggested
prompts (full text in \`connector.json\`):

${prompts}

---
Generated from \`shared/\` by the kanNINJA marketplace build. Do not edit by hand.
`;
}
