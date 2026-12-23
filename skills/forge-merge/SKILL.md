---
name: forge-merge
description: Land a reviewed local feature branch into main or master with a --no-ff merge, verify ancestry, safely delete merged branches, report the undo command, and ask about follow-ups that are easy to forget (push, version tag, release page, README, repo description). Triggers include "/forge-merge", "merge this branch back", "land the feature branch", "merge and delete the branch", "clean up the merged branch".
argument-hint: "[branch]"
allowed-tools: Bash, AskUserQuestion
---

# /forge-merge — Land a Verified Branch, Prove It Landed, Clean Up

Merges a finished feature branch into the repo's base branch, confirms it landed, then deletes it
and any sub-branches a parallel `/forge-orchestrate` run left behind.

`$ARGUMENTS` is the branch to land; with no arguments it lands the branch you are on, which is the
normal case. **This command commits** — one merge commit on the base branch, locally.

## CONTRACT (non-negotiable guarantees)

- **Local only, until you say yes.** No `git push`, no `git fetch`, no remote writes on its own. The last
  thing it does is ask (PHASE 5), and it does only what you agree to there or already asked for.
- **Never force-deletes.** `git branch -d` only, never `-D`. Git's refusal to delete an unmerged
  branch is the last line of defence, and forcing past it is exactly how work disappears.
- **Never resolves a conflict for you.** Two real intents collided and only you know which wins.
  Conflict → abort, confirm the base is back where it started, report, stop.
- **Never touches your working-tree changes.** A dirty tree gets a question, never a silent stash,
  never a silent commit.
- **Never re-runs `/forge-orchestrate`'s gates.** They ran at commit time and you reviewed the branch.
- **Never prints a check it didn't run.** Every report line reflects a real command's exit status.
- **Runs in any git repo.** It reasons about git refs, not code.
- **The user's own `CLAUDE.md` wins** over this file, including how a reply must start.
- **One git command per Bash call**, so every command runs identically on macOS, Linux, and
  Windows — no `||` chaining, no heredocs, no `2>/dev/null`. Silence on a missing ref comes from
  `--quiet`, not a redirect.

**A non-zero exit is often the answer, not a failure.** `git rev-parse --verify --quiet`,
`git merge-base --is-ancestor`, and `git branch -d` all use exit status to *say something*. Read the
code; don't retry and don't work around it.

---

## PHASE 0: Resolve What Is Being Merged

### 0a.0 Plan mode

