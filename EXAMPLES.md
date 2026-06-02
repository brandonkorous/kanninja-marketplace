# kanNINJA — usage examples

Real prompts and what kanNINJA does with them. These run against the hosted
MCP connector at `https://mcp.kanninja.com/mcp` — the same server that powers
Claude, Gemini, and ChatGPT.

> **Vocabulary.** kanNINJA boards are *Dojos*, cards are *Kata*, columns are
> *Columns*, and teams are *Clans*. The tool names use the generic terms
> (`board`, `task`); the replies use ours.

## 1. Draft a standup

> Draft my standup from kanNINJA — what I shipped, what I'm doing today, and
> anything I'm blocked on.

**What the agent does**

- Calls **`get_my_work`** to pull every Kata assigned to you, grouped by Dojo.
- Buckets them: shipped (done Column or completed recently), in-progress,
  and blocked (label or comment naming a blocker).
- Writes a tight Yesterday / Today / Blockers report. No padding.

**What you see**

```
Yesterday
- Onboarding redesign — copy review wrapped, moved to Done.
- Acme migration — DB cutover script merged.

Today
- Onboarding redesign — wiring the email confirm step.
- Acme migration — staging rehearsal.

Blockers
- Acme migration is waiting on legal review of the DPA.
```

Tools used: `get_my_work` (read-only).

## 2. Plan a sprint in one call

> Plan a two-week sprint to ship the onboarding redesign. The Dojo is
> "Onboarding v2"; put the Kata in the Backlog Column.

**What the agent does**

- Calls **`list_boards`** to find "Onboarding v2".
- Calls **`get_board`** to read its Columns and existing Kata.
- Decomposes the goal into ~10 Kata, each a half-day to two-day slice with
  a clear "done" line.
- Shows you the plan and waits for an OK.
- On approval, files them in a single **`bulk_create_tasks`** call — one
  transactional call instead of ten.

**Why this matters**

`bulk_create_tasks` is one of kanNINJA's *composite* tools. A standard CRUD
MCP would loop ten `create_task` calls and bill ten tool turns. The composite
tool ships the whole sprint in one call — faster, cheaper, atomic.

Tools used: `list_boards`, `get_board`, `bulk_create_tasks` (composite write).

## 3. Triage a Dojo

> Triage my Acme Engineering Dojo. Flag what's stale, blocked, unassigned, or
> overdue, then help me clean it up.

**What the agent does**

- Calls **`get_board`** to load every Column and Kata.
- Flags Kata that need attention:
  - **Stale** — no activity in 7+ days, not in a done Column
  - **Blocked** — blocked label or a comment naming a blocker
  - **Unassigned** — active Kata with no owner
  - **Overdue** — past its due date
- Groups them, shows you counts and a list.
- Offers concrete fixes (reassign, nudge a due date, move Column, add a
  comment) and applies the ones you approve with **`bulk_update_tasks`** —
  one composite call instead of N.

Tools used: `get_board`, `bulk_update_tasks` (composite write).

## 4. Capture from notes

> Here are my meeting notes:
>
> [paste]
>
> Pull the real action items into the Inbox Column on the Q4 Roadmap Dojo.

**What the agent does**

- Reads the notes; extracts only the action items (drops FYIs and decisions
  that aren't tasks).
- Calls **`list_boards`** + **`get_board`** to find "Q4 Roadmap" and the
  "Inbox" Column.
- Shows you the proposed Kata — each with a verb-first title and a one-line
  description of "done".
- On approval, files them in a single **`bulk_create_tasks`** call.

Tools used: `list_boards`, `get_board`, `bulk_create_tasks` (composite write).

## The full toolset

Forty-two tools across:

- **Read (9).** `list_boards`, `get_board`, `list_tasks`, `get_task`,
  `get_my_work`, `search`, `list_comments`, `list_checklist`, `list_labels`.
- **Lifecycle.** Full create/update/delete for Dojos, Columns, Kata,
  comments, checklist items, and labels. Plus `move_task`, `assign_task`,
  `set_due_date`, `reorder_lists`, `add_label`/`remove_label`.
- **Composite.** Transactional multi-resource calls that replace a chain of
  CRUD: `create_board_with_structure`, `apply_template_to_board`,
  `bulk_create_tasks`, `bulk_update_tasks`, `duplicate_card`.
- **Integrations.** `list_connected_integrations`, `list_available_providers`,
  `get_integration_events`, `sync_integration`.

Every tool carries a `readOnlyHint` or `destructiveHint` annotation, so hosts
apply correct auto-permissions. Authentication is OAuth 2.0 with PKCE +
Dynamic Client Registration — no API key handling for end users.

## See also

- [README](README.md) — install the marketplace into Claude Code, Gemini, or
  ChatGPT.
- [kanninja.com/mcp](https://kanninja.com/mcp) — the public landing page.
