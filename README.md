# ContextForge

Six Claude Code skills that share one live knowledge graph: scaffold the workflow, execute features against it, land them, sweep it for bloat, diagnose what breaks, and catch up in plain English — all reading the same map of your codebase.

```
/forge-contextmap   → scaffold docs + build the graph   (start here)
/forge-orchestrate  → execute a feature against the graph
/forge-merge        → land the verified branch, prove it landed, delete it
/forge-audit        → sweep the repo for over-engineering
/forge-diagnose     → find root cause, change nothing, hand off
/forge-summary      → plain-English catch-up: this session, or this codebase
```

`/forge-contextmap` is the entry point: it builds the graph. `/forge-orchestrate` and `/forge-audit` hard-stop until it has.

The other three run without it. `/forge-diagnose` uses the graph when present and greps when not, so a bug is never blocked behind a graph build. `/forge-merge` reasons about git refs rather than code, so it runs in any git repo. `/forge-summary` only reads and explains, so it runs anywhere — including a repo ContextForge has never touched.

---

## Quickstart

Install (plugin, both commands in your terminal):

```bash
claude plugin marketplace add https://github.com/yusheanfong/contextforge.git
claude plugin install contextforge@contextforge
```

Then, inside your project:

```
/forge-contextmap          # once — scaffolds doc/ + CLAUDE.md, builds the graph,
                           # and in existing-project mode only, with Node 18+ and Archify,
                           # renders doc/diagram/architecture.html
/forge-orchestrate         # builds the next task off doc/task-list.md, on a branch
                           # (`codex` mode still runs but is no longer supported)
                           # → review the diff
/forge-merge               # lands that branch, verifies it, deletes it
/forge-contextmap sync     # pulls the fresh graph back into your docs, and redraws the
                           # diagram when Node 18+ and Archify are present
/forge-summary             # lost the thread? plain-English recap of this session
                           # add `project` for what the codebase is, instead
```

Repeat the middle three per task.

