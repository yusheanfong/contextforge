# Plan mode — what `/forge-orchestrate` does when it may not write

Read this only when plan mode is active. It replaces Phases 1b through 6 for the duration of the
planning pass, and takes part of Phase 0 with them — *What runs, and what cannot* below is the
list. 0b and 0c are read-only and could run; they wait for approval because with the slice blocked
nothing under plan mode consumes `[PYTHON_CMD]`.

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

## What runs, and what cannot

Run, in order: **0a** (the graph hard-stop — still the cheapest stop and still correct), **0d**
(resolve the request, including a diagnosis handoff), **0e** (the ambiguity scan — ask here, not in
the plan), **0f** (derive `[BRANCH]`, and only derive it: creating a branch is a write), then
**1a**'s decomposition rules.

**0e's threshold under plan mode: ask only when proceeding under either reading would waste the
run.** A fork that is real without being blocking — say, whether "without touching git" means no
writes or no git at all — is not a question, it is a decision. Take it, and give it one line under
*Decisions I made for you*. That is visible where the user is already reading and costs no round
trip; a question there costs one and answers nothing the plan could not have stated.

Apart from 0b and 0c, which are read-only and merely deferred, everything else is blocked because
it writes:

- **Phase 3a cannot slice.** The slice script is written to `graphify-out/.orchestrate_slice.py`
  before it runs. Under `[BACKEND] = codex` the council (1b) is blocked for the same reason — it
  writes its schema, payloads and results into `graphify-out/.orchestrate_council_<run_id>/`.
- **Phase 2** creates no branch, **Phase 4** dispatches no worker, **Phase 5** commits nothing, and
  **Phase 6** writes no `progress.txt`, `changelog.txt` or `release-readiness.md`.

## Filling the plan

- **What changes** is the 1a decomposition, one subtask per row. The *Files* column comes from
  `graphify-out/GRAPH_REPORT.md` plus grep, not from a slice — so **write that column's header as
  `Files (unsliced)`**, in the header and not in every cell, and add one line under *How it runs*:
  `File lists are estimates from the graph report; they are recomputed from the graph before any
  code is written.` The hazard is the one Phase 3a already names for the council's advisory slices:
  a list computed before the branch exists can describe a tree nobody is editing.
- **Decisions I made for you** carries whatever 0e resolved, the derived branch name, and — from a
  diagnosis handoff — the §7 fix direction you adopted.
- **How it runs**: the branch name, that it commits per subtask, `--no-commit` if set, and the
  gates you expect to run. Four lines, no gate table.
- **Verify** is each subtask's success criterion, as commands.

## On approval

Resume at **0b** (resolve `[PYTHON_CMD]`) and **0c**'s freshness note, then Phase 2 onward exactly
as written. Re-run 3a's slice for every subtask and overwrite the plan's unsliced file lists —
they were an estimate, and Phase 3a is authoritative. Under `[BACKEND] = codex`, run the council at
1b before Phase 2: it was never dispatched, so nothing has critiqued this decomposition yet.

ExitPlanMode already gave the 1c approval, so do not stop there again. **The exception is the
council:** if it changed the approved plan, ended with a finding you did not incorporate, or was
degraded, stop at 1c. The user approved a plan written before any of that existed.
