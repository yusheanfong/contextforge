# Plan mode — what `/forge-contextmap` does when it may not write

Read this only when plan mode is active. STEP 1's mode detection runs unchanged; this file says how
far into the detected mode you may go, and what the plan contains.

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

The discriminator is whether the mode has read-only work whose result is worth showing. Two modes
do, two do not, and pretending otherwise produces a plan that says "I will run the thing."

| Mode | Runs under plan mode | The plan is |
|---|---|---|
| NEW PROJECT | The interview — it is `AskUserQuestion`, which writes nothing | The scaffold file list, plus every design decision the interview settled |
| MIGRATION | The v1 `doc/` survey — reading every file to classify it is read-only | The v1 → v2 file mapping, one row per file, naming what moves where |
| SYNC | Nothing past detection. S1's interpreter probe is read-only, but S2.5's prune is a Python file written to disk | The fences that will be regenerated, the bloat signal it cannot compute yet, and that S4.5 will write `doc/diagram/architecture.html` |
| EXISTING PROJECT | Nothing past detection. The graph has to be built before E5 has anything to present | The file list it will create, including `doc/diagram/architecture.html` from E7.5 |

For SYNC and EXISTING PROJECT, print one line saying the analysis needs to write and run a script,
so the plan is a file list rather than findings. That is honest. Silently emitting a thin plan and
letting the user assume it was analyzed is not.

**The diagram render is a write, so it never happens under plan mode.** Both modes reach it — SYNC
at S4.5, EXISTING PROJECT at E7.5 — and both must name `doc/diagram/architecture.html` in the plan
as a file they will create, rather than rendering it. Name `.gitignore` alongside it: `diagram.md`
Step D1.5 appends `doc/diagram/` to it before rendering, so running in full edits a file the user
very likely tracks.

**Mark that one row conditional, and only that one.** Several gates can withhold the artifact —
missing Node 18+, missing Archify, a failing `archify doctor`, a failed spec build, a failed
deliver — so the row names none of them and reads
`doc/diagram/architecture.html — or a printed skip reason, if the render does not happen`. Naming
two of the five would promise the other three away. The `.gitignore` row needs no hedge at all: it
is attempted as soon as preflight passes, ahead of the later gates. Every other row in the table
stays a flat statement — hedging rows that are not conditional is what makes a plan unreadable.

## Filling the plan

- **What changes** — one row per file created or overwritten. Name them exactly; this is the whole
  value of the plan for a scaffolding command.
- **Decisions I made for you** — the detected mode and what selected it (the argument given, the
  docs already present, or the file counts), plus every answer the NEW PROJECT interview settled.
- **How it runs** — one line naming the fence contract: `Writes only inside graphify:auto fences;
  everything outside them is left verbatim.`
- **Not doing** — `doc/diagnosis-*.md`, always. `doc/prd.md` and `doc/task-list.md` go here only
  when the detected mode leaves them alone: SYNC always does, EXISTING PROJECT does when they
  already exist. NEW PROJECT writes both and MIGRATION rewrites them, so in those two modes they
  are *What changes* rows and listing them here contradicts the plan's own table.

## On approval

Resume at the detected mode's **first** step, not its first writing step, and follow its reference
file exactly. The read-only prerequisites the plan pass stopped short of are still prerequisites:
SYNC needs S1's interpreter and S1.5's CLI before S2.5's prune can run, and EXISTING PROJECT needs
E1 before E2. Nothing in the plan replaces those steps — the mode runs in full.

Running the mode in full includes its diagram step — S4.5 for SYNC, E7.5 for EXISTING PROJECT.
