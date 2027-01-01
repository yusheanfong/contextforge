# Lead mode — a big job, with one lead agent per area

Read this at 1b, only when the job is **big**. A small job never uses it.

This session is the **assistant**: it talks to the user, plans, starts the leads, joins their work and
runs the final test. It writes no feature code. Each **lead** owns one area and runs its own builders and
checkers. That keeps this session's memory for the user and the plan, not for test logs and fix rounds.

## L1. Split into areas (1b)

An **area** is a part that can be built and tested without waiting for the others, such as payments or
screens.

- **One lead per area, as many as the project needs.** No fixed limit. Never make up an area to get one more
  lead: each lead has to read the project again, and that uses the user's allowance.
- **An area has 2 to 6 subtasks.** One subtask needs a worker, not a lead. More than six is two areas.
- **Each file belongs to one area.** A file two areas must change is a shared part.
- **Shared parts** are what two or more areas rely on: a data format, a function name, a setting. Decide
  each one now, in exact terms. Two leads that each guess the format of an order build two halves that do
  not fit.
- **An area that needs another area's result** starts after that one is joined.

## L2. Show it in the plan (1c)

Replace the numbered list in the plan with this. Everything else in 1c stays.

```
Size: big — [N] leads, because [the areas, and why they can be built apart]
Agents: lean, [N] ([leads, workers, one checker per lead, 1 final review]); full, [N] ([a checker per worker])

Shared first: [what it is, exactly as agreed] — files: [paths], or "none"

Lead: [area] — owns [paths]
  1. [goal]
     done when: [criterion]   files: [paths]   after: none
Lead: [area] — owns [paths]
  ...
```

If the user would rather keep it small, plan it with workers only, and say if it is then more than six
subtasks. More leads, or different areas, than the approved plan is a change of plan: ask first.

## L3. Build the shared parts first

After Phase 2, one worker builds them on `[BRANCH]`, through 5a to 5d, with 5b before the commit in lean mode too: every lead builds on them. **Commit them before any lead
starts**: a new worktree holds only what is committed. Note `git rev-parse HEAD` as `[START]`, and
`git stash list`.

**If that commit was refused or had to be approved**, the user has a setting that asks before commits. Every
lead will meet it too, where the user may not be looking. Before starting them, say so and give the rough
number of commits to expect. Never change the setting.

## L4. Start the leads

Start every lead that is ready at the same time. Each gets its own worktree and branch, so two leads
cannot overwrite each other.

**In T3 Code** (a `delegate_task` tool exists; it may load late, so try it by name once): each lead is its
own thread, which the user can open to see its agents. Call `delegate_task` with `isolation` `worktree`,
`mode` `async`, a `title` of `Lead: [area]`, and the lead model and its effort from the plan. T3 Code makes the worktree
from this checkout's current commit, so `[BRANCH]` must be checked out here. Do not make one yourself.
Keep the `taskId` and `childThreadId`. Then end your turn: a finished lead wakes this session.

**Anywhere else**, or if that call is refused: make one worktree per lead, then start each lead with the
Agent tool, `subagent_type` `general-purpose`, and the lead model and its effort from the plan. Keep its agent ID.

```bash
git worktree add ../<repo>-<area> -b [BRANCH]-<area> [BRANCH]
```

If the lead reports that it cannot start agents, do not let it build alone. Run its subtasks from here,
as a small job.

**Heavy commands take turns.** Leads share one computer, and two full test runs or builds at once can slow it to
a crawl or make tests fail for no real reason. `[LOCK]` is the absolute path of a folder that does not exist
yet, in the temporary folder, never in the project. Before a command that keeps the computer busy for more
than about 30 seconds, a lead or its agent runs `mkdir [LOCK]`. That works for only one of them at a time.

- It worked → run the command, then `rmdir [LOCK]`, also when the command failed.
- It already exists → do lighter work and try again later, or wait in one command. Never remove a lock someone
  else made. Still there after 15 minutes → report BLOCKED.

**The lead's brief.** A lead sees nothing of this session. `[SKILL]` is the absolute path of the folder
holding this skill's `SKILL.md`. Fill this in and send it:

