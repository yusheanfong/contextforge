# Managed sections — what goes where

```
<!-- graphify:auto start:project:SECTION -->
Written by /forge-contextmap. Rewritten whenever the code changes.
<!-- graphify:auto end:project:SECTION -->
```

The marker still says `graphify` so that existing projects keep working. Graphify itself is not
needed: the content comes from reading the code.

- **Inside** the markers: facts read from the code. Rewritten on every refresh.
- **Outside** the markers: the user's. Never touched.
- Never add, move or rename a marker in an existing file.

## What each section holds

| File | Section | Write |
|---|---|---|
| `CLAUDE.md` | `project:claude-summary` | the 3–6 main parts, one line each with its path; entry points; how data moves, in one or two lines |
| `doc/architecture.md` | `project:architecture` | main parts and their job, what depends on what, key interfaces |
| `doc/solution-structure.md` | `project:solution-structure` | the folders that matter and what lives in each; which way dependencies point |
| `doc/domain-model.md` | `project:domain-model` | entities with their real fields, relationships, enums with their values |
| `doc/api-contract.md` | `project:api-contract` | endpoints or public functions, with method, path and file; outside services called |
| `doc/coding-standard.md` | `project:coding-standard` | patterns seen in **at least two** places, each with an example path |
| `doc/security.md` | `project:security` | where login, tokens, permissions and input checks happen |
| `doc/app-flow.md` | `project:app-flow` | entry points, then screens, routes or steps in order |
| `doc/design-brief.md` | `project:design-brief` | UI components and theme or token files that exist |
| `doc/how-to-check.md` | `project:how-to-check` | the start command and its ready sign, the 3–6 main actions as *do this → see this*, and how to stop |
| `doc/backend-schema.md` | `project:backend-schema` | tables or collections with real fields, and what reads and writes them |

`doc/code-notes.md` has no markers. `/forge-orchestrate` adds to it as it builds; SYNC only removes a
note whose code was removed by the change being synced.

## Rules for the content

- **Open the file before writing about it.** Give every fact its path. Before saving, confirm each
  name you wrote really appears in the code (`git grep -n "<name>"`).
- Short. A reader wants a map, not an inventory.
- Nothing found → write `None found in the code.` Never pad.
- **Hand-written lines inside the markers** (a reason, a decision, a warning) cannot be re-read from
  code. Do not delete them: show them to the user and offer to move them below the `end` marker.
