---
name: forge-orchestrate
description: Plan, build, check and commit a whole feature (/forge-orchestrate). Use when building a feature end-to-end — it writes a plain-words plan, stops for approval, branches, dispatches worker subagents (led by one lead agent per area on a big job), runs lint/test/secrets/over-engineering checks, commits per subtask, tries the feature in the app's test version, has a fresh Opus reviewer (or the model you name) check the whole branch, and refreshes the project docs at the end. Also use to execute a /forge-diagnose handoff. Triggers include "/forge-orchestrate", "orchestrate this feature", "build the next task", "run the pipeline", "execute the diagnosis".
argument-hint: "[feature | doc/diagnosis-*.md] [--no-commit] [--worker=<model>] [--reviewer=<model>|none]"
---

# /forge-orchestrate — Plan, Build, Check, Commit

Takes one feature request end to end: understand → plan → **stop for the user's approval** → branch
→ workers build it → checks → commit per subtask → try it in the test version → one review of the
whole branch → refresh the docs → report. After approval it runs
hands-off, and stops only for the cases named below.

`$ARGUMENTS` is the feature request, or the path to a `/forge-diagnose` handoff.

## CONTRACT (non-negotiable guarantees)

- **Nothing is built before the user approves the plan.** Every run, however small.
- **Local commits only**, on a feature branch. Never pushes, tags, or merges to the base branch.
  `--no-commit` makes zero git writes: changes stay in the working tree.
- **Never reports a check it did not run**, or a result it did not see (5a).
- **A secret in the diff blocks the commit.** No retry, no exception.
- **Never discards or commits the user's pending work.** A dirty tree gets a question.
- **Only ever runs the test version of the app.** Never the real one that people use, and never when it
  cannot tell which is which.
- **No code leaves this computer unless the approved plan said so**, naming the company it goes to.
- **When a doc or diagram disagrees with the code, ask the user.** Never pick a side silently.
- **The user's own `CLAUDE.md` wins** over this file wherever the two differ.
- Run each git command as its own Bash call. `||`, heredocs and `2>/dev/null` do not work in every
  shell this runs in.

**Track across phases:** `branch`, `mode`, `subtasks[]` (goal, criterion, files, deps, independent, checks,
status, `agent_id`, `commit_sha`), `leads[]` on a big job, check results, files changed, rejected findings.

**Reference files** — read each only when its row applies:

| File | Read when |
|---|---|
| [`references/plan-mode.md`](references/plan-mode.md) | plan mode is active |
| [`references/task-list-formats.md`](references/task-list-formats.md) | `doc/task-list.md` exists (0b and Phase 6) |
| [`references/worktree-mode.md`](references/worktree-mode.md) | 2+ independent subtasks, and commits are on |
| [`references/lead-mode.md`](references/lead-mode.md) | the job is big (1b) |
| [`references/no-commit.md`](references/no-commit.md) | `--no-commit` was passed |
| [`references/check-only.md`](references/check-only.md) | the user wants an answer and no change (0b) |
| [`references/branch-review.md`](references/branch-review.md) | choosing models (1c), and 5f |
| [`references/try-the-app.md`](references/try-the-app.md) | the `Try it:` line (1c), and 5e |
| [`references/release-readiness.md`](references/release-readiness.md) | Phase 6, when the project is released somewhere |

---

## PHASE 0: Understand

### 0a. Plan mode

If you have been told to write your plan to a plan file and make no other edits, read
[`references/plan-mode.md`](references/plan-mode.md) and follow it.

### 0b. Resolve the request

Strip flags first. **`--no-commit`** sets `[NO_COMMIT] = true`; read
[`references/no-commit.md`](references/no-commit.md) now. **`--worker=<model>`** and
**`--reviewer=<model>`** set `[WORKER]` and `[REVIEWER]`. So do plain words, such as "use carbon on medium
for review": take them out of the request too, and keep the effort. `[REVIEWER]` is Opus on high effort and
`[WORKER]` is Sonnet on medium effort, unless the user chose another. A worker model named without an effort
gets medium too. `[CHECKER]` is Sonnet on high effort. `[LEAD]` and `[CHECKER]` have no flag: they come from
plain words or the plan (1c).

**`[MODE]` is lean**, unless the user says "full". Lean uses as few agents as is safe, because every agent
costs the user allowance before it does any work. Full checks every subtask separately. Take the word out of
the request.

**Check only.** The user asks to find something out and change nothing → read
[`references/check-only.md`](references/check-only.md) now. Unsure whether they want changes → ask.

Then take the first that applies:

