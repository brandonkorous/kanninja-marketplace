# kanNINJA marketplace

Run kanNINJA — Dojos, Kata, standups — from any AI agent.

This repository is the distribution layer for the [kanNINJA](https://kanninja.com)
MCP server. One hosted server, packaged for three agent platforms from a single
source.

## Install for Claude Code

```
/plugin marketplace add brandonkorous/kanninja-marketplace
/plugin install kanninja@wizeworks
```

The first tool call opens an OAuth sign-in to kanNINJA — no API key to copy.

You get the `kanninja` MCP server (~40 tools), a fluency skill, and five
workflow commands: `/kanninja:standup`, `:plan-sprint`, `:triage`, `:recap`,
`:capture`.

## Other platforms

| Platform | Lives in | How to use |
|---|---|---|
| Claude Code | repo root (`.claude-plugin/`, `plugins/`) | `/plugin marketplace add brandonkorous/kanninja-marketplace` |
| Gemini CLI | [`gemini/`](gemini/) | `gemini extensions link ./gemini` |
| ChatGPT | [`openai/`](openai/) | Add the MCP URL as a connector — see [openai/README.md](openai/README.md) |

All three connect to the same remote MCP server, `https://mcp.kanninja.com/mcp`.

## How it's built

Everything is generated from one canonical source:

```
shared/        ← edit here. The single source of truth.
  kanninja.config.json   product, vendor, MCP endpoints, version
  skill.md               the kanNINJA fluency skill
  recipes/               standup · plan-sprint · triage · recap · capture
build/         the generator (plain Node 22+, no dependencies)
```

Rebuild after any change to `shared/`:

```
node build/build.mjs
```

**Generated — do not hand-edit:** `.claude-plugin/`, `plugins/`, `gemini/`,
`openai/`. Change `shared/` and rebuild.

Adding a recipe is a one-file edit in `shared/recipes/`. Adding a fourth
platform is one new module in `build/lib/`.

## License

MIT
