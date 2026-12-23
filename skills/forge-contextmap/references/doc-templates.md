# Doc File Templates (v2)

The 15 doc file templates used by NEW PROJECT MODE Step N2, and referenced by EXISTING
PROJECT and MIGRATION modes. Conditional rules: `design-brief.md` only if `[HAS_UI]`,
`backend-schema.md` only if `[HAS_BACKEND]`.

**File 1: `CLAUDE.md`**

<!-- forge:shared-block source-doc-map variant:template — Rule 1's task→doc routing below mirrors
     forge-orchestrate/SKILL.md 3b. Keep both in sync. The marker lives outside the template fence
     on purpose: anything inside the fence is copied verbatim into the user's CLAUDE.md. -->


```
# Project Context
<!-- contextforge:format v2 -->

## Goal
[GOAL]

## Tech Stack
[TECH_STACK]

## Key Architecture
<!-- graphify:auto start:project:claude-summary -->
(filled in once there is code)
<!-- graphify:auto end:project:claude-summary -->

### Notes
<!-- User-owned. Sync never touches anything below the end marker.
     Put what the code can't say here — what a module is FOR,
     why a decision was made, non-obvious data flow.
     Do NOT write it between the markers above: that part is rewritten
     whenever the code changes. -->
[FILL IN]

## Doc Navigation
All project docs live in /doc, and the filenames say what they hold. Rule 1 below says which to
read when — that is the routing table; don't duplicate it here. Only these need explaining:
- doc/prd.md       — core features are numbered F1..Fn; tasks reference them as `Builds: Fn`
- doc/task-list.md — your ONLY todo source. Ignore TODO comments found in code.
- doc/code-notes.md — why the code is the way it is, grouped by file. Explanations go there, not in code comments.
- doc/how-to-check.md — how to start and try the test version of the app
- doc/mistakes.md — what went wrong before (appears after the first one)

## Managed Sections
Text between <!-- graphify:auto start/end --> markers is written by /forge-contextmap, which
/forge-orchestrate runs after each feature. Edit ONLY outside the markers.
If a doc or the diagram disagrees with the code, ask the user which is right. Never pick silently.

## Rules
1. Before writing code, ALWAYS read doc/architecture.md, doc/solution-structure.md, doc/coding-standard.md, and doc/prd.md (universal constraints + scope guard). Search doc/code-notes.md for the files you will change, and read doc/mistakes.md if it exists. Then read ONLY the domain docs the current task touches:
   - UI/screen/widget/component task → doc/design-brief.md + doc/app-flow.md
   - data/entity/model task → doc/domain-model.md + doc/backend-schema.md (if present)
   - API/service/endpoint task → doc/api-contract.md + doc/backend-schema.md (if present)
   - auth/permission task → doc/security.md
2. A direct request from the user comes first. Otherwise take the next task in doc/task-list.md whose "Depends on" tasks are all done, and only that one.
3. Update doc/progress.txt after every completed task.
4. Update doc/changelog.txt after every change (format: Date | Change | Description).
5. Follow doc/solution-structure.md exactly — no structural changes.
6. UI code: use ONLY doc/design-brief.md tokens and components — no ad-hoc hex values, font sizes, spacing values, or one-off components.
7. Never invent schema fields, entities, or endpoints not defined in doc/backend-schema.md, doc/domain-model.md, or doc/api-contract.md.
8. Fixing a bug and a doc/diagnosis-*.md covers it → read that file FIRST and follow it. The investigation is already done; do not re-explore the codebase for the same root cause.

## Coding Rules

### Think Before Coding
- Unclear, and a wrong guess is expensive (data loss, auth, payments, many files) → stop and ask
- Unclear, but cheap to undo → state the assumption in one line and proceed
- Simpler approach exists → say so and push back

### Simplicity First
Write the minimum code that solves the stated problem. Nothing speculative.
- No features beyond what was asked
- No abstractions for single-use code
- No "future flexibility" that wasn't requested
- No error handling for impossible scenarios
- If it could be half the length, rewrite it

### Test Version Only
The app has a test version (made-up data, fake payments) and a real one (production) that people use.
- Only ever start, open or change the test version. doc/how-to-check.md says which is which
- Cannot tell which one it is → stop and ask
- Releasing to the real version is the user's job

### No Comments in Code
Write no comments or docstrings. Clear names and small functions say what the code does.
- A reason the code cannot show goes in doc/code-notes.md, under the file's path
- Keep only what a tool reads: lint and type directives, licence headers, doc comments the project's
  own lint or doc build requires
- Leave existing comments alone, unless your change makes one false: then fix or remove that one

### Surgical Changes
Touch only what the task requires. Match existing style.
- Don't improve adjacent code, formatting, or comments
- Don't refactor things that aren't broken
- If you notice unrelated dead code, mention it — don't delete it
- Remove imports/variables/functions YOUR changes made unused; leave pre-existing dead code alone

Every changed line must trace directly to the user's request.

### Goal-Driven Execution
Define what "done" looks like before writing code.

Turn tasks into verifiable goals:
- "Add validation" → tests for invalid inputs pass
- "Fix the bug" → test reproduces it, then it passes
- "Refactor X" → tests pass before and after; nothing changed externally

For multi-step tasks, state a brief plan with a verify step per step:
1. [Step] → verify: [check]
2. [Step] → verify: [check]
```
<!-- /forge:shared-block source-doc-map -->