1. **Diagnosis handoff** — `$ARGUMENTS` names a `doc/diagnosis-*.md`. Read it. The investigation is
   already done, so do not repeat it:
   - `[TASK]` ← §7 *Proposed fix*, framed by §3 *Root cause*
   - `[TASK_CRITERIA]` ← §9 *Verification*: its before/after commands are the success criterion
   - `[BLAST_RADIUS]` ← §8, a hint for which files change
   - `[RULED_OUT]` ← §6, passed to every worker as "do not re-investigate"
   - Set `[FROM_DIAGNOSIS] = true` and skip 0c. If §6b lists open questions, put them to the user
     once before going on.
2. **Explicit request** — whatever text remains.
3. **Next task from the plan** — no text, and `doc/task-list.md` exists: follow *Phase 0b* in
   [`references/task-list-formats.md`](references/task-list-formats.md) and wait for confirmation.
4. Otherwise ask `"What feature should I build?"` and wait.

Store `[TASK]`, plus `[TASK_CRITERIA]` and `[TASK_FEATURE]` (its `Builds: Fn` reference) when the
task list supplies them.

### 0c. Ask only when it matters

Look for unclear **scope**, missing **success criteria**, or an unclear **affected area**.

- A wrong guess would be expensive (data loss, auth, payments, infrastructure, many files) → ask,
  with specific options.
- Cheap to undo → state the assumption in one line and go on. Do not invent questions.

**Show options when they really exist.** If there are two or three sensible ways to build this that
differ in behaviour, cost or risk, show them before the plan: one or two lines each, what each trades
off, your recommendation first and why. Wait for the pick. If there is one sensible way, say nothing
and plan it.

### 0d. Name the branch

Skip under `[NO_COMMIT]`. Slugify `[TASK]` into `[BRANCH]` = `feature/<slug>`. A diagnosis handoff
uses `fix/<slug>`, reusing the slug from its filename. Only derive it here; Phase 2 creates it. The
plan shows it, so it needs no question of its own.

---

## PHASE 1: Plan

### 1a. Find the files

Search the live code for the task's own words, in names and contents:

```bash
git ls-files
```
```bash
git grep -liE "<term>|<term>" -- . ":(exclude)doc" ":(exclude)graphify-out"
```

On a large repo, filter `git ls-files` by path instead of printing all of it. Open only what you need
to tell which files the change touches. Aim for the 1–12 files that matter, most relevant first.

**Where else is it?** When the task changes something that already exists (an icon, a colour, wording, a
layout, a behaviour, a rule, a bug), look once for its other uses: by name, by content (the drawing code, the
value, the exact words), and in similar files by the job it does. Mark each as **shared** (one source, so one
edit changes every place) or **copied**. A diagnosis handoff needs this too: its §8 lists what uses the fixed
code, not copies of the bug. Skip it for typos.

**Optional extra:** if `graphify-out/graph.json` already exists and `graphify` is installed,
`graphify query "<task in a few words>"` can suggest more files. It is a hint: it misses links in
some languages, so an empty answer means nothing. Never install, build or wait for a graph.

### 1b. Split the work

**Small or big?** Decide this first, from the files in 1a.

- **Small** — everything that is not big. This session runs the workers itself. Unsure → small.
- **Big** — two or more areas that can be built apart, each with 2+ subtasks, and in lean mode more than six
  subtasks in all. Each area gets a lead agent, which runs its own workers. Read [`references/lead-mode.md`](references/lead-mode.md) now. Not under
  `[NO_COMMIT]`: leads need branches.

If the user said which one they want, use that.

Break `[TASK]`, or each area of a big job, into ordered subtasks, six at most. More than six that cannot be
split into areas means the request should be split: say so. For each record:

- **goal** — one line
- **success criterion** — a check that can be run. Derive it from `[TASK_CRITERIA]` when that exists;
  do not invent a parallel one. For a bug it is a test that reproduces the bug.
- **files** — from 1a
- **depends on** — earlier subtasks, or `none`
- **independent** — `yes` if it can run beside its siblings
- **checks** — which of 5a apply (default: all found)

### 1c. Show the plan and stop

If the user's `CLAUDE.md` sets a plan format, use that. Otherwise:

