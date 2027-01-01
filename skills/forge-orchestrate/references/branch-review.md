# One review of the whole branch, by a fresh reviewer

Read this at 5f. Each part was already reviewed alone, except on a small lean job. This looks at the branch as one piece, where
parts can be right alone and wrong together.

## Which models exist

- **Leads, workers and checkers are Claude models**: whatever the Agent tool's `model` setting accepts.
  Suggest one for each in the plan, and let the user pick. When the parts differ, say which part gets which.
  - **Workers** (builders, and agents that only investigate): Sonnet on medium effort. The plan or the lead
    has already done the thinking, so the brief must leave no design choice open.
  - **Leads**: a stronger model, because they make those choices.
  - **Checkers**: Sonnet on high effort, told what to check by the session that planned the work (5b).
- **The branch reviewer is Opus on high effort by default**: a fresh Claude subagent with `model` `opus` and
  `effort` `high`, not one that built or reviewed a part. Always pass the effort: left out, it runs lower.
- **Another provider's model, such as Gemini, only when the user asks for it.** Never pick or suggest one
  because it is available: it uses up a separate allowance and sends the code to another company. In T3
  Code, `orchestrator_capabilities` lists these models and `delegate_task` starts one.

**The user chooses for this run with a flag or in plain words.** These mean the same kind of thing:
`--reviewer=<model>`, "use carbon on medium for review", "let gemini check it at the end". The same goes
for `--worker=<model>`. `--reviewer=none`, or "skip the final review", skips this step.

- **Match a short name to the listed models**: "carbon" is the one model with Carbon in its name. If it
  fits several or none, ask which. "Orchestrator" models start other agents, so use one only if the user
  names it as that.
- **Use the effort they named**, through the option that model lists. Not offered → say what is and ask.
  None named → the model's own default.
- **Send it once.** Do not retry or start a second run on another provider's allowance without asking.

**A model that was asked for but cannot be used is a stop, not a swap.** Say which one, why, and what is
available, and ask. If it fails at the review itself (a usage limit is the common case), see R4.

**The user must know when code leaves the computer.** The plan's `Models:` line says it: `final review by
<model>: this sends the branch's code to <company>`. If that line was not in the approved plan, do not
send anything. Ask first. That includes a model the user names after approving the plan: say which company
gets the code, and wait for a yes.

## R1. Send it

Only after 5a's secret check is clean for every commit on the branch.

```bash
git diff --stat [BASE]...HEAD
```
```bash
git diff [BASE]...HEAD
```

Under `[NO_COMMIT]`, use `git diff HEAD` plus the full text of new files. Never include ignored files.
Changes the user already had there are not part of this run: name them under `Approved` as the user's own, or
the reviewer calls them extras and they get removed.
Note `git rev-parse HEAD`, `git status --porcelain` and `git diff HEAD | git hash-object --stdin` first.

Send this brief. **Do not include your own opinion, the 5b verdicts, or findings already rejected**: a
reviewer told what to think agrees.
Open the saved plan file (1c) now and copy `Approved` and `Not doing` from it, not from memory.

```
Review this branch. You are read-only: do not edit, create or delete files, do not commit, and do not
start other agents. The repository is at [absolute path], checked out at the branch, so read any file
you need around the diff. To see what happens when code is changed, copy the project to a new temporary
folder, use absolute paths there, and delete that copy afterwards. In the copy, never run a git command that
writes (stash, checkout, restore, reset, commit): it can reach the real repository. Use `git show` to read
old code. Never change the repository, not even to put it back.

Goal: [TASK]
Approved: [each subtask as the user approved it: goal, done when, files. Add anything they agreed to later]
Not doing: [the plan's list, and places the user chose to leave as they are, or "none given"]
Test output from this branch: [the real output]
Tried in the app: [the 5e result, or NOT TRIED and why]
Diff: [the diff, or for one too large to paste, the exact git diff command to run]

Look for: behaviour that does not meet the goal; bugs; parts that disagree with each other; missing
error handling at the edges (user input, files, network); data loss; security holes; tests that would
pass even if the code were wrong; an existing test loosened or deleted to make the branch pass; a problem
hidden instead of fixed at its cause (skipped test, ignored
error, retry, longer timeout, hardcoded value), unless Approved allows it; extras: anything built that Approved does not ask for or need, the same
thing built twice, or more code or guards than the job needs.
Code that an approved item needs in order to work is not an extra, even if the plan does not name it. Nor is a
separate version the user chose to keep.
Do not report style or naming, and do not suggest new work.

For each finding give:
  [N] severity high | medium | low
  where: path:line
  wrong: what is wrong, in one sentence
  proof: the exact input or steps, and what happens. If you did not confirm it, write "not confirmed".
         For an extra: what it adds, and why no approved item needs it.
At most 10, worst first. "No findings" is a good answer. Do not pad.
```

**On a small lean job** nothing was reviewed before, so add 5b's four checks (spec, quality, over-engineering
with its list, design) to the brief, and shorten the last `Do not` line to `Do not suggest new work.`

When it returns, check that all three are unchanged (the last one catches an edit to a file that was
already changed). If they are not, stop and
show the user.

## R2. Answer every finding

Open the cited code. Decide from the code, not from how sure the reviewer sounds.

- **Accept** → a worker fixes it: a test that fails first, then the fix. Re-run 5a and 5b on the fix,
  then commit it as `fix: [what]`.
- **Reject** → write one line of proof: the code line or command output that shows it is wrong. "I
  disagree" is not proof.
- **An extra that is already built** → search for what uses it. Something approved needs it → reject. Nothing
  does → a worker removes it, with the tests that only cover it, then 5a and 5b on the removal, and commit it as
  `fix: remove [what]`. If it seems worth keeping, or you cannot tell, leave it and ask the user in the report.
- **New work outside the goal** → list it in the report as possible later work. Do not build it.

A test settles a dispute only if it fails without the change and passes with it.

## R3. One recheck, then stop

If anything was rejected, send only the rejections back once, to the same reviewer: each finding, your
proof, and "Reply per finding: AGREE, or STILL WRONG with new proof. Repeating the claim is not proof."

- **AGREE** → closed.
- **STILL WRONG, and the new proof holds up** → accept it and fix it.
- **Still disagreeing** → it goes to the user. No third round.

If a fix changed more than the finding needed, say so in the report. The branch is not reviewed again.

## R4. Report

```
Final review: [model] — [N] findings: [N] fixed, [N] rejected, [N] for you to decide
| # | Finding | Reviewer says | Claude says | Proof |   ← only the ones for the user, or leave out
```

**It failed, hit a usage limit, or returned nothing usable** → do not swap in another model. Finish the
rest of the run, report `Final review: NOT DONE — [reason, and when the limit resets]`, and offer three
choices: run it later, use a named other model, or merge without it. Never write it as passed. On a small lean
job nothing else has reviewed the branch, so run 5b once on it, and say that this is what was done.