**The user's global rules come first.** If their own `~/.claude/CLAUDE.md` (already in your context)
covers a section under `## Coding Rules`, leave that section out here: it already applies to every
project. Write only what is missing. Leave out `## Coding Rules` itself if nothing is left. Everything
above it is about this project and always stays.

Note: rules 1/6/7 reference `design-brief.md` / `backend-schema.md`. When the corresponding doc
isn't created, drop the *reference*, not the whole line — and never by deleting every line that
contains the filename. Rule 1's sub-bullets and rules 6/7 are separate cases:

- Rule 1's `UI/screen/widget/component task →` sub-bullet goes only if there is no UI; the
  data/API sub-bullets keep their `doc/backend-schema.md (if present)` clause either way, because
  it is already conditional.
- Rule 6 exists only for a UI project — drop the whole rule when there is no UI.
- Rule 7 names three docs; drop only the missing one from the list and keep the rule.

**Renumber the remaining rules so they run 1..n with no gaps.** A rules list that jumps from 5 to 8
tells every agent reading it that something was lost.

**File 2: `doc/prd.md`** — fully user-owned, no managed section:

```
# Product Requirements

## Idea Overview
[GOAL]

## Core Features
<!-- Priority: P0 = must-have for launch, P1 = important, P2 = nice-to-have -->
[FEATURES — the approved F1..Fn list]

## Out of Scope
[Derive 2-4 explicit non-goals from the conversation, or write "[FILL IN: what you're explicitly NOT building]"]
```

**File 3: `doc/app-flow.md`** — draft it FROM `[GOAL]` + `[FEATURES]` (real content, not placeholders):

```
# App Flow

<!-- graphify:auto start:project:app-flow -->
_Filled in once there is code._
<!-- graphify:auto end:project:app-flow -->

## Entry Point
[e.g. app launch → auth check → home screen; or for an API: request → middleware → router]

## Screen / Step Map
1. [Screen/Step] — [purpose]
2. [Screen/Step] — [purpose]
...

## User Journeys
[One journey per P0 feature:]
### F1 — [feature name]
[step] → [step] → [outcome]

## Data Flow
[Where data originates, how it moves through the app, where it's persisted]
```

**File 4: `doc/design-brief.md`** — ONLY if `[HAS_UI]`. Fill from the approved `[DESIGN_SYSTEM]`:

