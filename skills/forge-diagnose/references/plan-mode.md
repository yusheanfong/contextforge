# Plan mode — what `/forge-diagnose` does when it may not write

Read this only when plan mode is active. PHASE 0 through PHASE 4 run unchanged. PHASE 5 runs too,
but its content becomes the plan body instead of a chat checkpoint, and PHASE 6 is deferred.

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

## Reproduction still happens

PHASE 2 runs in full. Plan mode forbids edits, and running the program, the failing test, a probe
script in the system temp dir or `curl` against an endpoint is not an edit — the CONTRACT already
says the caches those runs drop (`__pycache__`, `.pytest_cache`, coverage files) do not count as
modifications. Skipping reproduction would cap every root cause at `[Likely]` and strip the
diagnosis of most of its value, for no safety gained.

The confidence ceiling is set by PHASE 2's outcome, exactly as written: reproduced means the root
cause may reach `[Certain]`; not reproduced means `[Likely]` at best, and the plan says so.

## The two approval gates collapse into one

PHASE 5 asks the user to confirm, redirect, or go deeper. ExitPlanMode asks the same question.
**Asking both is the duplication that makes these plans unreadable.** So: PHASE 5's content becomes
the plan body, and ExitPlanMode is the confirmation. Do not print a checkpoint in chat and then
write a plan repeating it.

If the user redirects instead of approving, loop back to PHASE 3 or PHASE 4 with the new
information and rewrite the plan file.

## Filling the plan

- **How it works** — the symptom, whether it reproduced, and the root cause in plain words.
- **What changes** — the proposed fix, one row per file that has to change. If the fix is one edit,
  it is one row; do not pad it.
- **Decisions I made for you** — the root cause with its confidence tag, and the ruled-out branches
  with the evidence that killed each one. This is the highest-value part of the diagnosis; it does
  not get compressed away.
- **How it runs** — one line: `Writes doc/diagnosis-<slug>.md only. No code changes, no commits.`
- **Verify** — §9's before/after commands, verbatim.
- **Not doing** — the open questions, stated as unknowns.

Evidence stays as `path` → `symbol`. An unsourced claim does not enter the plan, for the same
reason it does not enter the handoff.

## On approval

Run PHASE 6: fill [`references/handoff-template.md`](handoff-template.md) from the investigation and write
`doc/diagnosis-[SLUG].md`. The plan file is not the handoff — it is scoped to this session, and the
handoff exists to be pasted into a fresh one.
