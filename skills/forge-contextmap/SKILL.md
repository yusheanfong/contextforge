---
name: forge-contextmap
description: Project docs that stay true to the code (/forge-contextmap). Use when scaffolding project docs (CLAUDE.md + doc/), starting a new project from scratch, onboarding or analyzing an existing codebase and documenting it, drawing or refreshing the architecture diagram, refreshing docs after code changes, or upgrading old ContextForge (v1) docs. Triggers include "/forge-contextmap", "forge-contextmap sync", "scaffold project docs", "set up project context", "analyze this codebase and document it", "draw the architecture".
argument-hint: "[sync | --new]"
allowed-tools: Read, Write, Edit, Bash, Glob, Grep
---

# /forge-contextmap — Project Docs That Stay True to the Code

Reads the code, writes `CLAUDE.md` and `doc/`, and draws an architecture diagram you can open in a
browser. `/forge-orchestrate` refreshes all of it after each feature, so `sync` by hand is only for
changes made outside it.

Doc format version: **v2**. Older (v1) projects are detected and upgraded.

## CONTRACT (non-negotiable guarantees)

- **Never edits or deletes a line the user wrote.** It rewrites only what sits between
  `<!-- graphify:auto start/end -->` markers ([`references/fence-format.md`](references/fence-format.md)).
  Outside them it only adds: missing docs, a line to `doc/changelog.txt`, a block to `.gitignore`. In
  `doc/code-notes.md` it moves or removes a note when the code it explains was moved or removed.
- **Every fact comes from code it opened.** A name, path or connection it has not seen in the code
  does not go in a doc or the diagram.
- **When a doc or the diagram disagrees with the code, ask the user.** Say what each one says, with
  paths, and ask which is right. Never pick a side silently.
- `doc/prd.md`, `doc/task-list.md` and `doc/diagnosis-*.md` belong to the user. Never rewrite them.
  (`/forge-orchestrate` ticks tasks; MIGRATION converts an old task list, after showing it.)
- **Never commits**, and never pushes.
- **What it writes stays out of git by default** (STEP 2).
- **The user's own `CLAUDE.md` rules win** over this file.
- Every command must run the same on macOS, Linux and Windows: no heredocs, no `cp`/`mv`/`rm`, no
  `2>/dev/null`, no `||`. Create and change files with the Write and Edit tools.

---

## STEP 1: Pick the mode

If you have been told to write your plan to a plan file and make no other edits, plan mode is active:
pick the mode as below, then read [`references/plan-mode.md`](references/plan-mode.md).

Take the first that matches, read its file, and follow it exactly:

1. `$ARGUMENTS` contains `sync` → **SYNC** — [`references/sync.md`](references/sync.md)
2. `$ARGUMENTS` contains `--new` → **NEW PROJECT** — [`references/new-project.md`](references/new-project.md)
3. `doc/` holds `architecture.md`, `task-list.md`, `solution-structure.md` or `ui-guideline.md`, and
   `CLAUDE.md` lacks `<!-- contextforge:format v2 -->` → **MIGRATION** —
   [`references/migration.md`](references/migration.md)
4. `CLAUDE.md` has that marker and `doc/architecture.md` exists → **SYNC**
5. The repo has source files, or two or more documents (`.md`, `.mdx`) → **EXISTING PROJECT** —
   [`references/existing-project.md`](references/existing-project.md)
6. Otherwise → **NEW PROJECT**

`sync` on a project with no `doc/architecture.md` has nothing to refresh: say so and offer to set the
docs up instead.

---

## STEP 2: Keep these files out of git

Every mode runs this once, after its files exist. People who clone the repo should not get your
working docs.

Skip it when there is no `.git` entry at the repo root. **Under `--no-changelog`** another skill is running
this one, so never ask: do steps 1 and 3, and if step 2 finds files already in git, change nothing and
add a line to MISMATCHES saying so.

1. **Already covered?** Run each; exit `0` means ignored:

   ```bash
   git check-ignore -q CLAUDE.md
   ```
   ```bash
   git check-ignore -q doc/architecture.md
   ```

   Both ignored, or `.gitignore` contains `# ContextForge docs are shared on purpose` → done.

2. **Already in git?** Ignoring a file does nothing once git tracks it:

   ```bash
   git ls-files -- CLAUDE.md doc
   ```

   Nothing listed → step 3. Something listed → ask once:

   ```
   These are already in git, so people who clone the repo get them: [files]
   1. Stop sharing them. They stay on your disk. Older commits still contain them, and teammates
      lose their copy when they next pull.
   2. Keep sharing them.
   ```

   - **1** → `git rm --cached -- [the ContextForge files listed, by name]`, then step 3. This stages
     the removal and does not commit it: tell the user to commit it.
   - **2** → append these two lines to `.gitignore`, and stop here:

     ```
     # ContextForge docs are shared on purpose
     /doc/proof/
     ```

3. **Add the block** to the end of `.gitignore` with the Edit tool, keeping every existing line
   (Write only when the file does not exist):

   ```
   # ContextForge — local working docs, not part of the project
   /CLAUDE.md
   /doc/
   ```

   If `doc/` also holds files ContextForge did not create, list its own files by name instead of
   `/doc/`, so the user's real documents still reach git.

Then say in the final report: `Docs are git-ignored: they live only on this computer, so git is not
backing them up.`