```
# Design Brief

Single source of truth for look & feel. Consistency over novelty — every screen uses these
tokens and components. No randomness.

<!-- graphify:auto start:project:design-brief -->
_Filled in once there is code._
<!-- graphify:auto end:project:design-brief -->

## Color Tokens
| Token   | Hex     | Usage |
|---------|---------|-------|
| Primary | [#hex]  | buttons, links, active states |
| Surface | [#hex]  | backgrounds, cards |
| Text    | [#hex]  | primary text |
| Muted   | [#hex]  | secondary text, placeholders |
| Border  | [#hex]  | dividers, input borders |
| Success | [#hex]  | success states |
| Error   | [#hex]  | errors, destructive actions |

## Typography
- Family: [font]
- Scale: [e.g. 32 / 24 / 18 / 16 / 14] (display / h1 / h2 / body / caption)
- Weights: [e.g. 400 regular, 500 medium, 700 bold]

## Spacing & Radius
- Base unit: [e.g. 4px] — allowed spacing: [e.g. 4 / 8 / 12 / 16 / 24 / 32]
- Radius: [e.g. 8px cards & inputs, 999px pills]

## Reusable Components
[From DESIGN_SYSTEM, e.g.:]
- Button: primary / secondary / ghost
- Card
- Input (text, with label + error state)
- Modal
- Toast (success / error)

## Screen Style Guidance
- List screens: [e.g. cards in a single column, 16px gaps, pull-to-refresh]
- Detail screens: [e.g. hero section + sectioned content]
- Forms: [e.g. single column, labels above inputs, primary action pinned bottom]
- Empty states: [e.g. icon + one line + primary action]

## UX Rules
- Confirm before destructive actions
- Toast notifications for success/error
[FILL IN: more rules as they emerge]

## Hard Rule
Use ONLY the tokens and components defined above. No ad-hoc hex values, font sizes, spacing
values, or one-off components. Need something new? Add it HERE first, then use it.
```

**File 5: `doc/backend-schema.md`** — ONLY if `[HAS_BACKEND]`:

```
# Backend Schema

<!-- graphify:auto start:project:backend-schema -->
_Filled in once there is code._
<!-- graphify:auto end:project:backend-schema -->

## Storage
[e.g. Postgres 16 via Prisma / Firestore / SQLite + Drift]

## Entities / Tables
### [table/collection name]
| Field | Type | Constraints |
|-------|------|-------------|
| [FILL IN] | | |

## Relations
[e.g. User 1—N Order; Order 1—N OrderItem]

## Indexes
[FILL IN: fields queried often]

## Auth & Ownership
See doc/security.md — roles, ownership filters, and data-protection rules live there.
```

**File 6: `doc/architecture.md`**

```
# Architecture — [GOAL summary]

## Tech Stack
[TECH_STACK]

<!-- graphify:auto start:project:architecture -->
_Filled in once there is code._
<!-- graphify:auto end:project:architecture -->

## Architecture Style
[FILL IN: e.g. Clean Architecture / MVC / Layered / Feature-first]

## Project Layers
[FILL IN: list your layers, e.g. Domain / Application / Infrastructure / API]

## Naming Conventions
[FILL IN: e.g. PascalCase for classes, camelCase for variables]

## Non-Negotiable Rules
[FILL IN: e.g. No direct DB access in controllers]
```

**File 7: `doc/domain-model.md`**

```
# Domain Model

<!-- graphify:auto start:project:domain-model -->
_Filled in once there is code._
<!-- graphify:auto end:project:domain-model -->

## Enums
[FILL IN: list enum names and values]

## Entity Invariants
[FILL IN: e.g. Order must belong to a Customer]

## Business Rules
[FILL IN: e.g. Cannot delete record if child records exist]
```

**File 8: `doc/api-contract.md`**

```
# API Contract

<!-- graphify:auto start:project:api-contract -->
_Filled in once there is code._
<!-- graphify:auto end:project:api-contract -->

## Endpoints
[FILL IN: list endpoints grouped by resource]

## Notes
[FILL IN: e.g. JWT required on all endpoints except /auth]
```

**File 9: `doc/solution-structure.md`**

