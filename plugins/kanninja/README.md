# kanNINJA plugin

kanNINJA turns project management into something an agent does. Create boards, break down work, move tasks, and run standups by talking to your AI instead of clicking around a UI.

## Commands

- `/kanninja:capture` — Pull action items out of notes and file them as Kata.
- `/kanninja:plan-sprint` — Break a goal into Kata and lay them out on a Dojo.
- `/kanninja:recap` — Summarize where a Dojo stands right now.
- `/kanninja:standup` — Turn your assigned Kata into a tight standup update.
- `/kanninja:triage` — Sweep a Dojo for stale, blocked, and unassigned Kata.

## Skill

`kanninja` — teaches Claude kanNINJA's vocabulary (Dojo, Kata, Column, Clan)
and the read-before-write conventions for the MCP tools.

## MCP server

Connects to the hosted kanNINJA MCP server at https://mcp.kanninja.com/mcp.
The first tool call triggers an OAuth sign-in — no API key to manage.

---
Generated from `shared/` by the kanNINJA marketplace build. Do not edit by hand.