```
Plan for [TASK] (branch [BRANCH])

How it works: [plain words — what will change and why this way; explain a technical term in one line]

1. [goal]
   done when: [criterion]   files: [paths]   after: none
2. [goal]
   done when: [criterion]   files: [paths]   after: 1

Also used in: [each other place: shared or copied]. "go" changes [which]; [which] stay as they are. [Not checked: what]
              Do you want all, only this one, or some?
Assumptions: [each guess from 0c, one line each]
Not doing: [what is left out on purpose]
Risks: [what could go wrong, worst first]
Try it: [what will be done in the test version, and how it is kept away from the real one / not possible — why]
Models: [big job only: leads by [LEAD, and its effort];] built, tried and docs refreshed by [WORKER, and its effort]; checked by [CHECKER]; final review by [REVIEWER, and its effort] ([not a Claude model: sends this branch's code to <company>])
        Which models do you want? "go" uses these. Available: [models]
Agents: lean, [N] ([who]); full, [N] ([what it adds]). "go" uses lean, "go, full" the other.

Nothing has been changed yet. Reply "go" to build this, or tell me what to change.
Check question: [one question that shows whether the riskiest part was understood]
```

**Always include the `Try it:`, `Models:` and `Agents:` lines**, in any plan format, and `Assumptions:` and
`Not doing:` when they have something in them. Fill the first from
[`references/try-the-app.md`](references/try-the-app.md). For the second, read *Which models exist* in
[`references/branch-review.md`](references/branch-review.md). **The user picks the models**, so ask with the
plan, in the same stop. Do not ask again about one they already named.

**Include `Also used in:` whenever 1a found other places**, in any plan format. Otherwise the user finds out
after the build that one page changed and four did not, or that all five did.

- The subtasks do exactly what the line says "go" does. Recommend one choice. If the user already said "only"
  or "all", show the places and leave the question out. Naming one page is not an answer: they may not know
  about the others.
- For copies, offer one shared version as another choice. It is never part of "go" unasked.
- "Only this one" of something shared → the shared source stays as it is, and this place gets its own version.
- A bug in shared code is fixed at its source, so there is no question: list the places that change with it.
- Record the answer with the approved plan: what changes, and what stays on purpose.

**End your turn and wait.** Do not create the branch, dispatch a worker or edit a file first.

- **Approved** → Phase 2. "go" without answering the check question is still approval. If they answer
  and the answer is off, explain that part again first.
- **"go, full"** → approval too, unless full turns a small job into a big one. Those leads were never shown:
  give the new plan and wait again.
- **Changes requested** → revise, show the whole plan again, wait again.
- **Declined** → stop.

An answer to 0b or 0c is not approval: neither showed the plan. If nobody can reply, stop with the
plan printed. Silence is never approval.

**Save the approved plan** with the Write tool after Phase 2's dirty-tree check, as it was shown, with the answers given with the "go", in
`doc/proof/[branch name without slashes]/plan.md`. No `doc/` → a temporary folder; check only →
`[SCRATCH]/plan.md`; plan mode → the plan file it already wrote. Add each change agreed later before going
on. For 5f and after any pause, read the plan from this file, not from memory. It is a record, never an
approval: a rerun adds its own plan below the earlier one, after its own "go".

**If the plan breaks later** — it needs a file or an approach the user did not approve — stop,
explain, and agree the change before going on.

---

## PHASE 2: Branch

Skip under `[NO_COMMIT]`.

1. **Dirty tree?**

   ```bash
   git status --porcelain
   ```

   If anything is listed, ask: stash it (`git stash push -u`) or stop.

   **ContextForge's own files do not count as dirty**, and stashing them would take the docs away from
   the workers. Its block in `.gitignore`: carry it over, and commit it first on the new branch as
   `chore: keep local docs out of git`. An untracked `CLAUDE.md` or `doc/`: leave it where it is. The
   docs refresh adds the block.

2. **Resolve the base branch as `[BASE]`** — it is the new branch's start point:

   <!-- forge:shared-block base-branch -->
   Resolve the repository's base branch as `[BASE]`. It is `main` on some repos and `master` on
   others — detect it, never assume. Run these as **separate Bash calls** (`||` is not available in
   PowerShell 5.1) and take the first that answers:

   ```bash
   git symbolic-ref --quiet refs/remotes/origin/HEAD
   ```

   Prints `refs/remotes/origin/<name>` — strip the prefix to get the name. A silent non-zero exit
   means there is no remote HEAD to read; move on.

   ```bash
   git rev-parse --verify --quiet refs/heads/main
   ```

   ```bash
   git rev-parse --verify --quiet refs/heads/master
   ```

   `--quiet` is what makes a missing ref silent without `2>/dev/null`, which the portability
   contract bans — read the exit code, not the output.

   A probe only counts as answering if the name it yields exists as a **local** branch — the first
   probe reads a remote ref, which can name a branch that was never checked out here or was deleted
   locally. Confirm before accepting the name, and if the confirmation fails, keep going down the
   list rather than stopping:

   ```bash
   git rev-parse --verify --quiet refs/heads/[BASE]
   ```

   If the first probe found nothing and **both** `main` and `master` exist locally, ask which one
   with AskUserQuestion. Guessing here merges the work into the wrong branch.
   <!-- /forge:shared-block base-branch -->

   If nothing resolves, print `ℹ️ Base branch not resolved — branching from HEAD.`, branch from HEAD
   and skip step 4.

