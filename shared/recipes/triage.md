---
id: triage
name: Triage
summary: Sweep a Dojo for stale, blocked, and unassigned Kata.
keywords: [triage, cleanup, review, stale]
---

Triage a Dojo for me.

1. Ask which Dojo if I didn't say. `get_board` to load its Columns and Kata.
2. Flag anything that needs attention:
   - **Stale** — no activity in 7+ days and not in a done Column.
   - **Blocked** — a blocked label, or a comment naming a blocker.
   - **Unassigned** — an active Kata with nobody on it.
   - **Overdue** — past its due date and not done.
3. Group the findings and show them to me — counts first, then the list. Don't change anything yet.
4. Offer concrete fixes (reassign, nudge a due date, move to a Column, add a comment) and apply only the ones I approve. Batch approved changes with `bulk_update_tasks`.