If you have been told to write your plan to a plan file and make no other edits, plan mode is
active. Plan mode runs 0a through 0e with exactly one command excepted — resolving the branch and
`[BASE]`, checking the tree, checking for leftover worktrees, and showing what is about to land is
exactly the content a merge plan needs. The exception is 0d's first command: `git worktree
prune` deletes stale administrative directories under `.git/worktrees`, so skip it and run `git
worktree list` alone. The leftover-worktree check still happens; only the pruning waits — and
because the prune exists so that a worktree already deleted from disk does not stop the run,
ignore any listed entry whose path is gone. That is stale metadata, not a leftover worktree; only
one whose directory is still present can hold `[BRANCH]`. Nothing past 0e runs: PHASE 1 merges,
PHASE 3 deletes.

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

**Filling the plan.** *What changes* is one row per commit 0e listed, plus a row for each branch
that would be deleted. *Decisions I made for you* carries the resolved `[BASE]` and which probe
resolved it — guessing there merges into the wrong branch, so the user should see it. *How it runs*
is one line: `--no-ff merge on [BASE], then git branch -d. Then it asks about a push and other follow-ups.` *Verify*
is the ancestry check, `git merge-base --is-ancestor [BRANCH] [BASE]`.

A dirty tree or a leftover worktree still stops the run at 0c/0d. Do not fold either into the plan
as something the user will deal with later — they block the merge, and the plan cannot proceed
around them.

**On approval**, resume at PHASE 1 and run it as written.

### 0a. Resolve `[BRANCH]`

If `$ARGUMENTS` names a branch, that is `[BRANCH]`. Otherwise take the current branch:

```bash
git rev-parse --abbrev-ref HEAD
```

If the result is `HEAD`, you are on a detached HEAD — stop and say so; there is no branch to land.

Confirm the branch exists before going further:

```bash
git rev-parse --verify --quiet refs/heads/[BRANCH]
```

### 0b. Resolve the base branch as `[BASE]`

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

If nothing resolves — a repo on `trunk` or `develop` with no `origin/HEAD` to read it from — do not
improvise a base. List the candidates and ask with AskUserQuestion, excluding `[BRANCH]` itself:

```bash
git branch
```

Only stop outright if there is no other branch to merge into. If `[BRANCH]` and `[BASE]` are the
same, stop: you are already on the base branch and there is nothing to land.

### 0c. Dirty-tree check

```bash
git status --porcelain
```

If the tree is dirty, ASK — stash (`git stash push -u`) or abort. Uncommitted work mixes into the
conflict surface; recovery is worse than the wait.

### 0d. Leftover-worktree check

Clear stale metadata first, so a worktree already deleted from disk doesn't stop the run.

```bash
git worktree prune
```

```bash
git worktree list
```

If any worktree other than the main one has `[BRANCH]` checked out, report the exact paths and stop.
Git will not delete a branch checked out in a worktree, and catching it here is cheaper than
discovering it in PHASE 3 *after* the merge. Removing someone's worktree is not this command's call.

### 0e. Show what is about to land

```bash
git log --oneline [BASE]..[BRANCH]
```

```bash
git diff --stat [BASE]...[BRANCH]
```

**Three dots on the diff, never two.** `[BASE]...[BRANCH]` diffs against the merge base — the
branch's own changes. Two dots compares the tips, so everything `[BASE]` gained after the branch was
cut shows up as a difference. That is the common case, not an edge case.

Keep the commit count and the changed-file count; PHASE 4 needs them. Then continue without asking —
invoking `/forge-merge` after reviewing the branch *is* the confirmation.

**If the log is empty**, `[BRANCH]` is already merged or has no commits of its own. Skip PHASE 1 and
go to PHASE 2 — verification and cleanup are still what you want.

---

## PHASE 1: Merge

1. **Capture the undo anchor** — before the merge, or it is worthless:

   ```bash
   git rev-parse [BASE]
   ```

   Store as `[BASE_SHA]`.

2. **Check out the base:**

   ```bash
   git checkout [BASE]
   ```

3. **Merge with a real merge commit.** Summarize the feature in one line from 0e's commit log —
   what landed, not "merge branch X":

   ```bash
   git merge --no-ff [BRANCH] -m "merge [BRANCH]: [one-line summary]" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
   ```

   Two `-m` flags rather than a heredoc, which does not exist in PowerShell or cmd.

   **`--no-ff` is load-bearing.** It puts `[BRANCH]` into `[BASE]`'s ancestry — what PHASE 2 checks
   and what lets `git branch -d` accept the delete. `--squash` produces the same files but leaves
   the branch *not* an ancestor, so deleting would need `-D`. A fast-forward leaves no merge
   commit, so the feature could not be undone in one step.

4. **On conflict** (the merge exits non-zero and reports conflicted paths):

   ```bash
   git merge --abort
   ```

   Confirm the abort restored the base — both of these, and both must agree:

   ```bash
   git status --porcelain
   ```

   ```bash
   git rev-parse HEAD
   ```

   Empty status and `HEAD` equal to `[BASE_SHA]` means nothing was left half-merged. Report the
   conflicted files and STOP:

   ```
   ❌ Merge conflict — [BASE] moved since [BRANCH] was cut. Nothing was merged; [BASE] is untouched.

   Conflicted:
     [path]
     ...

   Fix it on the branch, where your tests still run:
     git checkout [BRANCH]
     git merge [BASE]
     (resolve, commit, re-verify)
   Then re-run /forge-merge.
   ```

   Resolving it here means picking a winner between two intents with no way to test the result.

---

## PHASE 2: Verify It Fully Merged

One check. `[BRANCH]`'s tip must be reachable from `[BASE]`:

```bash
git merge-base --is-ancestor [BRANCH] [BASE]
```

Exit 0 passes. `--is-ancestor` asks *is the first ref an ancestor of the second*, so `[BRANCH]` comes
before `[BASE]` — reversed, it answers a different question and passes for the wrong reason.

**On a non-zero exit, do not delete anything.** Run this once as a diagnostic to name what is
missing, then leave `[BRANCH]` alive and stop:

```bash
git log --oneline [BASE]..[BRANCH]
```

One check, because there is one question. That log coming back empty, `git branch --merged` listing
the branch, and `--is-ancestor` exiting 0 are the same reachability test in three spellings — which
is why the log belongs on the failure path only. `git branch -d` consults that same reachability, so
PHASE 3 is git's own backstop on the deletion, not an independent second opinion.

---

## PHASE 3: Delete the Merged Branch

1. **Get onto `[BASE]`** — git refuses to delete the checked-out branch. PHASE 1 already left you
   here; the already-merged path from 0e skipped PHASE 1 and its checkout, so run this then (a no-op
   otherwise) rather than watching `-d` fail with `cannot delete branch '…' used by worktree at '…'`:

   ```bash
   git checkout [BASE]
   ```

2. **Delete it:**

   ```bash
   git branch -d [BRANCH]
   ```

   `-d` refuses if git thinks the branch isn't merged. That contradicts PHASE 2 and means something
   about the refs is not what you think — quote git's exact message, leave the branch, stop. Never
   reach for `-D`.

3. **Sweep the orchestrate sub-branches.** A parallel `/forge-orchestrate` run leaves
   `[BRANCH]-st<i>` branches behind when its Phase 6 cleanup didn't finish. List them first — the
   glob cannot match `[BRANCH]` itself:

   ```bash
   git branch --list "[BRANCH]-st*"
   ```

   Strip the leading marker off each name: `git branch` prefixes the current branch with `*` and a
   branch checked out in **another worktree** with `+` — the case that shows up here. Feeding
   `+name` to `git branch -d` gets you `error: branch '+name' not found`, a confusing miss rather
   than the real refusal.

   Each was merged into `[BRANCH]`, now in `[BASE]`, so plain `-d` accepts them. One at a time:

   ```bash
   git branch -d [BRANCH]-st1
   ```

   A refusal comes in two flavours and they mean opposite things — read which one git printed:

   - **`cannot delete branch '…' used by worktree at '…'`** — housekeeping. Report the path and carry
     on with the sweep; one stubborn sub-branch is not a reason to abandon the cleanup.
   - **`the branch '…' is not fully merged`** — a **finding**, and the reason this sweep exists.
     `/forge-orchestrate`'s merge-back never completed for that subtask, so committed work on the
     sub-branch never reached `[BRANCH]` and therefore never reached `[BASE]`. Print what is
     stranded and leave the branch alone — it is the only copy:

     ```bash
     git log --oneline [BASE]..[BRANCH]-st1
     ```

   Git's own hint on that second message suggests `-D`. Do not take it.

---

## PHASE 4: Report

Counts come from 0e, not a fresh query — after the merge `git log [BASE]..[BRANCH]` is empty by
design, so re-querying reports zero commits for work that landed.

```
✅ /forge-merge complete — [BRANCH] → [BASE]