3. **Create the branch from `[BASE]`, by name.** Probe first:

   ```bash
   git rev-parse --verify --quiet refs/heads/[BRANCH]
   ```

   - **It exists** → this is a rerun. `git checkout [BRANCH]` and say so. Re-run 1a: the files may
     have moved on.
   - **It does not** → check whether HEAD carries commits `[BASE]` lacks:

     ```bash
     git log --oneline [BASE]..HEAD
     ```

     Empty: `git checkout -b [BRANCH] [BASE]`. Not empty: ask whether to start from `[BASE]` or stack
     on the current branch. A bare `git checkout -b` would quietly carry those commits into this
     feature, and later into `[BASE]`.

4. **Is the branch behind?** Best effort; a repo with no remote fails the fetch, which is fine.

   ```bash
   git fetch
   ```
   ```bash
   git merge-base --is-ancestor origin/[BASE] HEAD
   ```

   With no `origin/[BASE]`, use local `[BASE]`. Non-zero means a merge conflict is likelier: print
   one warning line and go on.

---

## PHASE 3: Prepare each worker's brief

A worker sees only its brief, never this session. Build it from the subtask's goal, success
criterion, files, the plan's risks that touch it, and the `Also used in:` answer (which places change, which
stay as they are), then:

**Doc paths, not doc text.** List `doc/*.md` once per run, from the file system rather than git, and
name only files that exist. With no `doc/`, skip this and drop the `FIRST` block below.

**Give doc paths as absolute paths into the main checkout.** `doc/` is usually git-ignored, so a
worktree has no copy of it, and a relative path there finds nothing.

