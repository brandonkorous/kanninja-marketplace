# kanNINJA — Gemini CLI extension

An AI-native Kanban board you can run from any chat.

This folder is a complete Gemini CLI extension.

## Install

Link it locally:

```
gemini extensions link ./gemini
```

`gemini extensions install <git-url>` expects `gemini-extension.json` at a
repo root — to use it, publish this `gemini/` folder as its own repo.

## What you get

- **MCP server** — the kanNINJA tools at https://mcp.kanninja.com/mcp, over streamable HTTP.
- **Context** — `GEMINI.md` gives Gemini kanNINJA's vocabulary and conventions.
- **Commands**

- `/kanninja:capture` — Pull action items out of notes and file them as Kata.
- `/kanninja:plan-sprint` — Break a goal into Kata and lay them out on a Dojo.
- `/kanninja:recap` — Summarize where a Dojo stands right now.
- `/kanninja:standup` — Turn your assigned Kata into a tight standup update.
- `/kanninja:triage` — Sweep a Dojo for stale, blocked, and unassigned Kata.

---
Generated from `shared/` by the kanNINJA marketplace build. Do not edit by hand.