Merged:   [N] commits, [M] files changed
Verified: [BRANCH] is an ancestor of [BASE]   pass
Deleted:  [BRANCH]
          [BRANCH]-st1   (orchestrate worktree sub-branch)

Local only — nothing was pushed.
  Undo the merge:   git reset --hard [BASE_SHA]   (while on [BASE])
```

Drop the sub-branch line when there were none; list any branch you preserved with git's reason. If
0e found the branch already merged, say so in place of the `Merged:` line rather than printing zero
commits as if work landed, and drop the undo line — there was no merge to undo.

Then go straight to PHASE 5, in the same message.

---

## PHASE 5: Ask What Might Be Forgotten

People forget the small things around a merge. **Look first, then ask. Always ask, even after a typo fix,
and never do any of it unasked.**

### 5a. Look

Read-only, and quick. A command that fails or a tool that is missing → leave that item out.

```bash
git remote -v
```
```bash
git status -sb
```
```bash
git describe --tags --abbrev=0
```
```bash
git log --oneline [last tag]..[BASE]
```

If the remote is on GitHub and `gh` is installed:

```bash
gh repo view --json description,latestRelease
```

Compare these with what landed (0e's log and diff):

| Item | Worth asking when |
|---|---|
| Push | there is a remote, and `[BASE]` is ahead of it |
| Version tag | the repo already uses tags, and something a user would notice landed since the last one. Part of the push's item when there is a remote |
| Release page | the repo already has release pages, or something was removed since the last tag. Part of the tag's item |
| README, or other docs in git | they describe something that this merge changed, or miss something new that a user needs |
| Repo description | it says something that is no longer true |
| A step the project asks for | its `CLAUDE.md` or README lists something to do after a release or a merge |

**Suggest the tag's number, with the reason in a few words:** something was removed or works differently
→ first number up; something new → middle number up; only fixes → last number up. Follow the style of the
existing tags. Wording and typo fixes alone do not need a new tag.

### 5b. Ask

At most **3 items**, most important first, one plain line each: what, why, and your advice. More than 3 →
ask the top 3 and end with `Smaller things: [N]. Ask me to list them.`

```
Before we call it done:
1. Fix the README? It still says the old command. I'd do it.
2. Push to GitHub and tag it 2.1.0, with a release page? There is a new feature since 2.0.0. I'd do it.
3. Update the repo description? It still says "five skills". I'd do it.

Reply "yes to all", the numbers you want, or "no".
```

- **Plain words.** Say "push to GitHub" or "push it online", not `main` or `origin`. No command names, no
  explanations of how you checked.
- **Each item must work if it is the only one chosen.** One needs another → make them one item. A tag
  carries its commits with it, so with a remote it is "Push it, and tag it 2.1.0", never a separate line.
- **Do not review the code here.** That was done before the merge. This is only about what surrounds it.
- **Only what you found.** Never fill the list up, never list what is fine, and do not repeat something the
  user already asked for or already turned down in this session.
- **Nothing found** → one line, and still one question: `Nothing else looks out of date. Push it to
  GitHub?` With no remote, or nothing to push: `Nothing else looks out of date. Anything you want to add?`
- **Already asked to push or tag with the merge?** Ask about the others first, so they can go out together.

### 5c. Do what they chose

Only the items they said yes to, in this order: file fixes (committed, message in the repo's style), push,
tag, release page, description. Check each one afterwards, for example that the remote has the commit, and
report one line each. No answer is not a yes. A push that is refused is reported, never forced.

---

**Maintainer note.** The `base-branch` shared block is duplicated verbatim in `/forge-orchestrate` on
purpose, because a skill can be installed alone. Edit one copy, update the other; the README's
*Shared blocks* table lists every location.
