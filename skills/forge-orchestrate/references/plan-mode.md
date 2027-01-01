# Plan mode — what `/forge-orchestrate` does when it may not write

Read this only when plan mode is active. Phases 0 and 1 only read, so they run in full. Everything
from Phase 2 on writes, so it waits for approval.

<!-- forge:shared-block plan-mode -->
**The plan describes the work and the decisions, never the pipeline that will run it.** No stage
numbers, gate names, worktrees, scripts or subagents, except as one line under *How it runs*. A plan
whose subject *is* a phased skill may still name the sections it edits.

**If the user's own `CLAUDE.md` sets a plan format, it wins wherever the two differ.**

These headings already fill the harness's Context, approach, critical-files and verification slots,
so write one set, never both. The steps this skill just ran are the exploration: do not spawn
Explore or Plan agents to repeat them, unless this skill says otherwise outside this block.

Write the plan file with exactly these headings, in this order:

```
## How it works
Plain words, for someone who has not read the code: what was asked, what will change, and why this
way. Explain a technical term in one line the first time it appears.

## What changes
| # | Change | Done when | Files |
One row per unit of work, one line per row.

## Decisions I made for you
One line each: the choice, and the alternative rejected. "none" if there were none.

## Risks
What could go wrong, worst first, one line each.

## How it runs
At most 4 lines: branch and commits, checks, what stays untouched.

## Verify
The exact commands that prove it worked.

## Not doing
What is out of scope.

## Check question
One question that shows whether the user understood the riskiest part.
```

Keep it as short as it can be and still be clear. Prefer a table to prose, cut repeats, never cut
evidence, a risk or a decision. Do not restate the request.

- **ExitPlanMode is the approval.** Do not ask for approval of *this plan* a second time. The check
  question is not an approval: if the user approves without answering it, go ahead; if they answer
  and the answer is off, explain that part again before building. A later checkpoint over content the
  plan could not have carried is a different question and is still asked.
- **On approval, resume at the phase named below** and re-run anything the read-only pass could only
  approximate.
<!-- /forge:shared-block plan-mode -->

## What runs

**0b** (resolve the request), **0c** (questions and options), **0d** (derive the branch name, but do
not create it), then **1a** and **1b**. The plan file replaces 1c.

Ask a 0c question here only when the wrong answer would waste the whole run. Smaller forks become one
line each under *Decisions I made for you*.

## Filling the plan

- **What changes** — one subtask per row, with the files 1a found. On a big job, the shared parts come first
  and each row names its area.
- **Decisions I made for you** — assumptions from 0c, the option chosen and those rejected, the branch
  name, and from a diagnosis handoff the fix direction it set. When 1a found other places, add the
  `Also used in:` line here, by the rules in 1c.
- **How it runs** also names the models, per *Which models exist* in
  [`branch-review.md`](branch-review.md), and says if code is sent to another company. Add how the
  feature will be tried, per [`try-the-app.md`](try-the-app.md). On a big job, name the leads. Ask which
  models the user wants, and use your suggestion if they approve without naming any. On the same line give the
  number of agents for lean and for full. If they pick full and that adds leads, show the new plan first.
- **How it runs** — the branch, one commit per subtask (or `--no-commit`), the checks this project
  has, and that the docs refresh at the end.
- **Verify** — each subtask's success criterion, as commands.

## On approval

ExitPlanMode was the 1c approval, so do not stop there again. The plan file is the saved plan: do not copy it. Go to Phase 2.