```
You are the lead for one area of a larger feature. This brief tells you to start agents of your own:
builders and checkers. Do not write the code yourself.

Feature: [TASK]
Your area: [area]. Paths you own: [paths]
Shared parts, already built, do not change them: [exactly what was agreed, and where it is]
Being built by others now, do not touch: [area — paths, one per line]
Lock for heavy commands: [LOCK]. The rules are under "Heavy commands take turns" in
[SKILL]/references/lead-mode.md. Pass them on to your agents.

Work in: [worktree absolute path / the folder you start in]. Make every edit and run every command there.
Main checkout, read only: [absolute path]. The docs are there, in doc/.
First run: git merge-base --is-ancestor [START] HEAD
If it fails, stop and report BLOCKED: you are missing the shared parts.

Same thing in other places, as the user chose: [what changes, what stays as it is, or "nothing"]

Risks in your area, from the plan: [one per line, or "none"]

Your subtasks:
1. [goal]
   done when: [criterion]   files: [paths]   after: none

Models, chosen by the user: builders [WORKER, and its effort]; checkers [CHECKER, and its effort]. Pass the
effort every time you start one. An agent that only investigates counts as a builder here.
Mode: [MODE].

The plan is already approved. Read [SKILL]/SKILL.md, only Phase 3, Phase 4 and 5a to 5d, and follow them for
your subtasks, with these differences:
- [BRANCH] in that file means the branch you are on. Commit there. Never merge into another branch, and
  never push.
- Skip what it says about a big job. You are the lead: never start another lead.
- Start agents with the Agent tool, run_in_background false. Independent subtasks get a builder each, at
  the same time.
- Checkers: in full mode, one for every builder's work. In lean mode, one for the whole area, after its last
  commit, on git diff [START]...HEAD. Phase 5 names what cannot wait for that. Either way you write its MUST
  CHECK questions: you know this area best.
- Two or more builders at once: follow [SKILL]/references/worktree-mode.md. There, <repo> is the name of
  your own worktree folder. Remove those worktrees and their branches before you report.
- Run the checks yourself. An agent saying "tests pass" is not a result.
- Never ask the user anything. If something needs a decision (scope, another place that uses the same
  thing, a workaround, data, money, a login, a protected file, a shared part that has to change), commit what is finished, stop, and report NEEDS_DECISION.
- A secret in the diff: do not commit. Stop and report where it is, never its value.
- A commit that is refused: leave the files staged, stop, and report BLOCKED with the exact command. Never
  reach the commit another way.
- Leave out the app try-out, the whole-branch review and the project docs. The assistant does those.

Report back with only this, 20 lines at most, no logs:
AREA:      [area]
STATUS:    DONE | NEEDS_DECISION | BLOCKED
BRANCH:    [name] at [worktree absolute path]
COMMITS:   [sha — summary, one per line]
CHECKS:    [lint, tests, secrets: result of your own last run]
REJECTED:  [reviewer finding — why it was wrong, or "none"]
LEFT OPEN: [small thing — why it is safe, or "none"]
NOTES:     [path — name — why it is this way, or "none"]
QUESTION:  [only for NEEDS_DECISION or BLOCKED: what, the options, your recommendation]
```

## L5. While they work

- **NEEDS_DECISION** → ask the user, naming the area, add the answer to the saved plan, then send it to the same lead:
  `t3_thread_send` with its `childThreadId`, or `SendMessage` with its agent ID. Other leads keep going.
  If the answer changes something in another area, send it to that area's lead too. Already joined → build it on
  `[BRANCH]` as its own subtask.
- **A shared part has to change** → it affects every area that uses it. Agree the change with the user, build
  it on `[BRANCH]`, then tell each of those leads to merge `[BRANCH]` into its own branch.
- **BLOCKED on a refused commit** → run that exact command from here, after `cd` into the lead's worktree, so
  the user gets the question in this session. Then tell the lead to go on. If it is refused here too, stop.
- **BLOCKED** for another reason, or the same check failed twice → Phase 4's rules for a blocked worker.
- **A lead stopped halfway** → its finished subtasks are committed. Continue the same lead, or start a new one
  on that branch with only what is left. Say so in the report. At a usage limit, Phase 4's rule comes first:
  the other leads are about to stop too. Remove a lock that a stopped lead left behind.

Do not read a lead's thread or its diffs to follow along. The report is enough, and L6 checks the work.

## L6. Join the work

One lead at a time, as each reports `DONE`:

```bash
git diff --name-only [BRANCH]...<lead branch>
```

A path outside the area's own → find out why before joining. Then:

```bash
git merge --no-ff <lead branch> -m "merge <area>: [summary]"
```

**A conflict** → `git merge --abort`. Send it to that lead: merge `[BRANCH]` into its own branch, resolve it,
run its checks again, commit, and report. It knows the code; this session does not.

## L7. The final test

When everything is joined, **this session runs all of 5a itself** on `[BRANCH]`. Each lead tested only its
own part, and parts that pass alone can fail together. A lead's result is a claim, never a result to
report. Keep the output short: the totals, and the failures only.

A failure goes to the lead whose area it is in, which first merges `[BRANCH]` into its own branch. If no
single area is at fault, start one worker on `[BRANCH]`. 5c's stopping rules apply. Then go to 5e and 5f. What
they find is fixed the same way: this session does not edit the code itself, however small the fix.

`git stash list` must be the same as before the leads started. A new entry was left by an agent: say so in the
report, with what it holds, and do not drop it.

## L8. Clean up and report (Phase 6)

Remove each lead's worktree, then its joined branch. `git worktree list` shows the paths.

```bash
git worktree remove <lead worktree path>
```
```bash
git branch -d <lead branch>
```

Never force either. One that will not go is named in the report, with its path.

Under `Commits:` in the report, group by area. Add every lead's NOTES, LEFT OPEN and REJECTED lines to the
usual places, and this line above `Checks:`:

```
  Leads:    [area — N subtasks, status, one per line]
```
