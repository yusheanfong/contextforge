# SYNC — bring the docs and diagram up to date

Runs by itself at the end of `/forge-orchestrate`. Run it by hand after changing code any other way.

**Arguments:** `--from <commit>` sets the starting point. `--no-changelog` means another skill called
this one: it writes the changelog itself, and nobody may be asked a question, so mismatches are
returned instead.

## S1. Find the starting point

Use the first that exists: `--from <commit>`; the commit saved in `doc/.synced-commit`; otherwise
none. Confirm it is real:

```bash
git cat-file -e <commit>
```

No starting point, no git, or a failed check → check **every** managed section against the code
instead of only the changed ones, and say so in the report.

## S2. See what changed

```bash
git diff --name-status <commit> -- . ":(exclude)doc" ":(exclude)CLAUDE.md" ":(exclude)graphify-out"
```
```bash
git ls-files --others --exclude-standard
```

Together these cover commits, uncommitted edits and new files. Nothing listed → `DOCS: unchanged`,
`DIAGRAM: unchanged`, go to S6.

## S3. Refresh the sections the changes touch

Read [`fence-format.md`](fence-format.md) for what each section holds.

1. From the changed files, pick only the sections they affect. New screen → `app-flow` and
   `design-brief`. New table → `backend-schema` and `domain-model`. New folder or moved file →
   `solution-structure`. New main action, or a different start command → `how-to-check`. New main part →
   `architecture` and `claude-summary`. A change inside one function usually affects none, and that is a
   fine answer.
2. Read the changed files, and enough around them to be right.
3. Edit only the lines that are no longer true, or are missing. Leave correct lines as they are, so
   the user can see what moved.
4. `doc/code-notes.md` or `doc/how-to-check.md` missing (docs from an older version) → create it from
   [`doc-templates.md`](doc-templates.md), with `Test version: not confirmed`. A new outside service or
   database makes an old `not needed` or `ready` a mismatch (S4).
5. In `doc/code-notes.md`, look up each changed file. Moved or renamed → move its notes to the new path.
   The code a note explains was removed by this change → remove the note. Never delete a note for any
   other reason: the code cannot give it back.

## S4. Look for disagreements

Read the user-written parts of the docs you touched, the notes on the changed files, and the diagram's
boxes and arrows.

- **The change you are syncing made a managed line out of date** → that is what sync is for. Update it.
- **Anything else that contradicts the code is a mismatch.** A user-written line the code breaks. A
  managed line or an arrow the code does not support, though nothing in this change explains it.

For each mismatch, note what the doc says (file), what the code does (file and line), and ask the user
which is right. Change nothing until they answer. The doc is out of date → fix the doc. The code is
wrong → leave both, and add it to the report as work to do. Under `--no-changelog` do not ask: return
them.

## S5. Refresh the diagram

Read [`diagram.md`](diagram.md). It redraws only when the main parts, or how they connect, changed.

## S6. Record it

1. Unless `--no-changelog` was passed, and only if something changed, append one line to
   `doc/changelog.txt`: `[YYYY-MM-DD] | Docs refreshed | [what changed in the project, plainly]`.
2. Save the current commit (`git rev-parse HEAD`) as the only line of `doc/.synced-commit`.
3. Do STEP 2 of `SKILL.md` (keep these files out of git).

## S7. Report

**Run by hand, on docs from an older version:** if `CLAUDE.md` has no `### Test Version Only` or
`### No Comments in Code` section, and the user's global `~/.claude/CLAUDE.md` does not cover it, show the missing text from [`doc-templates.md`](doc-templates.md) and
offer to add it under `## Coding Rules`. Add it only after a yes.

```
DOCS: [each file — what changed in it], or "unchanged"
DIAGRAM: [the line diagram.md returned]
MISMATCHES: [doc file says X; code at path:line does Y], one per line, or "none"
```

When run by hand, follow it with one plain sentence on what the user should look at.