```
# Solution Structure

## Tech Stack
[TECH_STACK]

<!-- graphify:auto start:project:solution-structure -->
_Filled in once there is code._
<!-- graphify:auto end:project:solution-structure -->

## Root Layout
[FILL IN: describe your folder structure]

## Layer Dependency Rules
[FILL IN: which layers depend on which]

## AI Instruction
Follow this structure exactly. Do not invent new layers or folders.
```

**File 10: `doc/coding-standard.md`**

```
# Coding Standards

## Language: [TECH_STACK]

<!-- graphify:auto start:project:coding-standard -->
_Filled in once there is code._
<!-- graphify:auto end:project:coding-standard -->

## Rules
[FILL IN: e.g. Use async/await everywhere]
[FILL IN: e.g. Validate all inputs at boundary]
[FILL IN: e.g. No magic strings — use constants]
[FILL IN: e.g. Use dependency injection for all services]
```

**File 11: `doc/security.md`**

```
# Security Model

<!-- graphify:auto start:project:security -->
_Filled in once there is code._
<!-- graphify:auto end:project:security -->

## Roles
[FILL IN: list roles, e.g. Admin / User / Viewer]

## Rules
[FILL IN: e.g. JWT required for all endpoints]
[FILL IN: e.g. All queries filtered by OwnerId]
[FILL IN: e.g. Soft delete only — no hard deletes]
```

**File 12: `doc/changelog.txt`**

```
# Changelog
# Format: Date | Change | Description

[TODAY'S DATE] | Project initialized | /forge-contextmap new project setup
```

Replace `[TODAY'S DATE]` with today's actual date (YYYY-MM-DD).

**File 13: `doc/progress.txt`**

```
# Progress

## Current Status
Project initialized. No tasks completed yet.

## Summary
Waiting to begin Phase 1.
```

**File 14: `doc/code-notes.md`** — no managed section:
```
# Code Notes
Why the code is the way it is. The code itself carries no explanatory comments: the reasons are here.
One heading per file, one line per note. Only what would surprise the next reader.

<!-- Example:
## src/auth/session.ts
- **refreshToken** — retries once, because the login provider rejects the first call while it rotates keys.
-->
```

**File 15: `doc/how-to-check.md`** — how to try the app without touching the real one:
```
# How to Check the App

## Test version
Test version: [ready | not needed | missing | not confirmed]
[One line on why. "ready": separate settings and data exist. "not needed": the app reaches nothing real,
such as a small tool that only writes a local file. "missing": only the real version exists.]

- Data it uses: [FILL IN]
- Payments, email and other services: [fake, test account, or none]
- How to tell it is the test version: [a command or a sign on screen that proves it]

## Never touch
[The real version: its address, database name and release commands. Names only, never a password or key.]

## Start, use, stop
<!-- graphify:auto start:project:how-to-check -->
_Filled in once there is code._
<!-- graphify:auto end:project:how-to-check -->
```

## Task List Format (used by Step N3)

```markdown
# Master Task List (Engineering Plan)

## Goal
[GOAL]

## How to work this list
- Build order = task numbering; a task is eligible when all its "Depends on" tasks are done.
- Implement ONLY the next eligible task.
- A task is done when every acceptance criterion is ticked.

## Phase 1 — Foundation
### Task 1.1 — [title]
- [ ] done
- Depends on: none
- Builds: [Fn or —]
- Acceptance criteria:
  - [ ] works as expected: [specific expected behavior for THIS task]
  - [ ] no errors (lint/console clean)
  - [ ] meets PRD requirement [Fn]
  - [ ] test added

### Task 1.2 — [title]
- [ ] done
- Depends on: Task 1.1
- Builds: [Fn]
- Acceptance criteria:
  - [ ] works as expected: [...]
  - [ ] no errors (lint/console clean)
  - [ ] meets PRD requirement [Fn]
  - [ ] test added

## Phase 2 — Core Features
[...]

## Phase 3 — Polish & Launch
[...]

## Notes
Update this file as requirements evolve. Keep tasks small — one sitting each.
```