A plugin install namespaces these as `/contextforge:forge-…`, so the bare names above won't
autocomplete — see [Names are namespaced](#install-as-a-plugin-recommended). Asking by intent works
either way. Prefer copying files over a plugin install? See
[Manual install](#manual-install-copy-the-skills). Want to know what each step actually does? See
[The Loop](#the-loop).

---

## Contents

- [What It Does](#what-it-does)
- [Install](#install) — [plugin](#install-as-a-plugin-recommended) · [manual](#manual-install-copy-the-skills) · [requirements](#requirements)
- [The Loop](#the-loop)
- [The Six Skills](#the-six-skills)
  - [/forge-contextmap — Scaffold the Docs, Build the Map](#forge-contextmap--scaffold-the-docs-build-the-map)
  - [/forge-orchestrate — Execute With the Map](#forge-orchestrate--execute-with-the-map)
  - [/forge-merge — Land It and Clean Up](#forge-merge--land-it-and-clean-up)
  - [/forge-audit — Sweep for Over-Engineering](#forge-audit--sweep-for-over-engineering)
  - [/forge-diagnose — Find the Root Cause, Hand It Off](#forge-diagnose--find-the-root-cause-hand-it-off)
  - [/forge-summary — Catch Up in Plain English](#forge-summary--catch-up-in-plain-english)
  - [Flags](#flags) · [When it stops vs. runs hands-off](#when-it-stops-vs-runs-hands-off)
- [What Gets Created](#what-gets-created)
- [How It Works](#how-it-works)
- [For Maintainers](#for-maintainers)

---

## What It Does

Claude Code starts every session cold. It reads `CLAUDE.md` (auto-loaded, ~600 tokens) to know what it's building. Generic placeholders mean generic decisions.

ContextForge replaces those placeholders with architecture extracted from your actual code. Six workflows — scaffold, execute, land, audit, diagnose, catch up — then read from that same extracted map, instead of from whatever happens to be in the session's context window.

---

## Install

All six are packaged as **skills**: a thin `SKILL.md` plus `references/` files loaded only on the
branch that needs them. That is progressive disclosure — a single-tree run never reads the worktree
instructions, and a project with no task list never reads the tick rules.

There is **no `.claude/commands/` directory**, because a skill is already a slash command.
`user-invocable` defaults to `true`, so each one appears in the `/` menu — as
`/contextforge:forge-<name>` via the plugin, or `/forge-<name>` if you copy the files. The
`description` also lets Claude reach for a skill on intent: "sweep this repo for dead code" gets you
`/forge-audit` without typing the slash.

**Coming from a pre-skill install?** These skills do not upgrade your old
`~/.claude/commands/forge-*.md` files — install from the block below, then delete the stale
commands: see [Upgrading from a pre-skill install](#upgrading-from-a-pre-skill-install).

### Install as a plugin (recommended)

This repo is also a Claude Code **plugin marketplace**. Two commands in your terminal:

```bash
claude plugin marketplace add https://github.com/yusheanfong/contextforge.git
claude plugin install contextforge@contextforge
```

Or the same two inside a Claude Code session, as `/plugin marketplace add …` and
`/plugin install contextforge@contextforge`.

All six skills arrive together, in every project, and stay in sync with this repo — see
[Updating](#updating).

The shorthand `yusheanfong/contextforge` also works in place of the URL, but it clones over **SSH**
by default, so it fails without a GitHub SSH key. Use the full HTTPS URL above, or set
`CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` before using the shorthand.

**Names are namespaced.** Plugin skills carry the plugin name, so they appear as:

```
/contextforge:forge-contextmap
/contextforge:forge-orchestrate
/contextforge:forge-merge
/contextforge:forge-audit
/contextforge:forge-diagnose
/contextforge:forge-summary
```

Bare `/forge-audit` won't autocomplete after a plugin install. Intent still works — "sweep this repo
for dead code" reaches `/forge-audit` without typing anything. Where this README and the skills
themselves say "run `/forge-contextmap` first", they mean `/contextforge:forge-contextmap`.

### Manual install (copy the skills)

No plugin system involved — the six skill directories are plain files.

**Global** — available in all projects:

```bash
git clone --depth 1 https://github.com/yusheanfong/contextforge /tmp/contextforge
mkdir -p ~/.claude/skills
cp -R /tmp/contextforge/skills/. ~/.claude/skills/
rm -rf /tmp/contextforge
```

**Project-level** — this project only:

```bash
git clone --depth 1 https://github.com/yusheanfong/contextforge /tmp/contextforge
mkdir -p .claude/skills
cp -R /tmp/contextforge/skills/. .claude/skills/
rm -rf /tmp/contextforge
```

> Pick one or the other. For skills, **personal (`~/.claude/skills/`) overrides project
> (`.claude/skills/`)** when both define the same name — the reverse of how `settings.json`
> precedence works. Install globally *or* per-project, not both, or the project copy is dead weight.

Copied skills keep their bare `/forge-*` names — no `contextforge:` prefix.

### Install one only

Manual install only; the plugin ships all six. Supported — every shared block is duplicated inside
each skill dir precisely so one skill works standalone (see [For Maintainers](#for-maintainers)):

```bash
git clone --depth 1 https://github.com/yusheanfong/contextforge /tmp/contextforge
mkdir -p ~/.claude/skills
cp -R /tmp/contextforge/skills/forge-orchestrate ~/.claude/skills/
rm -rf /tmp/contextforge
```

Start with **`forge-contextmap`** regardless — the others depend on the graph it builds.

<details>
<summary><b>Updating, switching, upgrading, uninstalling</b> — the maintenance paths, expand when you need one</summary>

### Updating

**Plugin install:** the plugin declares no pinned `version`, so every commit pushed here counts as a
new version and Claude Code's background refresh picks improvements up on its own. To pull them
immediately:

```bash
claude plugin marketplace update contextforge
claude plugin update contextforge@contextforge
```

Use the qualified `contextforge@contextforge` for the second command. The bare plugin name fails
with `Failed to update plugin "contextforge": Plugin "contextforge" not found`, even though
`claude plugin details contextforge` resolves it. Restart Claude Code to apply the update.

The in-session equivalents are `/plugin marketplace update contextforge` and `/plugin update`.

**Manual install:** re-run the install block; `cp -R` overwrites in place.

### Switching from a manual install to the plugin

Delete the copied skills after installing the plugin, or the same six show up twice — once bare,
once as `contextforge:*`:

```bash
rm -rf ~/.claude/skills/forge-*      # global copy
rm -rf .claude/skills/forge-*        # per-project copy, run inside that project
```

### Upgrading from a pre-skill install

Older versions shipped all four as single files in `~/.claude/commands/` — `forge-contextmap.md`,
`forge-orchestrate.md`, `forge-audit.md`, `forge-diagnose.md`. **Nothing auto-upgrades.** Neither the
plugin nor a copied skills tree removes them, and stale copies of the same `/forge-*` names are
confusing at best.

Install by either method above, then clear the old commands out:

```bash
rm -f ~/.claude/commands/forge-*.md
```

Installs from before the `forge-` rename also have `contextmap.md`, `orchestrate.md`, and `audit.md`
— remove those by name only. A bare glob would hit commands you wrote yourself.

### Uninstall

**Plugin install:**

```bash
claude plugin uninstall contextforge
claude plugin marketplace remove contextforge
```

**Manual install:**

```bash
rm -rf ~/.claude/skills/forge-*
rm -f ~/.claude/commands/forge-*.md   # only if you ever used a pre-skill install
```

</details>

### Requirements

- Claude Code. Any version for the manual install — the skills themselves use no version-gated
  features. The **plugin** install additionally needs a build with plugin support: run
  `claude plugin --help` and check that `marketplace` is listed. Verified on 2.1.220.
- Codex CLI — only for `/forge-orchestrate codex`, which is no longer supported; the default Claude backend does not need it.
- Python 3.10+ — for existing-project analysis, `/forge-contextmap sync`, `/forge-orchestrate`, and
  `/forge-audit` (all read the graph). **Not** required for new-project scaffolding.
  `/forge-contextmap` installs Graphify automatically when it needs it.
- Node 18+ **and** the Archify skill — only for the architecture diagram, and only in the two modes
  that draw one: existing-project scaffolding and `sync`. A new-project scaffold and a v1 migration
  render nothing even with both installed. Archify
  ([tt-a1i/archify](https://github.com/tt-a1i/archify)) is a separate skill you install yourself;
  ContextForge does not ship it. Three directories are probed, in order: `.claude/skills/archify/`
  in the project, then `~/.claude/skills/archify/`, then `~/.agents/skills/archify/` — so a
  skill-lock install is found whether or not the personal-dir symlink exists. Without Node, or
  without Archify, the docs still sync; the diagram is skipped and the reason is printed. Once the
  preflight passes — Node, the installed skill, and its own `archify doctor` all clear —
  `doc/diagram/` is appended to your `.gitignore` before the render is attempted, including on runs
  that then skip the render as unchanged or fail it, because the artifact is
  ~700 KB of generated HTML, rewritten whole on every graph change. Nothing already in your
  `.gitignore` is edited, and a `doc/` or `doc/diagram/` rule already there is left alone. Delete
  that line if you want the diagram versioned.
- `/forge-orchestrate` and `/forge-audit` additionally need a project that has already run
  `/forge-contextmap` — they read its graph and never build it themselves.

---

## The Loop

The six skills share one graph and run in a loop:

```
Setup (once)          /forge-contextmap                   → scaffold docs + build graph + post-commit hook
                                                            + existing projects, with Node 18+ and Archify:
                                                              render doc/diagram/architecture.html
                      then read doc/task-list.md          → your build order, phase by phase

Per task (the loop)   /forge-orchestrate                  → no args: takes the next eligible task off
                                                            the plan and uses ITS acceptance criteria
                      → review the diff, then:
                      /forge-merge                        → merge the branch into main/master, verify
                                                            it fully landed, delete it
                      /forge-contextmap sync              → refresh doc fences + print the bloat signal
                                                            + redraw the diagram when Node 18+ and
                                                              Archify are present

Ad-hoc work           /forge-orchestrate <feature>        → same pipeline, spec typed by you

When something breaks /forge-diagnose <issue>             → root cause (no code changes) + handoff file
                      /forge-orchestrate doc/diagnosis-*  → execute that handoff, ambiguity scan skipped

Periodic / on-demand  /forge-audit                        → whole-repo bloat sweep (read-only)

Any time                /forge-summary                    → plain-English recap of this session
                        /forge-summary project            → plain-English answer to "what is this
                                                            codebase" (never reads the session)
```

| Command | Use it when | Writes | Git |
|---------|-------------|--------|-----|
| `/forge-contextmap` | Starting out, or refreshing docs after code changes (`sync`) | `doc/*`, `graph.json`, post-commit hook, one appended `.gitignore` line when it draws the diagram | never commits |
| `/forge-orchestrate <feature>` | Building a new feature end-to-end | code + tests, `release-readiness.md`, progress/changelog | commits per subtask on a branch (opt out with `--no-commit`) |
| `/forge-merge [branch]` | You've reviewed an orchestrate branch and want it landed | nothing | one merge commit on `main`/`master`, then deletes the branch — never pushes |
| `/forge-audit [path]` | Cleaning up accumulated bloat, before a refactor or release | nothing (report-only) | never commits |
| `/forge-diagnose <issue>` | Something is broken and the fix will run in another session | `doc/diagnosis-<slug>.md` only | never commits |
| `/forge-summary [session \| project]` | You've lost the thread of a long session, or you're new to the repo | nothing (report-only) | never commits |

**Bare `/forge-orchestrate` is the normal way to run it.** With no arguments it reads
`doc/task-list.md`, picks the first unchecked `### Task N.M` whose `Depends on` are all done, and
uses that task's own acceptance criteria as its success criteria — you don't retype the spec, and
the plan stays the single source of truth for what's next. Type a description only for work that
isn't on the plan.

**Sync comes *after* `/forge-orchestrate`, not before.** `/forge-orchestrate` updates `progress.txt`,
`changelog.txt`, and `task-list.md`, but it does **not** refresh the `graphify:auto` doc fences. The
post-commit hook rebuilds `graph.json` on every commit, yet never writes docs. So run
`/forge-contextmap sync` after `/forge-merge` to pull the fresh graph into your docs — the merge
commit fires the hook, so the graph is already current by then.

**Diagnosis feeds execution directly.** `/forge-diagnose` writes `doc/diagnosis-<slug>.md`; pass that
*path* to `/forge-orchestrate` rather than re-typing the problem — see
[Then hand it straight to the pipeline](#forge-diagnose--find-the-root-cause-hand-it-off).

**Sync surfaces the audit trigger.** Since sync already has the graph loaded, it prints orphan /
duplicate-label / god-node / dead-file counts. Those are pointers, not findings — `/forge-audit` is
what confirms them against real source.

**`/forge-audit` vs `/forge-orchestrate`'s built-in review:** `/forge-orchestrate` reviews a *single fresh diff* at
commit time (its over-engineering gate). `/forge-audit` sweeps *already-landed* code across the whole repo.
Reach for `/forge-audit` on-demand when cruft has piled up.

---

## The Six Skills

**Five of the six run under Claude Code's plan mode**, and those five write the same shaped plan:
Context · What changes · Decisions I made for you · How it runs · Verify · Not doing. The governing
rule is that the plan describes *the work and the decisions*, never the pipeline that will execute
it — no phase numbers, gate names or worktrees outside a single line. Each skill runs only its
read-only phases, says what it could not compute, and names where it resumes once you approve.
ExitPlanMode is the approval; no skill asks a second time.

`/forge-summary` is the exception, and it is the honest one: it never writes, so plan mode restricts
nothing. It runs in full, prints its summary, and writes no plan file — there is no work to approve.


### /forge-contextmap — Scaffold the Docs, Build the Map

`/forge-contextmap` solves both the scaffolding problem and the accuracy problem:

- **New project** — asks your goal + features + design vibe, enhances them, scaffolds the full v2 doc set (PRD, app flow, design brief, backend schema), generates a phased engineering plan
- **Existing project** — analyzes your codebase, extracts real architecture knowledge, fills docs with actual data, waits for your validation
- **Migration** — detects an old-format (v1) `doc/` set and upgrades it to v2 in place, preserving every user-authored line verbatim
- **Sync** — keeps docs in sync as code evolves, never overwriting your manual content

#### New project

In an empty or near-empty directory:

```
/forge-contextmap
```

Or force new project mode:

```
/forge-contextmap --new
```

Flow:
1. Asks: *"What's the final goal of this project?"*
2. Enhances your raw description into a polished 2–4 sentence goal — shows it to you for approval
3. Asks: *"What's the tech stack / language?"* (infers whether you have a UI and/or backend)
4. Asks: *"List the core features"* → structures them into a prioritized PRD (`F1 (P0)`, `F2 (P1)`, …) for your approval
5. If there's a UI, asks one design question (*"describe the look/vibe or brand colors"*) → generates a **complete concrete design system** — hex color tokens, font + type scale, spacing/radius, reusable component inventory — for your approval. No randomness: every future screen uses these exact values.
6. Scaffolds all doc files (PRD, app flow, design brief, backend schema if applicable, + the architecture/domain/api/structure/standards/security set)
7. Generates a phased **engineering plan** (`doc/task-list.md`): small tasks with build order, `Depends on`, a PRD feature link, and 4 acceptance criteria each (works as expected / no errors / meets requirement / test added) → shows it for approval before saving
8. Installs a post-commit hook (silently rebuilds the graph on every commit)

No Python required for new projects. Graphify activates on first sync once you have code.

#### Existing project

In a project with source code (auto-detected):

```
/forge-contextmap
```

Flow:
1. Checks Python ≥ 3.10 (fails with clear instructions if missing)
2. Installs Graphify if not present: `pip install graphifyy`
3. Probes the installed graphify CLI once (caching it to `graphify-out/.graphify_cli`), then runs it on your codebase
   - The CLI is verb-based (`graphify update .`) and its flags differ across versions, so the invocation is resolved at runtime, never hardcoded
4. Reads the knowledge graph and presents a structured understanding:
   - Architecture pattern
   - Key components (god nodes — highest-degree concepts)
   - Main subsystems (community clusters)
   - Entry points
   - Public API surface
   - Dominant coding patterns
5. Asks: *"Does this match your understanding? What should I add or correct?"* — including an inferred core-feature list that becomes your PRD
6. If UI code is detected: extracts your existing theme/tokens (or asks the vibe question) → concrete design brief
7. Applies your corrections, then populates all doc files (backend schema included when backend code is detected)
8. Renders `doc/diagram/architecture.html` — only with Node 18+ and the Archify skill installed; otherwise it prints why it skipped and carries on
9. Installs the post-commit hook

#### Scope the corpus first: `.graphifyignore`

Graphify honors a `.graphifyignore` at the repo root, gitignore syntax. Vendored code, generated
bridges, build output, and platform scaffolding otherwise become graph nodes — they inflate every
doc fence and swamp the sync diff with churn unrelated to your source.

```
gauge_reader_bridge/
.android/
build/
node_modules/
Pods/
```

Cheaper to exclude up front than to prune afterwards. `/forge-contextmap` checks for this file
before the first build and proposes entries if it is missing.

#### Migration (old-format projects)

Already ran an older ContextForge on a project? Just run:

```
/forge-contextmap
```

It detects a v1 `doc/` set (no `<!-- contextforge:format v2 -->` marker in `CLAUDE.md`) and upgrades in place:

- Creates `prd.md` (features inferred + confirmed by you), `app-flow.md`, `backend-schema.md` (if backend)
- `design-brief.md` absorbs **all** of `ui-guideline.md` verbatim into a *UX Rules (migrated)* section — the old file is deleted only after you approve
- `task-list.md` converts to the engineering-plan format — every task line and checkbox state preserved verbatim; completed tasks are marked *migrated as completed*, and no acceptance criteria are fabricated as ticked
- `CLAUDE.md` gets the v2 navigation/rules + format marker; everything you wrote stays untouched

**Guarantee: no user-authored line is dropped or reworded — content is moved, never rewritten.**

#### Sync

After code changes:

```
/forge-contextmap sync
```

Flow:
1. Rebuilds the knowledge graph incrementally
2. Refreshes only the `<!-- graphify:auto -->` fenced sections in doc files
3. Preserves everything outside the fences — always
4. Auto-drafts structural `changelog.txt` entries from added/removed graph nodes (marked as editable drafts — keep, edit, or delete)
5. Redraws `doc/diagram/architecture.html` when Node 18+ and Archify are present — and skips the rewrite entirely when the graph fingerprint is unchanged
6. Prints a summary of what changed
7. Tombstones deleted modules: `<!-- graphify:removed: ModuleName (last seen: YYYY-MM-DD) -->`

---

### /forge-orchestrate — Execute With the Map

`/forge-contextmap` builds the map. `/forge-orchestrate` uses it to *execute* a whole feature — a hierarchical
multi-agent pipeline (Coordinator → Worker → Critic → Synthesis) where each worker subagent sees
**only the docs and graph nodes its piece of the work touches** — context isolation derived from
`graphify-out/graph.json`, not hand-curated.

```
/forge-orchestrate add input validation to the checkout endpoint
```

Flow:
1. **Hard stop** if no `graphify-out/graph.json` — run `/forge-contextmap` first
2. **Clarify only if ambiguous** — asks about scope/criteria only for a genuinely unclear request; otherwise states its assumptions in the plan
3. **Decompose** the task into subtasks (goal, success criterion, dependencies, gate set). Run with no arguments and it picks the next eligible task from the engineering plan — dependency-aware — and uses that task's own acceptance criteria as the success criteria. Under the `codex` subcommand this step becomes a two-agent **planning council** (below)
4. **Stop for your approval** — prints the plan and waits, on every run. Say go, or say what to change and it shows you the revised plan. No branch and no code until you approve
5. **Branch** — creates `feature/<slug>` and works there, hands-off from here
6. **Graph slice per subtask** — reads `graph.json`, walks the touched nodes' neighborhood (falling back to their community only when that comes back nearly empty), and hands the worker a ranked, capped file list plus the *paths* of the matching `doc/*` files (plus the universal docs: architecture, structure, standards, and the PRD as scope guard). Paths, not pasted text — the worker reads them itself. UI subtasks get `design-brief.md` + `app-flow.md`; data/API subtasks get `backend-schema.md` when it exists
7. **Dispatch workers** — 2+ independent subtasks each run in an isolated **git worktree** (real parallelism, overlapping edits surface as a visible merge conflict); lone/dependent subtasks run single-tree. The backend is a Claude subagent by default, or `codex exec` under the `codex` subcommand (below)
8. **CI gates** — adaptive and honest: lint, tests, coverage, dependency-vuln, secrets (hard block), SAST, over-engineering. Runs what your project has, skips + *honestly reports* what it doesn't — never a fake green check
9. **Bounded review loop** — spec (against the PRD feature the task `Builds:`), then quality, then an over-engineering pass, then **design compliance** on UI subtasks (every color/font/spacing in the diff must come from `design-brief.md` tokens — ad-hoc hex values fail review); stops when the same check fails twice
10. **Commit per subtask** on the branch once its gates pass
11. **Synthesize** — clean summary, updates `progress.txt` / `changelog.txt`, ticks the task, and writes `doc/release-readiness.md` (the CD steps it can't run locally: deploy, canary, monitoring, rollback, DAST)

**This command commits** — a feature branch with per-subtask commits. It never tags and never merges
to `main`; **you own the release and the merge**, and `/forge-merge` is the command that carries it
out once you're happy. Pass **`--no-commit`** to run the full pipeline and
all gates with zero git writes — changes are left in the working tree for you to review and commit
yourself. `/forge-orchestrate` never rebuilds the graph (that's `/forge-contextmap sync` or the post-commit
hook), so commit or sync first if you have uncommitted structural changes.

#### `codex` — plan on Claude, execute on Codex (no longer supported)

> **Codex support has ended.** `/forge-orchestrate codex` still runs, but it gets no more fixes or
> updates and may break as the Codex CLI changes. Use plain `/forge-orchestrate` instead.

```
/forge-orchestrate codex add input validation to the checkout endpoint
/forge-orchestrate codex --no-commit <feature>
```

Claude still synthesizes, reviews, decides and commits. Codex supplies a second independent planning
judgment and does the implementation. Two things change:

- **A planning council (Phase 1b).** Claude decomposes, then **one read-only Codex call** does two
  jobs in a single structured answer, before any code is written:

  1. **It audits Claude's decomposition** — paths that don't exist, missing migrations, criteria that
     aren't verifiable as written, a dependency order that can't run, a subtask that's architecturally
     wrong for this codebase — and returns a `verified`/`flawed` verdict with findings.
  2. **It returns its own cut of the same task** — its subtasks, criteria, dependencies, expected
     files, risks and order. Not a patched copy of Claude's: a second opinion on how the work should
     be sliced at all, which an audit alone can never produce.
  3. **Claude decides**, folding in or rejecting each finding against live repository evidence and
     saying where it kept its own slice over Codex's.

  The run then stops for your approval, as every run does. Anything Claude did **not** fold in —
  including an objection it rejected with evidence — is **printed beside the plan with Codex's
  objection and its risk**: with only one call, nothing re-checked that rejection.
  It never claims a consensus it didn't reach. The existing review loop catches bad *code*; this
  catches a bad *plan*, while fixing it is still cheap.
- **Phase 4 dispatches `codex exec`** with the same graph-sliced payload a Claude worker would get.

The phases run on different Codex tiers, passed explicitly with `-m` (and `-c
model_reasoning_effort`) so nothing depends on your config default: the council call on
**`gpt-5.6-sol`** at `high` effort — planning is where a cheap pass fails silently, returning wording
nits instead of "this subtask is architecturally wrong for this codebase" — and execution on
**`gpt-5.6-terra`**, or `sol` for a subtask involving multi-file integration or design judgment.
`sol`/`high` is the planning tier, not a blanket default.

Planning writes nothing: the council call runs in a `read-only` sandbox and is told not to run
tests, edit files, branch, stage or commit.

What does *not* change: the graph slice, the doc slice, the CI gates, the reviewer (still a Claude
subagent — an executor grading its own diff is the weakest possible critic), and the git policy.
Codex is forbidden from touching git; the main session stages from a `git status --porcelain`
before/after delta rather than trusting the executor's self-report.

**Setup, once.** Codex looks for `AGENTS.md` before any fallback `CLAUDE.md`. To make the `CLAUDE.md`
that `/forge-contextmap` generates a fallback when no `AGENTS.md` exists, add one line to
`~/.codex/config.toml`:

```toml
project_doc_fallback_filenames = ["CLAUDE.md"]
```

If that line is missing, the skill warns and continues because every Codex dispatch names
`CLAUDE.md` explicitly. If the repo has **both** files, it compares them, ignores differences
confined to graphify fence marker names, and warns on any remaining drift — including drift inside a
fence — then continues. Only a missing `codex` binary stops the preflight.

---

### /forge-merge — Land It and Clean Up

`/forge-orchestrate` stops at a branch. `/forge-merge` is the other half: it lands that branch, proves
it landed, and deletes it so `git branch` stays short enough to read.

```
/forge-merge                       # the branch you're on — the normal case
/forge-merge feature/checkout-fix  # or name one
```

Flow:
1. **Detect the base branch** — `main` on some repos, `master` on others. Reads `origin/HEAD`, then
   probes for local `main` and `master`, and asks rather than guessing when both exist
2. **Pre-flight** — dirty tree gets a question, never a silent stash; a leftover `/forge-orchestrate`
   worktree stops the run, because git won't delete a branch that's checked out somewhere
3. **Merge** — `git merge --no-ff`, one merge commit, so the branch becomes a real ancestor of the
   base rather than a squashed copy of it
4. **On conflict** — `git merge --abort`, confirms the base is back at the SHA it started from, and
   hands you the resolve-on-the-branch recipe. It never resolves a conflict for you
5. **Verify ancestry** — `git merge-base --is-ancestor` proves the branch tip is reachable from the
   base. **Any failure and nothing gets deleted** — it prints the commits still missing instead
6. **Delete** — `git branch -d`, never `-D`. That's git re-testing the same reachability on the
   deletion itself, which is the backstop `-D` would discard. Plus any `feature/x-st1`-style
   sub-branches a parallel `/forge-orchestrate` run left behind
7. **Report** — every check with its real result, plus the push command and the exact undo SHA

**Local only.** No `push`, no `fetch`, no remote writes — it works offline, and the merge doesn't
leave your machine until you run the `git push` the report prints. Unlike `/forge-orchestrate` and
`/forge-audit` it needs no graph; it reasons about git refs. The `--no-ff` merge commit does fire the
post-commit hook, so `graph.json` is current on the merged code by the time it finishes.

---

### /forge-audit — Sweep for Over-Engineering

`/forge-orchestrate` reviews the diff it just wrote. `/forge-audit` sweeps code that **already landed** —
the entire repo (or a scoped path) for accumulated bloat. **Report-only: never edits, never commits.**

```
/forge-audit                    # whole repo
/forge-audit src/checkout       # scope to a path prefix
```

Like `/forge-orchestrate`, it uses `graphify-out/graph.json` to point at candidates instead of blind-reading
every file — then confirms each against the real source before flagging it (*the graph points, the
code decides*).

Flow:
1. **Hard stop** if no `graphify-out/graph.json` — run `/forge-contextmap` first
2. **Graph scan** — surfaces four candidate buckets: orphans / near-dead nodes, duplicate labels across files, god nodes (over-centralization), and dead files (no edge leaves the file — a case `degree <= 1` structurally cannot catch, since a module scores degree from its own symbols)
3. **Source confirmation** — opens each candidate's file and evaluates it against the minimal-code ladder (dead? duplicate? stdlib does it? one-liner?), dropping anything the code proves legitimate
4. **Report** — a grouped delete/simplify list with a rung + rationale per finding, plus god-node structural notes framed as *decompose?* questions, and a summary count

Pass **`--graph-only`** to skip source confirmation (faster, less precise) — every finding is then
tagged `[unconfirmed]`. Tests and files needed for current behavior are never delete-listed.

---

### /forge-diagnose — Find the Root Cause, Hand It Off

A **discussion-driven diagnosis** session for when something is broken. It investigates actively —
runs the program, runs your tests, hits endpoints, reads logs — but **never changes a line of
code**. It ends by writing a handoff prompt: a self-contained instruction the *next* session pastes
in and executes without re-exploring the codebase. Unlike `/forge-orchestrate` and `/forge-audit`, it
does **not** require the graph — it uses it when present and greps when not.

```
/forge-diagnose checkout returns 500 on an empty cart
```

Two problems this solves. First, **premature fixing** — editing before the root cause is understood.
Second, **lost investigation** — the exploration lives only in that session's context, so fixing it
in a fresh session means re-reading the same files from zero.

Flow:
1. **Interrogate before exploring** — error text, expected vs actual, repro steps, when it started, which environment — asked *before* a single source file is read
2. **Reproduce** — runs your existing tests/commands and `git log`/`diff`. Reproduced means the root cause can be `[Certain]`; not reproduced means `[Likely]` at best, and it says so
3. **Locate & trace** — reads `doc/architecture.md` and the graph to scope the search, then traces *backward* from the symptom to where the bad value originates
4. **Rule out** — records every eliminated hypothesis with the evidence that killed it
5. **Discussion checkpoint** — presents the root cause and waits for you to confirm, redirect, or go deeper
6. **Handoff** — writes `doc/diagnosis-<slug>.md`

The handoff carries the root cause with `path` → `symbol` evidence, the reproduction command, the
ruled-out branches ("do not re-investigate these"), the proposed fix, blast radius, and the
verification test. Locations are anchored on symbol names, not line numbers, so they survive the
drift between sessions.

**Then hand it straight to the pipeline:**

```
/forge-orchestrate doc/diagnosis-<slug>.md
```

Pass the *path*, not a re-typed description. Orchestrate reads the handoff's proposed fix as the
task, its verification commands as the success criterion, its blast radius as the files-touched
hint, and its ruled-out branches as "do not re-investigate" — then **skips its own ambiguity scan**,
because the diagnosis already answered it. It branches as `fix/<slug>` instead of `feature/<slug>`.
Re-typing the task instead throws every one of those away.

For a one-file surgical fix, apply the handoff's §7 directly and run its §9 — no pipeline needed.

**"Never changes code" is a contract, not a sandbox.** `Edit` is left out of `allowed-tools`, but
the handoff has to be written, so `Write` is present — the guarantee that nothing but
`doc/diagnosis-*.md` gets written is behavioral.

---

### /forge-summary — Catch Up in Plain English

Every other command reports on its own run in its own vocabulary — decompositions, gate tables,
ladder rungs, ancestry checks. `/forge-summary` answers the two questions those never answer, in
words you can read at a glance. It writes nothing and judges nothing.

```
/forge-summary             # what have we done, and what's next?  (the default)
/forge-summary project     # what IS this codebase?
```

**Session mode** — the default, and the reason the skill exists. A skill loads into the *live*
session, so the conversation itself is the source: what you asked for, what was decided, what
actually changed. That alone would be guesswork, so it checks the recall against the branch, the
working tree, the last few commits, `progress.txt`, `changelog.txt`, the next unblocked task, and
whatever you were working on — an active plan file, a diagnosis, a readiness report. **Where the
recall and the repo disagree, the repo wins and it says so.** A result a subagent or a gate
*reported* is attributed as a report, never restated as something observed.

It prints five sections: **Now · Done · Next · Open · Grounded on**. Nothing else. That last one
names what it actually read, so you can tell a grounded line from a remembered one.

**Project mode** never touches the session. It reads `README.md`, `doc/prd.md`,
`doc/architecture.md`, `doc/solution-structure.md`, `GRAPH_REPORT.md` and the last ten commits —
falling back to whatever manifests exist when there is no `doc/` — and prints **What it is · How
it's built · How it's laid out · Where it stands · Grounded on**. It never blind-reads source and
never walks the whole tree.

Neither mode needs the graph, and neither needs `doc/` — a missing source is named, not fatal, so
this runs in a repo ContextForge has never touched.

**It is the strictest read-only command here.** `/forge-diagnose` keeps `Write` because a handoff
file has to exist; `/forge-audit` keeps it for a scratch script. `/forge-summary` has neither
`Write` nor `Edit` in `allowed-tools` — there is no file it needs to produce. It also runs nothing
slow: no build, no test suite, no graph rebuild.

**Where it does not overlap:** `/forge-contextmap` *writes* the docs and *builds* the graph;
`/forge-summary project` only reads and explains them. `/forge-audit` judges the code and hands back
a delete-list; `/forge-summary` judges nothing.

---

### Flags

| Flag | Command | Effect |
|---|---|---|
| `--no-commit` | `/forge-orchestrate` | Full pipeline and every gate, **zero git writes** — no branch, no commits, changes left in the working tree for you. Also forces single-tree dispatch (no branches → no worktrees) |
| `--new` | `/forge-contextmap` | Force the new-project interview even when source files exist |
| `--graph-only` | `/forge-audit` | Skip source confirmation — faster, less precise, every finding tagged `[unconfirmed]` |

`/forge-contextmap sync`, `/forge-orchestrate codex` and `/forge-summary session | project` are
subcommands, not flags — they lead the argument list, and `codex` composes with `--no-commit`. `/forge-audit` also takes a bare path prefix
(`/forge-audit src/checkout`) to scope the sweep. `/forge-merge` has no flags — it takes an optional
bare branch name and defaults to the branch you're on.

### When it stops vs. runs hands-off

`/forge-orchestrate` asks for one approval, on the plan, and is autonomous after that — it doesn't
ask again at every step. It interrupts you in exactly these cases:

- **The plan is ready** — every `/forge-orchestrate` run prints its decomposition and waits for your
  go before it creates a branch or touches code. Under plan mode, approving the plan is that go; it
  asks again only if the `codex` council then changes the plan or leaves something unresolved.
- **No `graphify-out/graph.json`** — `/forge-orchestrate` and `/forge-audit` hard-stop and tell you
  to run `/forge-contextmap`. They never auto-run it, and never rebuild the graph themselves.
  `/forge-diagnose` doesn't stop — it greps instead.
- **Genuinely ambiguous request** — unclear scope, missing acceptance criteria, or unclear affected
  area gets a real question with options. A *clear* request gets a one-line stated assumption and no
  question. Skipped entirely when the task came from a diagnosis handoff.
- **Dirty working tree** — asks before branching: stash or abort. It will never silently discard or
  commit your pending work.
- **Secret found in the diff** — hard block. No commit, no retry loop (retrying can't un-leak a
  secret), exact match location surfaced, waits for you.
- **No test runner detected** — warns loudly and asks once, because the success criterion can't be
  verified. Records `unverified — no test tooling` in the results either way. Never a fake green.
- **The same check fails twice** — stops, explains, and asks. Bounded loop, never infinite.
- **No Codex CLI** — the only `codex` preflight stop, and it happens before anything is written. A
  missing `project_doc_fallback_filenames` warns and continues because every dispatch names
  `CLAUDE.md` explicitly. If both `AGENTS.md` and `CLAUDE.md` exist, the preflight warns only when
  they differ beyond graphify fence marker names, then continues. It never edits your
  `~/.codex/config.toml`.
- **The `codex` planning council ends unresolved** — a finding Claude didn't fold into the plan
  (rejecting it with evidence still counts, since nothing re-checks that rejection), or a call that
  returned nothing usable. Claude finalizes the plan either way, and the approval stop shows Codex's
  objection and its risk beside it. Never a 2nd planning call, and never a run that claims consensus
  it didn't reach.

And two things it never does, regardless: **tag a release**, or **merge to `main`**. It leaves you
on the feature branch. You own the merge.

---

## What Gets Created

```
your-project/
├── CLAUDE.md                    ← Auto-loaded every session (goal + architecture summary + rules + v2 format marker)
├── .git/hooks/post-commit       ← Silently rebuilds graph on every commit
├── graphify-out/
│   ├── graph.json               ← Knowledge graph (Graphify-managed, don't edit)
│   ├── graph.prev.json          ← Last-sync snapshot (powers the auto-changelog diff)
│   └── GRAPH_REPORT.md          ← Human-readable graph summary
└── doc/
    ├── prd.md                   ← Product requirements: idea overview, core features F1..Fn, out of scope (100% yours)
    ├── app-flow.md              ← Entry point, screen/step map, user journeys, data flow
    ├── design-brief.md          ← Color tokens, typography, components, screen style (UI projects)
    ├── backend-schema.md        ← Storage, entities/tables, relations, indexes (backend projects)
    ├── architecture.md          ← Tech stack, detected patterns, design rules
    ├── domain-model.md          ← Entities, relationships, business rules
    ├── api-contract.md          ← API surface, services, interfaces
    ├── solution-structure.md    ← Folder layout, dependency flow
    ├── coding-standard.md       ← Detected patterns + your standards
    ├── security.md              ← Auth components + your security rules
    ├── task-list.md             ← Engineering plan (100% yours — never graph-populated)
    ├── changelog.txt            ← Updated after every change
    ├── progress.txt             ← Current status (kept short)
    ├── release-readiness.md     ← Written by /forge-orchestrate — CD steps to run on your platform
    └── diagnosis-<slug>.md      ← Written by /forge-diagnose — root cause + handoff for the fix session
```

### The CLAUDE.md rules — keeping Claude on track

`/forge-contextmap` writes these rules into `CLAUDE.md`:

1. Before writing code, always read the universal docs (`architecture.md`, `solution-structure.md`, `coding-standard.md`, `prd.md`), then read only the domain docs the task touches (UI → `design-brief.md` + `app-flow.md`; data → `domain-model.md` + `backend-schema.md`; API → `api-contract.md`; auth → `security.md`) — not every `/doc` file
2. Implement ONLY the next task in `task-list.md` whose dependencies are all done
3. Update `progress.txt` after every completed task
4. Update `changelog.txt` after every change (`Date | Change | Description`)
5. Follow `solution-structure.md` exactly — no structural changes
6. UI code uses ONLY `design-brief.md` tokens and components — no ad-hoc hex values or one-off components
7. Never invent schema, fields, or endpoints not defined in the docs

```
Session N:   auto-load CLAUDE.md → read task-list → implement → update progress + changelog → commit
Session N+1: fresh session → same auto-load → continue from progress.txt
```

### The engineering plan format (`doc/task-list.md`)

Small tasks, explicit build order, verifiable done:

```markdown
## Phase 1 — Foundation
### Task 1.2 — Login screen
- [ ] done
- Depends on: Task 1.1
- Builds: F2
- Acceptance criteria:
  - [ ] works as expected: user can log in and reach home
  - [ ] no errors (lint/console clean)
  - [ ] meets PRD requirement F2
  - [ ] test added
```

`/forge-orchestrate` picks the next task whose dependencies are done, uses the acceptance criteria
as its success criteria, and on completion ticks `done` plus only the criteria its gates actually
verified (tests gate → *test added*, lint gate → *no errors*, …) — never a fake check.

---

## How It Works

### The knowledge graph (Graphify)

[Graphify](https://github.com/safishamsi/graphify) is an open-source Python tool that parses your codebase via tree-sitter AST analysis (29+ languages) and builds a queryable knowledge graph:

| Concept | What it means |
|---------|---------------|
| **Node** | A concept: function, class, module, interface, file |
| **Edge** | A relationship: calls, imports, extends, implements |
| **Edge confidence** | `EXTRACTED` (AST-confirmed) / `INFERRED` / `AMBIGUOUS` |
| **Community** | A cluster of related nodes (Leiden algorithm) |
| **God node** | A highest-degree concept — something everything else depends on |

`/forge-contextmap` reads `graphify-out/graph.json` and maps this data into your doc files.

### The fence protocol

Graph-managed content is wrapped in HTML comment fences:

```markdown
<!-- graphify:auto start:src/auth/auth_service:architecture -->
Content here is extracted from your code.
Overwritten on every /forge-contextmap sync.
<!-- graphify:auto end:src/auth/auth_service:architecture -->
```

**Everything outside the fences is yours.** Claude never touches it during sync.

- Add notes, rules, and context anywhere outside the fences — they survive every sync
- Graph sections refresh automatically when you run `/forge-contextmap sync`
- Fence keys are fully-qualified paths (`source_file:section`) — no collision between modules with the same short name

### The post-commit hook

`.git/hooks/post-commit` runs `graphify update .` in the background after every commit. This keeps `graphify-out/graph.json` current without blocking your workflow.

Output goes to **`graphify-out/.hook.log`**, not `/dev/null`. If the graph ever looks stale, that log is the first place to look — an earlier version of this hook discarded stderr, so when its command was wrong the graph silently stopped updating and nothing said so.

The hook only rebuilds the graph — it never writes to doc files. Run `/forge-contextmap sync` explicitly when you want docs refreshed.

### Session flow

```
You write code → git commit
  └─→ post-commit hook: graphify update . (background, logged to graphify-out/.hook.log)

/forge-contextmap sync
  └─→ reads updated graph.json
  └─→ refreshes <!-- graphify:auto --> sections
  └─→ drafts changelog entries from added/removed nodes (you review)
  └─→ your content outside fences: unchanged

Claude Code session start
  └─→ CLAUDE.md auto-loads (~600 tokens)
  └─→ Claude knows your architecture, key components, rules
  └─→ First message: already in context, no setup needed
```

### Why real data beats placeholders

Standard templates fill `architecture.md` with `[FILL IN: your tech stack]`. You do the work, Claude uses what you wrote — which may be incomplete or stale after a week of coding.

`/forge-contextmap` extracts architecture from your actual code. It finds your central abstractions, maps module dependencies, and detects coding patterns. Docs reflect reality.

### Why structured context means better decisions

Claude makes better decisions with accurate, structured context:
- Won't suggest patterns that contradict your existing architecture
- Won't invent schema fields that don't exist in your domain model
- Won't suggest refactors that break your layer rules

### Why fenced sections prevent drift

Docs that require manual updates go stale. The fence protocol solves this: graph sections are always current, your manual sections are always preserved. Neither overwrites the other.

### Why god nodes matter most

Not all code is equally important. God nodes are the concepts with the most connections — what everything else depends on. These surface in `CLAUDE.md`, giving Claude immediate awareness of your architecture's center of gravity before you type anything.

---

## For Maintainers

*(Plugin packaging, then shared blocks. Requirements are under [Install](#requirements).)*

### Plugin packaging

The repo root doubles as both the marketplace and the single plugin it publishes:

| File | Role |
|---|---|
| `.claude-plugin/marketplace.json` | Marketplace `contextforge`, one entry whose `source` is `"./"` — the repo root *is* the plugin. Metadata only; no component paths, or Claude Code errors with `conflicting manifests` |
| `.claude-plugin/plugin.json` | Plugin manifest. Metadata only, no component paths — the skills live in `skills/`, which Claude Code scans by default |

**The skills live in `skills/`, not `.claude/skills/`.** Both work as a plugin source, but
`.claude/skills/` is *also* where Claude Code looks for project-level skills, so developing here
loaded every skill twice: once bare from the working tree, once namespaced from the plugin. Moving
the tree to `skills/` leaves exactly one copy. The cost is that edits here no longer take effect
until they are pushed and pulled back with `claude plugin update contextforge@contextforge` — to
iterate faster, copy the one skill you are editing into `.claude/skills/` temporarily and delete it
when done.

**`version` is deliberately absent from both files.** Claude Code then falls back to the git commit
SHA, so every pushed commit registers as a new version and installs pick it up. Adding a `version`
string pins users until you bump it. `claude plugin validate .` warns about the missing field —
that warning is expected.

Verify a change to either manifest with `claude plugin validate .` (schema) followed by
`claude plugin details contextforge` (component inventory — must list all six skills; `validate`
alone passes even when the skills path resolves to nothing).

### Shared blocks

Each skill installs standalone, so a skill can never read a file from a sibling skill's directory —
that would dangle for anyone who installed only one. A handful of blocks are therefore **duplicated
on purpose**, each wrapped in `<!-- forge:shared-block <name> -->` (or `# forge:shared-block <name>`
inside Python). Edit one copy, update the rest:

| Block | Copies |
|---|---|
| `graph-hard-stop` | `skills/forge-orchestrate/SKILL.md` 0a (`variant:orchestrate`) · `skills/forge-audit/SKILL.md` 0b (`variant:audit`) |
| `base-branch` | `skills/forge-merge/SKILL.md` 0b · `skills/forge-orchestrate/SKILL.md` Phase 2 step 3 — the probe order must match, or the two skills can disagree about which branch is the base |
| `python-cmd` | `skills/forge-orchestrate/SKILL.md` 0b (`variant:orchestrate`) · `skills/forge-audit/SKILL.md` 0c (`variant:audit`) · `skills/forge-contextmap/references/sync.md` S1 (`variant:contextmap`) |
| `graphify-cli` | `skills/forge-contextmap/references/sync.md` S1.5 — **one copy, not duplicated.** Both consumers live in `forge-contextmap`, so `references/existing-project.md` E2.5 just points at it. Listed here because a second skill needing the CLI must copy it rather than reach across directories. |
| `graph-loader` | `skills/forge-orchestrate/references/graph-slice.md` (`variant:slice`) · `skills/forge-audit/SKILL.md` Phase 1 · `skills/forge-contextmap/references/sync.md` S3.6 — audit/sync parity pair |
| `bloat-buckets` | `skills/forge-audit/SKILL.md` Phase 1 · `skills/forge-contextmap/references/sync.md` S3.6 — bodies intentionally differ; the checker compares the orphan, duplicate-source, and god-node threshold expressions only |
| `minimal-ladder` | `skills/forge-orchestrate/SKILL.md` 3c (`variant:payload` — single copy, never compared) · same file 5b (`variant:review`) · `skills/forge-audit/SKILL.md` Phase 2 (`variant:audit`) |
| `source-doc-map` | `skills/forge-orchestrate/SKILL.md` 3b (`variant:dispatch`) · `skills/forge-contextmap/references/doc-templates.md` CLAUDE.md rule 1 (`variant:template`) |
| `plan-mode` | `skills/forge-orchestrate/references/plan-mode.md` · `skills/forge-diagnose/references/plan-mode.md` · `skills/forge-contextmap/references/plan-mode.md` · `skills/forge-merge/SKILL.md` 0a.0 · `skills/forge-audit/SKILL.md` 0b.1 — no `variant:`, so all five bodies are compared against each other. Skill-specific rules live *outside* the markers on purpose; putting them inside would force a variant per copy and the checker skips singleton groups. `/forge-summary` carries **no copy**: it never writes, so it has no blocked phases to declare, and a sixth verbatim body would describe restrictions that do not apply to it |

Two constraints that are not negotiable:

- **The `minimal-ladder` `variant:payload` copy in orchestrate 3c must stay literal text.** It is injected into
  worker subagent prompts, and a subagent sees only its dispatch payload — never the skill file. A
  pointer there would silently ship workers with no ladder.
- **The `source-doc-map` `variant:template` markers in `doc-templates.md` sit *outside* the template
  fence.** Everything inside that fence is copied verbatim into the user's generated `CLAUDE.md`;
  a marker in there would leak into every scaffolded project.

Verify after editing any of them:

Write this to `graphify-out/.forge_shared_blocks.py` with the **Write tool**, run it, then delete it.
It uses only the Python standard library:

```python
import ast
import re
import textwrap
from collections import defaultdict
from pathlib import Path

MARKER = re.compile(
    r"^(/?)forge:shared-block\s+([a-z0-9-]+)"
    r"(?:\s+variant:([a-z0-9-]+))?(?:\s+.*)?$"
)
HASH_MARKER = re.compile(
    r"^\s*#\s+(/?)forge:shared-block\s+([a-z0-9-]+)"
    r"(?:\s+variant:([a-z0-9-]+))?(?:\s+.*)?$"
)


def marker_at(lines, index):
    line = lines[index]
    match = HASH_MARKER.fullmatch(line)
    if match:
        return match.groups(), index + 1
    if not line.lstrip().startswith("<!--"):
        return None, index + 1

    end = index
    comment = line.lstrip()
    while "-->" not in comment and end + 1 < len(lines):
        end += 1
        comment += "\n" + lines[end]
    if "-->" not in comment:
        return None, end + 1
    content, trailing = comment[4:].split("-->", 1)
    if trailing.strip():
        return None, end + 1
    match = MARKER.fullmatch(" ".join(content.split()))
    return (match.groups() if match else None), end + 1


def location(block):
    return f"{block['path']}:{block['line']}"


def normalized(body):
    return " ".join(textwrap.dedent(body).split())


def threshold_tokens(block):
    tree = ast.parse(textwrap.dedent(block["body"]), filename=location(block))
    values = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Compare) and len(node.ops) == len(node.comparators) == 1:
            left = ast.unparse(node.left)
            if left == "G.degree(n)" and isinstance(node.ops[0], ast.LtE):
                values["orphan degree"] = ast.dump(node, include_attributes=False)
            if left == "len(srcs)" and isinstance(node.ops[0], ast.Gt):
                values["duplicate source"] = ast.dump(node, include_attributes=False)
        if isinstance(node, ast.Assign) and len(node.targets) == 1:
            target = node.targets[0]
            if isinstance(target, ast.Name) and target.id in {"med", "cut"}:
                values[target.id] = ast.dump(node.value, include_attributes=False)
    missing = {"orphan degree", "duplicate source", "med", "cut"} - values.keys()
    if missing:
        raise ValueError("missing " + ", ".join(sorted(missing)))
    return {
        "orphan degree": values["orphan degree"],
        "duplicate source": values["duplicate source"],
        "god-node median/decile": (values["med"], values["cut"]),
    }


blocks = []
problems = []
for path in sorted(Path("skills").rglob("*.md")):
    lines = path.read_text(encoding="utf-8").splitlines()
    active = None
    index = 0
    while index < len(lines):
        marker, next_index = marker_at(lines, index)
        if marker:
            closing, name, variant = marker
            variant = variant or "default"
            if closing:
                if active is None:
                    problems.append(f"unmatched closer {path}:{index + 1} ({name})")
                elif active["name"] != name:
                    problems.append(
                        f"mismatched closer {path}:{index + 1} "
                        f"({active['name']} -> {name})"
                    )
                    active = None
                else:
                    blocks.append({
                        **active,
                        "body": "\n".join(lines[active["body_start"]:index]),
                    })
                    active = None
            elif active is not None:
                problems.append(
                    f"nested opener {path}:{index + 1} inside {active['name']}"
                )
            else:
                active = {
                    "name": name,
                    "variant": variant,
                    "path": path.as_posix(),
                    "line": index + 1,
                    "body_start": next_index,
                }
        index = next_index
    if active is not None:
        problems.append(f"unclosed opener {location(active)} ({active['name']})")

groups = defaultdict(list)
for block in blocks:
    groups[(block["name"], block["variant"])].append(block)

for (name, variant), copies in sorted(groups.items()):
    if name == "bloat-buckets" or len(copies) < 2:
        continue
    reference = normalized(copies[0]["body"])
    for copy in copies[1:]:
        if normalized(copy["body"]) != reference:
            problems.append(
                f"{name} variant:{variant} differs: "
                f"{location(copies[0])} vs {location(copy)}"
            )

bloat = [block for block in blocks if block["name"] == "bloat-buckets"]
if len(bloat) < 2:
    problems.append("bloat-buckets needs at least two copies")
else:
    extracted = []
    for block in bloat:
        try:
            extracted.append((block, threshold_tokens(block)))
        except (SyntaxError, ValueError) as error:
            problems.append(f"bloat-buckets {location(block)}: {error}")
    if len(extracted) == len(bloat):
        reference, expected = extracted[0]
        for block, actual in extracted[1:]:
            for threshold in expected:
                if actual[threshold] != expected[threshold]:
                    problems.append(
                        f"bloat-buckets {threshold} differs: "
                        f"{location(reference)} vs {location(block)}"
                    )

names = {block["name"] for block in blocks}
if problems:
    print("DRIFT:")
    for problem in problems:
        print(f"- {problem}")
    print(f"Found {len(names)} block names, {len(blocks)} copies.")
    raise SystemExit(1)

print(
    f"CLEAN: {len(names)} block names, {len(blocks)} copies; "
    "parity bodies and bloat-buckets thresholds match."
)
```

```bash
[PYTHON_CMD] graphify-out/.forge_shared_blocks.py
```

```bash
grep -rn "forge:shared-block" skills           # every marker — copies come in pairs
grep -rn "\.\./[a-z-]*/references" skills      # must be empty — no cross-skill reads
```

(A bare `../` search is useless here: `worktree-mode.md` legitimately contains `../<repo>-st<i>`
sibling checkout paths.)

---

## License

MIT
