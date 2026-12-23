# Plan mode — what `/forge-contextmap` does when it may not write

Read this only when plan mode is active. STEP 1 picks the mode as normal. Everything that only reads or
asks may run; every write waits for approval, including the diagram and `.gitignore`.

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

## How far each mode gets

| Mode | Runs now | The plan shows |
|---|---|---|
| NEW PROJECT | the whole interview | the files to create, and every answer that was settled |
| EXISTING PROJECT | E1 and E2: read the code and check the understanding | that understanding, and the files to create |
| MIGRATION | the survey of old docs | what moves where, one row per file |
| SYNC | S1 to S4 | the sections to change, and any mismatch, as a question |

## Filling the plan

- **What changes** — one row per file created or changed, by exact name. Always include `.gitignore`.
  If Archify is installed, include `doc/diagram/architecture.html`; otherwise say it will be skipped.
- **Decisions I made for you** — the mode, what selected it, and the interview answers.
- **How it runs** — `Writes only between the managed markers; everything else is left as it is. No
  commits.`
- **Not doing** — `doc/diagnosis-*.md`, always. `doc/prd.md` and `doc/task-list.md` too, unless this
  mode writes them.

## On approval

Do not repeat questions already answered. Go to the mode's first writing step (N2, E3, M2 or S3) and
follow its file from there.
