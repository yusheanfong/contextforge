---
name: forge-audit
description: Repo-wide over-engineering audit (/forge-audit). Use when sweeping already-landed code for accumulated bloat — dead code, unused files, duplicate implementations, oversized files — and handing back a grouped delete/simplify list. Report-only, never edits. Triggers include "/forge-audit", "audit for over-engineering", "find dead code", "sweep the repo for bloat", "what can we delete".
argument-hint: "[path] [--quick]"
allowed-tools: Read, Grep, Glob, Bash
---

# /forge-audit — Repo-Wide Over-Engineering Audit

Sweeps the codebase, or one path, for code that can be deleted or made simpler, and hands back a
grouped list with a reason for each. **Reports only: never edits, never commits, writes no file.**

`/forge-orchestrate` reviews new code as it is built. This looks at code that already landed.

## PHASE 0: Arguments

- `--quick` (or its old name `--graph-only`) → `[QUICK] = true`: skip PHASE 2, and tag every line
  `[unconfirmed]`.
- Whatever text remains is `[SCOPE]`, a path to limit the audit to. Empty means the whole repo.

### Plan mode

If you have been told to write your plan to a plan file and make no other edits, plan mode is active.
PHASE 1 only reads, so run it, then plan the rest.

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

**Filling the plan.** *What changes* lists the candidates PHASE 1 found, each tagged `[unconfirmed]`.
Never present them as findings. *How it runs* is one line: `Report-only — never edits, never commits.`
*Not doing* names tests, and files that current behaviour needs. **On approval**, resume at PHASE 2.

---

## PHASE 1: Find candidates *(the scan points, it never decides)*

`[SKILL]` is this skill's own folder. From the repo root:

```bash
node "[SKILL]/scripts/scan.mjs" "[SCOPE]"
```

No Node, or not a git repo → look for the same four things with Grep and Glob, and say in the report
that the sweep was done by hand and may have missed some.

| Section | Candidate for |
|---|---|
| `UNREFERENCED FILES` — no other file mentions its name | rung 1, whole file |
| `NAMES USED NOWHERE ELSE` — defined once, never mentioned again | rung 1 |
| `SAME NAME DEFINED IN SEVERAL FILES` | rung 2 |
| `FILES OVER 500 LINES` | a structural note, no rung |

`SCOPE_EMPTY` → the path matched no code: say so and stop. **Repeat every `... N more not shown` line in
the report**, and offer a narrower path. A cut-off list must never read as the whole list.

---

## PHASE 2: Confirm in the code *(the code decides)*

Skip if `[QUICK]`. Otherwise open each candidate, search the repo for its name, and walk this list,
stopping at the first that applies:

<!-- forge:shared-block minimal-ladder variant:audit -->
1. **Does this need to exist?** → no ⇒ **delete** (YAGNI / dead code)
2. **Already in this codebase?** → ⇒ **reuse it** (duplication — inline/collapse to the original)
3. **Stdlib does it?** → ⇒ **replace-with-stdlib**
4. **Native platform feature?** → ⇒ **use it**
5. **Installed dependency?** → ⇒ **use-dependency**
6. **One line?** → ⇒ **inline**
7. **Only then:** the minimum that works — flag speculative abstraction, unrequested flexibility,
   dead scaffolding ⇒ **simplify**
<!-- /forge:shared-block minimal-ladder -->

**Drop anything the code shows is legitimate.** The scan compares names, so expect these to be wrong:

- entry points, routes found by file name, CLI commands, plugins, dependency injection, reflection
- a library's public functions, which only outside code calls
- two different things that share a name

While a file is open, also note anything on rungs 3–6. The scan cannot find those, so do not claim the
repo was swept for them.

---

## PHASE 3: Report

**Findings**, grouped by rung:

```
[file:symbol] · rung N · [one-line reason] · action: delete | reuse | replace-with-stdlib | use-dependency | inline | simplify
```

**Structural notes**, always as a question. Large is not the same as wrong:

```
[file] · N lines · does several jobs: [which] — split it?
```

**Summary:**

```
Audit summary — scope: [SCOPE or "whole repo"]
  rung 1 (dead):        N        of which whole files: N
  rung 2 (duplication): N
  rung 3-7 (other):     N
  structural notes:     N
  confirmed: N / unconfirmed: N / dropped as legitimate: N
  not examined:         N        [omit if nothing was cut off]
```

Nothing worth flagging is a valid result. Say so plainly, and do not invent findings.

## HARD GUARDS

- **Read-only.** No edits, no git writes, no report file.
- **Never list a test**, or any file current behaviour needs. Flag real bloat, not "code I would have
  written differently".

## NOTES

- The ladder is adapted from ponytail (dietrichgebert/ponytail, MIT).
- The `<!-- forge:shared-block ... -->` markers wrap text duplicated in other forge skills on purpose,
  because each skill installs alone. Edit one copy, update the rest; the README lists them.
