# Check only — find out, and change nothing

Read this at 0b, when the user wants an answer and no change: "check what can be improved, no actual
changes", "find out why", "is this safe". The result is a report in this chat. It replaces the parts of
`SKILL.md` named here; the rest applies. For one broken thing, `/forge-diagnose` fits better: offer it.

## Nothing changes

No edit, new file, commit, branch, stash, worktree or push in the project, and no doc refresh, even if a
project rule asks for one. Do not train, build into the project, or touch a real service. Scripts that only
read are fine, when everything they write goes to `[SCRATCH]`: a temporary folder outside the project, with
one subfolder per agent. **Every agent runs its scripts from its own subfolder**, because a script that saves
a file without a full path saves it where it runs.

Before the first agent starts, note `git status --porcelain --ignored`, `git branch`, `git stash list` and
`git worktree list`.

## The plan (Phase 1)

As in `SKILL.md`, with questions in place of subtasks. `done when` is the evidence that would answer the
question. No branch name, and `Try it:` says that nothing is built. Small or big is decided the same way, with
an area being a part that can be investigated alone.

## The work, in place of Phases 2 to 5e

- **Workers are investigators.** Each gets one question, the files and results to start from, how many more it
  may open, and when to stop. Several can run at once, because none of them writes in the project.
- **Findings go to a file as they are found**, never only at the end: `[SCRATCH]/<area>/findings.md`. For each:
  the claim, the file and line or the recorded result, measured or estimate, and what would prove it wrong.
  What comes back to the caller is a summary of 20 lines at most, with that path.
- **One checker**, for the whole job or for each lead, after the investigators. It gets about 5 findings, the
  ones that would change the answer, with the exact files to open, and tries to prove each one wrong. Every
  other finding is reported as `not checked`.
- **On a big job** start each lead as in L4 of [`lead-mode.md`](lead-mode.md), but with no worktree: `isolation`
  `shared` in T3 Code. Nothing is written, and a copy of a large project can be many gigabytes. Skip L3, L6
  and L8. The brief:

```
You are the lead for one area of an investigation. This brief tells you to start agents of your own:
investigators and one checker. Nothing in the project may change.

Question: [TASK]
Your area: [area]. Start from: [paths, and recorded results]
Already known or ruled out: [list, or "none"]
Project, read only: [absolute path]
Your folder, the only place you may write: [SCRATCH]/<area>. Run every script from there.
Other leads are working on this computer. Lock for heavy commands: [LOCK]

Your questions:
1. [question]
   done when: [the evidence that answers it]

Models, chosen by the user: investigators [WORKER, and its effort]; checker [CHECKER, and its effort].

The plan is already approved. Read [SKILL]/references/check-only.md, "Nothing changes" and "The work", and
the heavy commands part of [SKILL]/references/lead-mode.md. Follow them, and pass the limits on to every agent
you start.
Start agents with the Agent tool, run_in_background false. Never start another lead, and never ask the user
anything: report NEEDS_DECISION instead.

Report back with only this, 20 lines at most:
AREA:        [area]
STATUS:      DONE | NEEDS_DECISION | BLOCKED
FINDINGS:    [path of your findings file]
TOP:         [finding — evidence — measured or estimate, one per line, best first]
NOT CHECKED: [finding, one per line, or "none"]
QUESTION:    [only for NEEDS_DECISION or BLOCKED]
```

## The final test, in place of 5a and L7

This session opens the source of each main claim itself, and runs the main measurements again where that is
quick. Then it compares the four git results with the ones from the start. A difference → show the user, and
never undo it unasked.

## The final review (5f)

Send the draft report instead of a diff, with the brief in [`branch-review.md`](branch-review.md) changed: the
goal is the question; look for claims the evidence does not support, numbers that do not match their source,
missing risks and a wrong order. A model from another company is also told not to open photos, personal data,
model files or anything holding a password. Check each point at its source before accepting it.

## The report, in place of Phase 6

The answer first. Then the findings, best first: evidence, measured or estimate, effort, risk, and how to test
it. Then `not checked`, any project notes found to be out of date, and what the final review changed. Say
where the findings files are and that a restart can clear them, and offer to save them in the project.
Delete tools and large files this run put in `[SCRATCH]`, never the findings.
