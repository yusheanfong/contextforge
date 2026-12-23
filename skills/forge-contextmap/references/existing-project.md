# EXISTING PROJECT — read the code, then write the docs

## E1. Read the project

Start with what names things: the README, the manifests (`package.json`, `pubspec.yaml`,
`pyproject.toml`, `Cargo.toml`, `*.csproj` …) and the file list:

```bash
git ls-files
```

Then read outward from the entry points (`main`, `index`, `app`, the router, the server start) until
you can explain what the main parts are, what each is for, and how data gets from a user action to
storage and back. Skip vendored, generated and build folders.

On a large repo read the entry points and one full example of each kind of thing (a screen, an
endpoint, a model), then use `git grep` to see whether the rest follows the same shape. **Say what you
did not read.**

`graphify-out/graph.json` may already exist. If `graphify` is installed too, `graphify query
"<question>"` can suggest where to look. It is a hint and it misses links in some languages. Never
install it or build a graph.

Work out `[HAS_UI]` and `[HAS_BACKEND]` (a server, database or hosted backend) from what you read.

## E2. Check your understanding with the user

```
Here's what I understand from reading the code:

**What it is**: [one or two sentences]
**How it's built**: [pattern, language, framework]
**Main parts**: [each with its job and path]
**How data moves**: [one example, from a user action to storage and back]
**Starts at**: [entry points]
**Patterns it follows**: [2–4, each with an example path]
**Features I can see**: [F1..Fn with priorities — this becomes your PRD]
**Test version**: [is there one, separate from the real version people use? What you saw in the settings,
and what the app can reach: database, payments, email. Say `missing` if only the real one exists]
**Not read**: [folders or areas, or "nothing skipped"]

What did I get wrong, and what is missing?
```

Wait for the answer and apply it. Store the corrected list as `[FEATURES]`. If the goal is still
unclear, ask for it.

**If `[HAS_UI]`:** when the code already has a theme or token file, extract the design system from it.
Otherwise ask: "Describe the look you want, or give brand colors and fonts if you have them." Then
follow [`design-brief-generation.md`](design-brief-generation.md), get approval, and store
`[DESIGN_SYSTEM]`.

## E3. Write the docs

- `CLAUDE.md` has the `<!-- contextforge:format v2 -->` marker → keep everything the user wrote, write
  only inside the markers, and create any v2 doc that is missing.
- `CLAUDE.md` exists without it, and there are no old ContextForge docs → it is the user's own file.
  Keep every line, and add the template's sections below it. Where a template rule contradicts one of
  theirs, leave the template rule out and say so.
- Nothing exists → create the full set.

Use the templates in [`doc-templates.md`](doc-templates.md), and fill each managed section from E1 per
[`fence-format.md`](fence-format.md). Fill the user-owned parts only with what the user confirmed;
leave the rest as `[FILL IN]`.

`design-brief.md` only if `[HAS_UI]`, `backend-schema.md` only if `[HAS_BACKEND]`. If
`doc/task-list.md` exists, leave it alone. Otherwise write one from `[FEATURES]` and what is unfinished
in the code.

Create `doc/code-notes.md` with the reasons already in the code's own comments that a newcomer would
need: workarounds, odd limits, "do not change this because". Copy the reason; leave the comment in the
code.

Fill `doc/how-to-check.md` with what the user confirmed about the test version. Never open a `.env` file to
find out: read which settings the code asks for. If the answer is `missing`, offer to add a first task to
`doc/task-list.md`: separate test and real settings, and a start command that can only reach the test side.

## E4. Draw the diagram

Follow [`diagram.md`](diagram.md). This runs after E2 so that nothing is drawn from a misunderstanding.

## E5. Finish

1. Save the current commit (`git rev-parse HEAD`) as the only line of `doc/.synced-commit`.
2. Do STEP 2 of `SKILL.md` (keep these files out of git).
3. Print:

   ```
   ✅ /forge-contextmap setup complete!

   Created or updated: [files]
   [the Diagram line]
   [the git-ignore line from STEP 2]

   /forge-orchestrate keeps these up to date as it builds. After changing code any other way, run
   /forge-contextmap sync.
   Next: fill in the [FILL IN] parts of doc/.
   ```
