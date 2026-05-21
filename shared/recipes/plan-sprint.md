---
id: plan-sprint
name: Plan sprint
summary: Break a goal into Kata and lay them out on a Dojo.
keywords: [sprint, planning, breakdown, backlog]
---

Help me plan a sprint in kanNINJA.

1. Ask for the goal if I haven't given one, and which Dojo it belongs on. Run `list_boards` to match; if it doesn't exist yet, offer to create it.
2. Break the goal into Kata — each one a half-day to two-day slice of real work, with a clear title and a one-line description of what "done" means.
3. Show me the proposed list of Kata and wait for my OK. Adjust on feedback.
4. On approval, create them in one `bulk_create_tasks` call into the Backlog (or the Column I name). For a brand-new Dojo, use `create_board_with_structure` to make the board, Columns, and Kata together.
5. Report back what landed where, in kanNINJA terms.

Don't assign owners or set due dates unless I ask. Don't invent scope — if the goal is vague, ask one sharp question instead of guessing.
