# ContextForge

Six Claude Code skills for building software with a plan you approve, checks that really run, and docs
that stay true to the code.

```
/forge-contextmap   → write the project docs and an architecture diagram   (start here)
/forge-orchestrate  → plan, build, check and commit a feature
/forge-merge        → land the finished branch, delete it, and ask about what you may have forgotten
/forge-diagnose     → find the root cause of a bug without changing code
/forge-audit        → find code that can be deleted or made simpler
/forge-summary      → plain-English catch-up on this session, or this codebase, with a link to the diagram
```

## Quickstart

In your terminal:

```bash
claude plugin marketplace add https://github.com/yusheanfong/contextforge.git
claude plugin install contextforge@contextforge
```

Then, inside your project:

```
/forge-contextmap                 # once: reads the code, checks its understanding with you, writes the docs
/forge-orchestrate <feature>      # shows a plan and waits for your "go"
/forge-merge                      # after you have looked at the branch
```

Repeat the last two for each feature. The docs refresh by themselves. A plugin install puts the plugin
name in front (`/contextforge:forge-orchestrate`). Asking in plain words works too.

## How a feature gets built

1. **Plan.** You get what will change and why, in plain words, with the risks and real options when there are
   any. It suggests a model for each role and asks which you want. Nothing is touched until you approve.
   If what you want to change is also used elsewhere, such as one icon on five pages, it asks: all, only this
   one, or some? The approved plan is saved, so a long or paused run keeps to what you agreed.
2. **Build.** Claude workers build each part on a new branch, test first. Independent parts run side by
   side in separate checkouts.
3. **Check.** Lint, tests and a secret scan, for every part. Parts that are risky to get wrong, such as
   payments or logins, also get a read-only reviewer straight away. A leaked secret blocks the commit. If the same check fails twice, it stops and asks you.
4. **Try it.** Claude starts the test version of your app, uses the new feature and shows you proof, such as
   a screenshot. It never touches the real version.
5. **Second opinion.** A fresh Opus reviews the whole branch once, or the model you name, and looks for anything you didn't approve. Claude fixes each finding or rejects
   it with proof, the reviewer rechecks the rejections once, and whatever is still disputed comes to you.
6. **Docs.** The docs and diagram are updated to match. If a doc says one thing and the code does
   another, you are asked which is right.
7. **You merge.** The report starts by saying whether the branch is ready to merge, and what was not checked.
   `/forge-merge` lands it locally, then asks about things that are easy to forget: a push, a
   version tag, a release page, an outdated README or repo description. At most three short questions, and
   nothing leaves your computer until you say yes.

### Big jobs get lead agents

You only ever talk to one session, the assistant. How it works depends on the size of the job, and the plan
says which it is. You can ask for the other.

```
Small:  You → Assistant → builders → final review

Big:    You → Assistant → Lead: payments → builders + 1 checker
                        → Lead: screens  → builders + 1 checker
                        → final review
```

- **A big job has more than six parts, in two or more areas that can be built apart.** Each area gets one
  lead, as many as the project needs.
- **The assistant settles what the areas share first**, such as a data format. Then it starts the leads, joins
  their work and runs all the tests itself. It writes no code, so its memory stays free for you.
- **Each lead works in its own worktree** (a separate copy of the project), so they cannot overwrite each
  other. Questions come to you through the assistant.
