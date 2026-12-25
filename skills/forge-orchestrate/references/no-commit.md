# `--no-commit` — the whole pipeline with zero git writes

Read this only when `--no-commit` was passed. Everything in `SKILL.md` applies except:

- **No branch, no commits, no worktrees, no stash.** Skip Phase 2 and 5d. Every worker edits the
  current checkout.
- **A dirty tree is fine**, but note what was already changed before the first worker starts
  (`git status --porcelain`), so the report separates the user's own edits from this run's.
- **One worker at a time, and no leads.** With no commits between them, parallel workers would overwrite each
  other. A job that is too big for six subtasks has to be split, or run with commits: say so.
- **In lean mode** 5f is the only review, as on any small job, and it sees every change at once. The next point
  is for full mode, and for the parts lean checks early.
- **The reviewer needs help telling subtasks apart.** Nothing commits, so `git diff -- [files]` shows
  every change so far. For any file an earlier subtask, or the user, already changed, add this to the
  reviewer's brief:

  ```
  Out of scope — <path> also carries earlier changes ("<whose, or that subtask's goal>").
  Review only the hunks belonging to THIS subtask, and never delete-list the earlier work.
  ```
- **5e and 5f still run**, on the working tree.
- **Phase 6** still refreshes the docs and records progress, and leaves those changes uncommitted.
- **The report** says `Mode: --no-commit — changes left in your working tree` in place of the branch
  and commits.
