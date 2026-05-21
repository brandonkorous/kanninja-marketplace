# kanNINJA — OpenAI / ChatGPT connector

An AI-native Kanban board you can run from any chat.

OpenAI has no self-serve plugin marketplace file. kanNINJA reaches ChatGPT as
an **MCP connector** — the same hosted server Claude and Gemini use.

## Use it now (developer mode)

1. ChatGPT → Settings → Connectors → Advanced → enable Developer mode.
2. Add a connector pointing at `https://mcp.kanninja.com/mcp`.
3. Authorize — kanNINJA runs OAuth; no API key needed.

## Ship it to everyone (Apps SDK)

To list kanNINJA in ChatGPT for all users, submit it through the OpenAI
Apps SDK review process. `connector.json` carries the metadata that
submission needs — MCP URL, auth scheme, description. `instructions.md`
is the system guidance for the app.

## Suggested prompts

ChatGPT has no command files, so the shared recipes surface as suggested
prompts (full text in `connector.json`):

- **Capture** — Pull action items out of notes and file them as Kata.
- **Plan sprint** — Break a goal into Kata and lay them out on a Dojo.
- **Recap** — Summarize where a Dojo stands right now.
- **Standup** — Turn your assigned Kata into a tight standup update.
- **Triage** — Sweep a Dojo for stale, blocked, and unassigned Kata.

---
Generated from `shared/` by the kanNINJA marketplace build. Do not edit by hand.