- **In [T3 Code](https://t3.codes), each lead is its own thread** that you can open to see its agents.
  Elsewhere, leads are normal Claude agents.
- **Each lead tells its checker what to check**, and the checker then looks for anything the lead missed.
- **Big jobs use more of your allowance**, because each lead reads the project too.

### Just checking

Ask for an answer instead of a change, such as "check what would make this faster, no actual changes". You
approve a plan as usual. Then agents investigate, a checker tries to prove the main findings wrong, and you get
a ranked report. Nothing in your project changes.

### Lean or full

Every agent costs allowance before it does any work, so the default is **lean**: few agents, and one review
instead of several. Say **"full"** for a separate checker on every part. The plan shows how many agents each
one needs before you approve.

## What it keeps in your project

| File | What it holds |
|---|---|
| `CLAUDE.md` | this project's goal and main parts. Rules you already have in your global `~/.claude/CLAUDE.md` are not repeated |
| `doc/prd.md`, `doc/task-list.md` | features, and the build order. Yours: only task ticks are written for you |
| `doc/architecture.md`, `solution-structure.md`, `domain-model.md`, `api-contract.md`, `app-flow.md`, `coding-standard.md`, `security.md` | how the project works. `design-brief.md` and `backend-schema.md` join them when there is a UI or a backend |
| `doc/code-notes.md` | why the code is the way it is, grouped by file |
| `doc/how-to-check.md` | how to start and try the test version, and what must never be touched |
| `doc/mistakes.md` | what reviews caught. The same kind twice, and an automatic check is suggested |
| `doc/diagram/architecture.html` | the main parts and how data moves between them. Open it in a browser |
| `doc/progress.txt`, `doc/changelog.txt` | what was done, and when |

**These files stay out of git.** ContextForge adds `CLAUDE.md` and `doc/` to `.gitignore`, so people who
clone your repo do not get them. That also means git is not backing them up. To share them with a team
instead, replace that block with these two lines: `# ContextForge docs are shared on purpose` and
`/doc/proof/` (screenshots stay private).

**A test version and a real version.** Claude only ever runs the test version: made-up data, fake payments.
New projects with a database, logins or payments get a first task that sets up the two. If there is no
test version, or Claude cannot tell which one it is looking at, it does not start the app, and says so.

**No comments in code.** Agents use clear names, and put reasons the code cannot show in
`doc/code-notes.md`, where both you and the next agent can read them. Comments that tools need, such as
lint directives and licence headers, stay.

**Your own words are safe.** Only text between `<!-- graphify:auto start/end -->` markers is rewritten.
Everything outside them is yours.

**The diagram has to prove itself.** Every box and arrow must quote a real line of code, and a script
checks that the line exists. No proof, no arrow.

## Options

| Option | Skill | Effect |
|---|---|---|
| `--worker=<model>` | orchestrate | which Claude model builds. Sonnet on medium effort if you do not say |
| `--reviewer=<model>` or `none` | orchestrate | which model reviews the whole branch. Opus on high effort if you do not say |
| "full", in plain words | orchestrate | a separate checker for every part. Uses more of your allowance |
| `--no-commit` | orchestrate | builds and checks, but leaves the changes uncommitted and makes no branch |
| `doc/diagnosis-<name>.md` | orchestrate | builds the fix from a `/forge-diagnose` handoff |
| `sync` | contextmap | refresh the docs after changing code some other way |
| `--new` | contextmap | start with an interview, even if there is code already |
| `<path>`, `--quick` | audit | limit the sweep, or skip confirming each candidate |
| `session`, `project` | summary | recap this session (the default), or explain the codebase and how its parts fit together. Both link the diagram and warn when it is out of date |

With no arguments, `/forge-orchestrate` offers the next task in `doc/task-list.md`.

**Plain words work for models too**, such as "use carbon on medium for review".

**A reviewer that is not a Claude model sends your code to another company.** With Gemini, that is Google.
It happens only when you ask for such a model, only when this session can reach it (today that means
running in [T3 Code](https://t3.codes)), and only after the plan you approved said so. A model you ask for
by name is never swapped quietly: if it is not available, you are asked.

## Requirements

- Claude Code with plugin support, and git.
- **Optional:** Node 18+ and the [Archify](https://github.com/tt-a1i/archify) skill, for the diagram. The
  docs work without them. Node also speeds up `/forge-audit`.
- **Optional:** [gitleaks](https://github.com/gitleaks/gitleaks), for a stronger secret scan than the
  built-in pattern search.

## Upgrading

```bash
claude plugin marketplace update contextforge
claude plugin update contextforge@contextforge
```

**Graphify is no longer needed.** Older versions installed it, along with a git hook that rebuilt a graph
after every commit. Existing docs keep working. To clean up a project, open `.git/hooks/post-commit`: if
it starts with `# contextmap: refresh the knowledge graph`, delete that file. Then delete the
`graphify-out/` folder if you do not use it.

**The Codex mode was removed.** `/forge-orchestrate codex` no longer exists.

<details>
<summary>Manual install, and uninstalling</summary>

Copy the skills instead of using the plugin. Each one also works alone:

```bash
git clone --depth 1 https://github.com/yusheanfong/contextforge /tmp/contextforge
mkdir -p ~/.claude/skills
cp -R /tmp/contextforge/skills/* ~/.claude/skills/
```

Use one method, not both, or every skill shows up twice. To remove the copies:

```bash
rm -rf ~/.claude/skills/forge-*
```

To remove the plugin:

```bash
claude plugin uninstall contextforge@contextforge
claude plugin marketplace remove contextforge
```

</details>

## For maintainers

Each skill installs alone, so no skill may need another skill's files to work. `/forge-summary` runs the
diagram check from `/forge-contextmap` when it is there, and says so when it is not. Text that several need is
duplicated between `<!-- forge:shared-block NAME -->` markers. Change one copy, change them all, then:

```bash
node scripts/check-shared-blocks.mjs
claude plugin validate .
```

| Block | Copies |
|---|---|
| `base-branch` | `forge-merge/SKILL.md`, `forge-orchestrate/SKILL.md` |
| `plan-mode` | `references/plan-mode.md` in orchestrate, diagnose and contextmap; `SKILL.md` in merge and audit |
| `minimal-ladder` | three wordings on purpose: `payload` and `review` in orchestrate, `audit` in audit |
| `source-doc-map` | two wordings on purpose: `dispatch` in orchestrate, `template` in contextmap's `doc-templates.md` |

- The `payload` ladder must stay literal text: a worker sees only its brief, never the skill file.
- The `template` markers sit outside the template's fence, or they would leak into users' `CLAUDE.md`.
- Commands in the skills must run on macOS, Linux and Windows: one command per call, no heredocs, no
  `||`, no `2>/dev/null`.

## Credits

The minimal-code list is adapted from [ponytail](https://github.com/dietrichgebert/ponytail) (MIT).
Test-first, proving review findings, and showing options first are adapted from
[superpowers](https://github.com/obra/superpowers) (MIT, © 2025 Jesse Vincent). Diagrams are drawn by
[Archify](https://github.com/tt-a1i/archify).

## License

MIT
