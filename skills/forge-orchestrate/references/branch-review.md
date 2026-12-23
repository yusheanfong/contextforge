# One review of the whole branch, by a second model

Read this at 5f. Each part was already reviewed alone. This looks at the branch as one piece, where
parts can be right alone and wrong together. A different company's model misses different things.

## Which models exist

- **Workers are Claude models**: whatever the Agent tool's `model` setting accepts.
- **The branch reviewer can be another provider's model** when this session can reach one. In T3 Code,
  `orchestrator_capabilities` lists them and `delegate_task` starts one. Prefer the strongest Gemini
  model listed, at high effort when it offers that option.
- **Neither tool here** → the reviewer is a fresh Claude subagent. Skip it on a one-part branch: 5b
  already read the same diff.

`--worker=<model>` and `--reviewer=<model>` choose for this run. `--reviewer=none` skips this step.

**A model that was asked for but cannot be used is a stop, not a swap.** Say which one, why, and what is
available, and ask. If it fails at the review itself (a usage limit is the common case), see R4.

**The user must know when code leaves the computer.** The plan's `Models:` line says it: `final review by
<model>: this sends the branch's code to <company>`. If that line was not in the approved plan, do not
send anything. Ask first.

## R1. Send it

Only after 5a's secret check is clean for every commit on the branch.

```bash
git diff --stat [BASE]...HEAD
```
```bash
git diff [BASE]...HEAD
```

Under `[NO_COMMIT]`, use `git diff HEAD` plus the full text of new files. Never include ignored files.
Note `git rev-parse HEAD`, `git status --porcelain` and `git diff HEAD | git hash-object --stdin` first.

Send this brief. **Do not include your own opinion, the 5b verdicts, or findings already rejected**: a
reviewer told what to think agrees.

```
Review this branch. You are read-only: do not edit, create or delete files, do not commit, and do not
start other agents. The repository is at [absolute path], checked out at the branch, so read any file
you need around the diff. To see what happens when code is changed, copy the project to a new temporary
folder, use absolute paths there, and delete that copy afterwards. Never change the repository, not even
to put it back.

Goal: [TASK]
Done when: [each success criterion]
Test output from this branch: [the real output]
Tried in the app: [the 5e result, or NOT TRIED and why]
Diff: [the diff, or for one too large to paste, the exact git diff command to run]

Look for: behaviour that does not meet the goal; bugs; parts that disagree with each other; missing
error handling at the edges (user input, files, network); data loss; security holes; tests that would
pass even if the code were wrong.
Do not report style, naming, or work outside the goal.

For each finding give:
  [N] severity high | medium | low
  where: path:line
  wrong: what is wrong, in one sentence
  proof: the exact input or steps, and what happens. If you did not confirm it, write "not confirmed".
At most 10, worst first. "No findings" is a good answer. Do not pad.
```

When it returns, check that all three are unchanged (the last one catches an edit to a file that was
already changed). If they are not, stop and
show the user.

## R2. Answer every finding

Open the cited code. Decide from the code, not from how sure the reviewer sounds.

- **Accept** → a worker fixes it: a test that fails first, then the fix. Re-run 5a and 5b on the fix,
  then commit it as `fix: [what]`.
- **Reject** → write one line of proof: the code line or command output that shows it is wrong. "I
  disagree" is not proof.
- **Outside the goal** → list it in the report as possible later work. Do not build it.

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
choices: run it later, use a named other model, or merge without it. Never write it as passed.
