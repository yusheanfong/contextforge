# The architecture diagram

One page, `doc/diagram/architecture.html`, that helps a person understand the project: **the main
parts, and how data moves between them.** Not a list of files. Open it in any browser.

Claude reads the code and decides what to draw. [Archify](https://github.com/tt-a1i/archify) only
draws it. Every box and every arrow must quote real code.

**This step never fails its caller.** Whatever goes wrong, return one `Diagram:` line and stop.

| File in `doc/diagram/` | What it is |
|---|---|
| `architecture.html` | the page to open |
| `architecture.json` | what is drawn: the next run edits this instead of starting over |
| `architecture.proof.json` | the line of code behind each box and arrow |

## D1. Is it needed?

First run, or `architecture.html` is missing → draw it.

On a sync, compare the changes with `architecture.json`. Redraw only if a main part appeared,
disappeared or was renamed, a connection between parts was added, removed or changed direction, or the words on a box or
arrow are no longer true (a box that lists commands, and one was added).
Otherwise return `Diagram: unchanged`.

## D2. Is Archify there?

```bash
node --version
```

Missing or below 18 → `Diagram: skipped — Node 18+ not found`.

```bash
node -p "require('os').homedir()"
```

`[ARCHIFY]` is the first of these folders that contains `bin/archify.mjs`:
`.claude/skills/archify`, `<home>/.claude/skills/archify`, `<home>/.agents/skills/archify`.
None → `Diagram: skipped — Archify is not installed`.

**Quote the path in every command**: a home folder can contain a space. Run only its `validate` and
`deliver` commands. Its own `SKILL.md` suggests an update check, a preview server, brand downloads and
screenshots: skip all of those. Documenting a project makes no network request.

## D3. Decide what to draw

Read the entry points, then follow the calls out from them: screens, services, stored data, and
anything outside the project it talks to.

- **3 to 12 boxes**, named the way the user would say them ("Login screen", "Order service"), not by
  file name. Group small files into the part they belong to.
- **An arrow means one part really calls, reads, writes or sends to another.** Label it with what
  moves: "saves order", "asks for prices".
- **No proof, no arrow.** Find the line that makes the call. If you cannot, leave the arrow out. Two
  files sitting near each other, or having similar names, proves nothing.
- Redrawing? Start from `architecture.json` and change only what changed. **An old arrow the code no
  longer supports**: if this change removed it, remove it. If nothing in this change explains it, do
  not quietly drop it — report it as a mismatch, and the user is asked.

## D4. Write the two files

`doc/diagram/architecture.json`:

```json
{
  "schema_version": 1,
  "diagram_type": "architecture",
  "meta": { "title": "<project name>", "quality_profile": "showcase" },
  "layout": { "mode": "grid", "cols": 3 },
  "components": [
    { "id": "login", "type": "frontend", "label": "Login screen", "sublabel": "email + password", "row": 0, "col": 0 },
    { "id": "auth", "type": "security", "label": "Auth service", "row": 0, "col": 1 }
  ],
  "connections": [
    { "id": "login-to-auth", "from": "login", "to": "auth", "label": "sends login" }
  ]
}
```

- `schema_version` is the number 1. `id` starts with a letter and uses only letters, digits, `-`, `_`.
  Every connection needs an `id`.
- `type` is one of `frontend`, `backend`, `database`, `cloud`, `security`, `messagebus`, `external`.
- `row` and `col` start at 0, and `col` must be below `cols`. **Put connected parts next to each
  other**, with the main path left to right: an arrow that crosses another box is rejected.

`doc/diagram/architecture.proof.json` quotes the code, copied exactly, at least 8 characters each:

```json
{
  "boxes": { "login": [ { "path": "src/login.ts", "text": "export function LoginScreen" } ] },
  "arrows": { "login-to-auth": [ { "path": "src/login.ts", "text": "await auth.signIn(email" } ] }
}
```

An outside service has no file of its own: quote the line that calls it.

## D5. Prove it, then draw it

`[SKILL]` is this skill's own folder, the one holding `SKILL.md`.

```bash
node "[SKILL]/scripts/check-diagram.mjs" doc/diagram/architecture.json doc/diagram/architecture.proof.json .
```

`NOT PROVEN` → open the code and fix the quote, or remove that box or arrow. Never bend a quote to
fit. The script proves the line exists. **You** must judge that it shows what the arrow claims:
re-read each quote and ask whether a stranger would agree.

```bash
node "[ARCHIFY]/bin/archify.mjs" validate architecture doc/diagram/architecture.json --quality showcase --json
```

`"ok": true` → go on. Otherwise fix what `diagnostics` names, usually by moving a box to a
neighbouring cell. If two rounds in a row do not reduce the number of diagnostics, take out the arrow
it names, and list it in the result as not drawn: a missing arrow must never look like "no
connection".

```bash
node "[ARCHIFY]/bin/archify.mjs" deliver architecture doc/diagram/architecture.json doc/diagram/architecture.html --quality showcase --json
```

A non-zero exit is a failure even though an older page may still be there. Run the check script again
if the boxes or arrows changed after it last passed.

## D6. Return one line

```
Diagram: doc/diagram/architecture.html (N boxes, N arrows, all backed by code)
Diagram: doc/diagram/architecture.html (N boxes, N arrows; not drawn for lack of space: a → b)
Diagram: unchanged
Diagram: skipped — [reason]
Diagram: failed — [reason]; the previous page is still there  [or: no page yet]
```