<!-- forge:shared-block source-doc-map variant:dispatch -->
- **Always:** `doc/architecture.md`, `doc/solution-structure.md`, `doc/coding-standard.md`, and
  `doc/prd.md` if it exists (small — it's the scope guard for spec compliance)
- **Always, but only the entries for the files being changed:** `doc/code-notes.md`
- **Always, if it exists:** `doc/mistakes.md` (short — what went wrong before, so it is not repeated)
- UI/screen/widget/view/component sources → `doc/design-brief.md` + `doc/app-flow.md`
  (v1 fallback: `doc/ui-guideline.md` if the project hasn't migrated)
- controller/service/handler/endpoint/route/api sources → `doc/api-contract.md`
  + `doc/backend-schema.md` if it exists
- entity/model/enum/domain sources → `doc/domain-model.md` + `doc/backend-schema.md` if it exists
- auth/token/permission/role sources → `doc/security.md`
<!-- /forge:shared-block source-doc-map -->

Exception: paste `doc/design-brief.md` in full for a UI subtask. It is about a page, and the design
check fails on a miss.

Then add this block verbatim:

<!-- forge:shared-block minimal-ladder variant:payload -->
```
FIRST — before writing any code, read these. They are binding for this subtask:
  [one existing doc per line, absolute path, each with a short what-it-is]
Read the PRD only if this subtask names a `Builds: Fn` reference above.

- Open the files listed first. You may open about 3 more source files. If you need more than that, stop and
  report NEEDS_CONTEXT with what you found. Edit only what THIS subtask needs.
- You re-read everything you have opened at every step, so keep it small: only the lines you need from a long
  file, only totals and failures from a command, and several reads in one step. Sort many images with a
  script and open only a few.
- Test first, for any new behaviour or bug fix: write the test, run it, and watch it fail for the
  right reason (the behaviour is missing, not a typo or import error). Then write the code and run it
  again. If there is no test runner, or the change is docs, config or styling only, say so instead.
- Test what the user would notice, once: the success criterion, the likely mistake, and anything that
  could lose data or money or open the real version. Never write a test that repeats the source (a copy
  of the stylesheet, a settings table or a list of names): it breaks on every edit and catches nothing.
  How a screen looks is checked with a screenshot, not a test.
- Keep lint/style clean — match the project's existing conventions.
- UI subtasks: use ONLY doc/design-brief.md tokens and components — no ad-hoc hex values, font
  sizes, spacing values, or one-off components. Need something new? Report it; don't invent it.
- Write NO comments or docstrings in code, tests included. Use clear names instead. Keep only what a
  tool reads (lint and type directives, licence headers, doc comments the project's own lint or doc
  build requires). Leave existing comments alone, unless your change makes one false: then fix or
  remove that one. A reason the code cannot show goes in your report as a NOTE.
- Do NOT edit secrets, .env files, lockfiles, generated files or vendored code. If the subtask needs
  that, stop and report NEEDS_CONTEXT: only the user can allow it.
- Never start, open or call the real (production) version of the app or its data. Tests use made-up data.
- The user has already chosen where this change applies, so do not search for more places. If you find one this
  brief does not name, or a shared file whose edit would change one, stop BEFORE editing it and report
  NEEDS_DECISION with the places.
- Fix the cause, never hide the problem: no skipped test, ignored error, retry, longer timeout or hardcoded
  value to get past a failure. Only a workaround works, or the real fix is much bigger than this subtask →
  stop and report NEEDS_DECISION.
- Change an existing test only when the approved behaviour changes it. Never loosen or delete one to make
  the code pass.
- Do NOT git commit and do NOT touch unrelated code.
- If you lack context to proceed, stop and report NEEDS_CONTEXT with what's missing.
- Return: files changed, a short summary, the line that shows the test failing first, the passing totals, each
  existing test you changed (`path — what — why`, or "none"), and
  NOTES: `path — name — why it is this way`, one per line, or "none". Only what would surprise the
  next reader.

Write lean. Before each piece of code, walk this list and stop at the first that applies:
  1. "Does this need to exist?" → skip it (YAGNI)
  2. "Already in this codebase?" → reuse it, don't rewrite
  3. "Stdlib does it?" → use it
  4. "Native platform feature?" → use it
  5. "Installed dependency?" → use it
  6. "One line?" → one line
  7. Only then: the minimum that works
GUARD: this list never removes tests, or any file the success criterion needs.
```
<!-- /forge:shared-block minimal-ladder -->

A worker that only investigates gets its own limits in place of the first two lines: one question, the files
and results to start from, how many more it may open, and when to stop looking.

If `[RULED_OUT]` exists, append: "Already ruled out by the diagnosis — do not re-investigate:
[list]."

---

## PHASE 4: Build

Dispatch each brief with the Agent tool, `subagent_type` `general-purpose`, and
`model` and `effort` from `[WORKER]`, as approved in the plan. Always pass the effort: left out, the worker
runs at whatever the default is.

**A big job** → follow [`references/lead-mode.md`](references/lead-mode.md) L3 to L7 instead of the rest of
this phase and 5a to 5d, then go to 5e. The leads follow those parts for their own areas.

**Record every worker's agent ID** in its subtask. 5c resumes that worker instead of starting a new
one. Workers edit, test and report. They never commit.

- **2+ independent subtasks, commits on** → worktree mode. Follow
  [`references/worktree-mode.md`](references/worktree-mode.md) for dispatch, commit, merge-back and
  cleanup.
- **Everything else** → work in the current checkout. Run dependent subtasks one after another,
  passing forward a few lines on what changed, never a transcript.

If a worker reports:

- **NEEDS_CONTEXT** → supply it and resume. If it needs permission for a protected file, ask the user.
- **NEEDS_DECISION** → ask the user, with the places or the workaround and your recommendation. Add the answer
  to the saved plan (1c), so the reviewers see it, then resume the worker.
- **BLOCKED** → more context, a stronger model, or a smaller split. If the plan itself is wrong, go
  back to the user. Never retry unchanged.

**An agent stopped by a usage limit** → every agent shares that limit, so start nothing until it resets. Tell
the user when that is, what is finished, and where the plan is saved. Afterwards, look at what was saved first: the plan (1c), commits, uncommitted
edits, findings files. Continue only what is missing, in the same agent if it still answers, otherwise in a
new one that gets what was saved. Never start the whole job again.

---

## PHASE 5: Check

**Full:** after each worker returns: 5a, then 5b, then commit.

**Lean:** after each worker returns: 5a, then commit. The review comes once, later:

- **Small job** → 5f is the review. No separate checker. If the user asked for no final review, run 5b once
  after the last subtask instead.
- **A lead's area** → 5b once, after the area's last commit.
- **Do not wait with these.** They get 5b before their commit in lean mode too, because later work is built
  on them or nothing else would catch a mistake: shared parts (lead-mode L3); anything that touches payments,
  logins or permissions, changes how data is stored, or deletes it; every subtask in a project with no tests.

### 5a. Run the checks

Find the project's tools from its manifests (`package.json`, `pyproject.toml`, `go.mod`, `*.csproj`
…), **or** from a `tests/` or `spec/` directory plus a runner on PATH. A missing manifest does not
mean missing tools. Run what exists, and report what does not as `skipped` with the reason. Print only the
totals and the failures.

**Only results printed by a command this session ran count.** A worker's or reviewer's claim about
tests is something to check, never a result: it may not reach a commit message, a doc or the report.
If a reviewer reports a failure your own run does not reproduce, that is not a failure; say what you
saw.

1. **Lint / style** — `eslint`, `ruff check`, `dotnet format --verify-no-changes`, `go vet` …
2. **Tests** — first make sure they cannot reach anything real. If `doc/how-to-check.md` or the code shows
   that a test could call a real payment, email, database or account, run them with that setting removed
   or pointed at a fake. If that is not possible, do not run them: ask. Then they must pass before a
   commit. An import or collection error is a `fail`, not a skip;
   retry once with `PYTHONPATH=.` for a Python repo with no manifest. **No test runner at all?** The
   success criterion cannot be verified, so never record a pass. Ask once:
   ```
   ⚠️ No test runner detected — I can't verify "[success criterion]" actually works.
      Proceed and commit unverified, or stop here?
   ```
   Record `unverified — no test tooling` either way.
3. **Coverage** — if the runner supports it. Enforce a threshold only if the repo sets one.
4. **Dependency scan** — `npm audit`, `pip-audit`, `dotnet list package --vulnerable` …
5. **Secrets** — `gitleaks` if installed, else search the diff for API keys, tokens and private keys.
   Report which one ran. **A finding is a hard block:** do not commit and do not enter the fix loop,
   because a retry cannot un-leak a secret. Show the location, never the value, and wait for the user.
6. **SAST** — `semgrep --error` if installed.

### 5b. One read-only reviewer

Dispatch one subagent, with `model` and `effort` from `[CHECKER]`, for all the review checks. It runs the diff itself, so
the diff never fills this session. Say in the brief: never change the project, not even to put it back; to try a change, copy
the project to a new temporary folder and use absolute paths there. A copied worktree still shares its git
storage with the real project, so in a copy never run a git command that writes (`stash`, `checkout`,
`restore`, `reset`, `commit`): get old code with `git show <commit>:<path>` and write it to the copy's file.

**Check that it changed nothing.** Before it starts, note `git rev-parse HEAD`, `git status --porcelain` and
`git diff HEAD | git hash-object --stdin` in the checkout it reviews. Run them again when it returns. A
difference → stop and show the user.

**Tell it what to check.** You planned this work, so you know where it can go wrong. Write up to 5 `MUST CHECK`
questions, each with its path: where parts meet, the edge cases, what the plan called a risk, what a worker was
unsure of. Ask, never say what you expect: a reviewer told that something is fine agrees. It answers each one,
then looks once through the rest of the diff for what is not on the list, because a list has blind spots.

**The diff command must point at the right place**, or the reviewer passes an empty diff:

- lean, after the commits: `git diff [BASE]...HEAD`, or `git diff [START]...HEAD` for a lead's area
- current checkout: `git diff -- [files]`, plus a direct read of any new untracked file
- worktree mode: `git -C <worktree abs path> diff -- [files]`
- `[NO_COMMIT]`: see [`references/no-commit.md`](references/no-commit.md)

For each file run `git check-ignore -q <path>`. Exit `0` means ignored: `git diff` shows nothing for
it, so list it as `NO-DIFF PATHS` and have the reviewer read the whole file. Exit `128` is an error:
stop and report it. Run the diff with `--stat` first: an empty one is the wrong command, never a pass. Never run `git diff --` with an empty file list.

The brief carries the goal and success criterion of each subtask in the diff, what the user chose about other
places or a workaround, the `MUST CHECK` questions, the diff command, the no-diff paths, this list, and the checks below.

<!-- forge:shared-block minimal-ladder variant:review -->
1. Does this need to exist? → shouldn't (YAGNI)
2. Already in this codebase? → should have reused it
3. Stdlib does it? → should have used it
4. Native platform feature? → should have used it
5. Installed dependency? → should have used it
6. One line? → should be one line
7. Only then: the minimum that works
<!-- /forge:shared-block minimal-ladder -->

1. **Spec** — does the diff do exactly what was asked, nothing missing, nothing extra? With a
   `Builds: Fn`, read `doc/prd.md` and check against it. From a diagnosis, check against its §7.
   (Doc paths in this brief are absolute too.)
2. **Quality** — is it well built? Would each new test fail without the change? Was an existing test loosened
   or deleted when the approved behaviour did not need it? That is a failure. Does the diff add a
   comment or docstring that no tool needs? That is a failure: the reason belongs in the notes.
   A missing test is a failure only for behaviour, data, money or safety, never for how a screen looks.
   Does the diff hide a problem (skipped test, ignored error, retry, longer timeout, hardcoded value)
   instead of fixing its cause? That is a failure, unless the user approved that workaround.
3. **Over-engineering** — walk the list above and return a delete-list. Never list a test, or a file
   the success criterion needs. One exception: a test that repeats the source, or checks exactly what
   another test already checks. A separate version the user chose to keep is not duplication.
4. **Design** — UI subtask with a `doc/design-brief.md`: every colour, font size, spacing and radius
   is one of its tokens, and every component is one of its components.

It returns only:

```
VERDICT: PASS | FAIL
MUST CHECK:  each question — OK | WRONG, with the path:line that shows it
FAILURES:    path:line — what is wrong, with the exact offending value, or "none"
DELETE-LIST: path:line — reason, or "clean"
NO-DIFF REVIEWED: paths, or "none"
```

### 5c. Fix loop

**Check each finding before acting on it.** Open the cited lines. A reviewer can be wrong, and a
worker will obey a wrong finding.

- **Right** → it goes to the worker.
- **Wrong** → reject it, with the code line or command output that shows why, and list it in the
  report. Never drop one silently.
- **Cannot tell** → treat it as open and say so in the report. If it matters to safety or data, ask.

Send failed checks and accepted findings to the **same** worker with `SendMessage` and its
`agent_id`; its context is intact, so send only the errors. Start a new worker only if that one is
gone. Then re-run 5a and 5b.

**Already committed (lean)** → start one new worker for all the accepted findings, with only their `path:line`,
what is wrong, and the test command. The first worker's checkout may be gone, and waking it means paying for
all it read again. Then 5a, 5b on the uncommitted fix only, and commit it as `fix: [what]`.

**Stop when the same check fails twice.** One failure gets one fix attempt. If that check fails
again, stop, explain what was tried, and ask. If each round fails a *different* check, stop after 3
rounds in total. Secrets never enter this loop.

**Small leftovers do not stop the build.** If the tests pass and what is left after the fix cannot
change what the app does, lose data or weaken safety (a test for looks, a name, a wording), go on and
list it in the report under `Left open`. Unsure whether it is small → it is not.

A design value the subtask truly needs goes into `doc/design-brief.md` first, with the user's
agreement. Never hardcode it.

### 5d. Commit

Skip under `[NO_COMMIT]`. In worktree mode follow
[`references/worktree-mode.md`](references/worktree-mode.md). Otherwise this session commits, one
subtask at a time, in the repo's own message style (`git log --oneline -10`):

```bash
git add [exact files this subtask changed]
```
```bash
git commit -m "[subtask summary]" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
```

Never `git add -A`. If two subtasks changed the same file, commit them together.

**A commit that is refused or needs approval** → the user's setting decides. Leave the files staged, give
the exact command, and wait before starting a subtask that touches the same files. Never reach the
commit another way.

### 5e. Try the app

After the last subtask is committed, use the feature in the **test version** of the app, following
[`references/try-the-app.md`](references/try-the-app.md). Skip it only when nothing a person can see or
run changed, and say so.

### 5f. Review the whole branch once

After 5e, and before the docs. Skip only when the user asked for no final review. On a small lean job this is
the only review, so it also gets the checks listed there. Follow
[`references/branch-review.md`](references/branch-review.md): send the branch, prove or reject each finding, recheck the rejections once, and give what is left to the user. If a fix
changes what a person sees, try that action again.

---

## PHASE 6: Finish

1. **Refresh the docs.** Only if `doc/architecture.md` exists and the `forge-contextmap` skill is
   available; otherwise record `Docs: not refreshed — [reason]` and go to step 2.

   Get the starting commit with `git merge-base [BASE] HEAD` (under `[NO_COMMIT]`,
   `git rev-parse HEAD`). Dispatch one `general-purpose` subagent, with `model` and `effort` from `[WORKER]`:

   > Invoke the `forge-contextmap` skill (it may be listed as `contextforge:forge-contextmap`) with
   > the arguments `sync --from <sha> --no-changelog`. Do not commit. Return its DOCS, DIAGRAM and
   > MISMATCHES lines exactly.

   If that subagent has no Skill tool, invoke the skill here.

   - **MISMATCHES** → a doc or diagram says something the code does not. Ask the user about each:
     what the doc says, what the code does, with paths, and which is right. If the doc is out of
     date, fix the doc. If the code is wrong, that is new work: record it, do not fix it here. If
     nobody can answer, change neither and list it in the report.
   - **It failed** → the feature still stands. Undo the tracked doc files it changed with
     `git restore -- [those files]`. Git cannot undo an ignored file, so name those in the report,
     with the reason.
2. **Record the notes and progress**, only if `doc/` exists. Add each worker's NOTES to
   `doc/code-notes.md` (create it if missing), as `- **name** — why` under a `## path/to/file` heading,
   in plain words a person can read. Correct an entry the work made wrong instead of adding a second.
   With no `doc/`, list the notes in the report. Then update `doc/progress.txt`, append to
   `doc/changelog.txt` (`Date | Change | Description`), and tick the task list per
   [`references/task-list-formats.md`](references/task-list-formats.md) when there is one. Test
   counts follow 5a's rule.
3. **Learn from mistakes**, only if `doc/` exists. For each accepted finding, and each time 5e found
   something broken, add a line to `doc/mistakes.md` (create it if missing):
   `Date | Kind of mistake | Where | What catches it now: a test, a rule, or nothing`.

   **The same kind twice, with nothing that catches it → suggest one automatic check** in the report: what
   it would catch, and the cheapest that works, in this order: a rule in the linter or type checker the
   project already has, a test, a line in `CLAUDE.md`. Do not add it. The user decides, and it is then a
   request like any other. Once a check exists, delete the lines it covers.
4. **Release readiness**, only if `doc/` exists and the project is released somewhere: it has a CI file,
   a Dockerfile, a hosting or app-store setup, or its docs name one. Then write
   `doc/release-readiness.md` per [`references/release-readiness.md`](references/release-readiness.md).
   An app that only runs on the user's own computer gets no such file.
5. **Commit the documents**, so the branch ends clean and `/forge-merge` does not stop on them. Skip
   under `[NO_COMMIT]`. Stage by name only: `.gitignore` if step 1 changed it, and the docs steps 1–4
   wrote **that git already tracks** (`git ls-files -- CLAUDE.md doc`). A doc git does not track is the
   user's private working file: never add it, unless `.gitignore` says
   `# ContextForge docs are shared on purpose`. Never add `doc/proof/`. Nothing to stage → no commit.

   ```bash
   git commit -m "docs: record [TASK]" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
   ```

   Run `git status --porcelain` and name anything this run left behind.
6. **Clean up worktrees** per [`references/worktree-mode.md`](references/worktree-mode.md), or L8 of
   [`references/lead-mode.md`](references/lead-mode.md) on a big job. Do this on
   every early stop too, but a worktree holding uncommitted work is reported and left in place, never
   removed.
7. **Report** what this session observed:

   ```
   /forge-orchestrate — [TASK]
   Ready to merge: [yes / yes, but not checked: what / not yet — why]

   Branch:  [BRANCH]
   Commits: [sha] — [summary], one per line
   Changed: [path] — [what and why], one per line

   Checks:
     lint        [pass / fail / skipped — reason]
     tests       [N passed / fail / unverified — no test tooling]
     coverage    [N% / skipped — reason]
     dep-vuln    [clean / N findings / skipped — reason]
     secrets     [clean, by gitleaks / clean, by pattern search only / skipped — reason]
     SAST        [clean / N findings / skipped — reason]
     over-eng    [clean / N deleted]

   Tried it: [action — WORKS / BROKEN, with the proof, one per line / NOT TRIED — reason]
   Final review: [model — N found: N fixed, N rejected, N for you / not done — reason / skipped]
   Rejected findings: [finding — why it was wrong], or "none"
   Left open: [small thing not fixed — why it is safe to leave], or "none"
   Notes:   [N added to doc/code-notes.md / none]
   Docs:    [files refreshed / unchanged / not refreshed — reason]
   Diagram: [path / unchanged / skipped — reason]

   Suggested check: [the repeated mistake, and what would catch it — leave out if none]

   Next: [yes: review the branch, then run /forge-merge to land it / otherwise: what has to happen first]
   ```

   From a diagnosis, add `Fixes: doc/diagnosis-<slug>.md`. Under `[NO_COMMIT]`, replace the branch and
   commits with `Mode: --no-commit — changes left in your working tree`, and say `Ready to commit`.

   **Ready to merge** is this session's call, from the lines under it, never a reviewer's. `not yet` when a
   check failed or found something, `Tried it` is BROKEN, or a finding, mismatch or secret waits for the user. `yes, but not
   checked` when tests are unverified, the final review was not done or skipped, or `Tried it` is NOT TRIED
   for any reason but "nothing a person can run changed". `yes` only when everything ran and passed. A check skipped because the project has no tool for it,
   and the `Docs` and `Diagram` lines, do not change it.

---

## NOTES

- The `<!-- forge:shared-block ... -->` markers wrap text duplicated in other forge skills on
  purpose, because each skill installs alone. Edit one copy, update the rest; the README lists them.
- The minimal-code list is adapted from ponytail (dietrichgebert/ponytail, MIT). Test-first, checking
  review findings before acting, and showing options first are adapted from superpowers
  (obra/superpowers, MIT, © 2025 Jesse Vincent).
