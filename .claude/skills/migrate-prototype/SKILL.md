---
name: migrate-prototype
description: Migrate a UX prototype from an older prototyping toolkit (e.g. Next.js + React Context + kebab-case components) to the current Wunderkind toolkit (Vite 7 + React Router 7 + Zustand + shadcn + PascalCase components + page-local `_components`/`_data`/`_state`). Use when the user asks to migrate, port, or move a prototype from another project, from an older toolkit, from a Next.js app, or references a source repo like `ux-prototyping-toolkit` that needs to land in the current `migration-test`-style target. Triggers on phrasings like "migrate this prototype", "port the X pages from Y", "move this to the new toolkit", "bring this into migration-test".
user-invocable: true
---

# Migrate Prototype

## Overview

Migrate a prototype from an older prototyping toolkit to the current Wunderkind toolkit, conforming to every rule in the target's `.claude/rules/`. Output is a working prototype in the target project with matching functionality and visual parity to the source.

## When to invoke

Trigger any time the user:
- Points at a source project and a target project and asks to port pages, features, or flows.
- Says "migrate", "port", or "move to the new toolkit."
- References a prior prototyping repo (Next.js App Router, older shadcn paths, React Context state) that needs to become a Vite + React Router 7 + Zustand prototype.

Do NOT invoke for:
- Creating a new prototype from scratch (use `create-prototype`).
- Editing a single component in a single project (just edit it directly).

## Core mental model

Two tracks of work, handled differently:

- **Track A — Mechanical ports.** Components, data files, types. Source and target files are ~80% textually identical. Use `cp` + scripted regex transforms via [`scripts/port_components.mjs`](scripts/port_components.mjs). Do NOT read-then-rewrite — it's slower, costs more tokens, and introduces drift.
- **Track B — Architectural rewrites.** State (Context → Zustand), page entries (`page.tsx` → `index.tsx`), routing. Source and target shapes genuinely differ. Rewrite by hand after reading the source carefully; a Plan agent may help for complex state.

The single biggest trap in this migration is **React 19 + StrictMode**. Source prototypes written against React 18 or without StrictMode often contain patterns that silently break on the current target — bidirectional `useEffect` sync, `useRef` guards that skip Setup 1, object-reference effect deps. Read [`references/react19-strictmode-hazards.md`](references/react19-strictmode-hazards.md) **before** writing stores or porting state-owning components.

## Workflow

Eight phases. Do not skip a phase's exit gate.

### Phase 1 — Discovery (run Explore agents in parallel)

Read both projects' `.claude/CLAUDE.md` and `.claude/rules/*` first. Then spawn Explore agents **in parallel** (single message, multiple Agent tool calls) to catalogue the source:

- **Page & route inventory** — every `app/.../page.tsx` or `pages/*.tsx`, what it renders, what it imports.
- **Component inventory** — every file under `components/`, flagged shared vs page-local. Note kebab→PascalCase rename list.
- **State inventory** — every Context provider, Zustand store, `useReducer`, and the pages that consume them. This is the Track B list.
- **Hook inventory** — every `use-*.ts` custom hook, what page/component uses it. Many get folded into stores.
- **StrictMode-audit targets** — every `useRef` used as a guard; every `useEffect` whose deps include an object reference (not primitive); every effect that writes state. These are the hazard list to resolve in Phase 5.
- **Dependency audit** — compare source `package.json` against target; produce three lists: must-install, already-present-reuse, skip-entirely (auth, inspector, framework internals).

**Exit gate:** a single discovery doc with the six inventories + a skip-list. Confirm the skip-list with the user before any code changes.

### Phase 2 — Scope confirmation

Present the user with: what's being migrated, what's being skipped, and the chosen index-route page per the target's `routing.md` ("higher-level views like dashboards take priority on the index route"). Wait for confirmation.

**Exit gate:** user confirms scope.

### Phase 3 — Transformation rule table

Load [`references/transformation-rules.md`](references/transformation-rules.md). This file contains the mechanical rule table used by Track A. Customize it for this migration if the source framework differs from the Next.js baseline. The rule table drives the bulk-transform script.

**Exit gate:** rules table finalized.

### Phase 4 — Dependency delta

Install missing deps first so subsequent imports typecheck. Do NOT install packages that duplicate existing target functionality (the target's `.claude/rules/dependencies.md` is authoritative). Skip anything infrastructure-y (auth, analytics, inspector, CI scripts).

**Exit gate:** `npm install` clean.

### Phase 5 — State translation (dedicated architectural step)

This is the hard phase. Do it **before** Phase 6 so components are ported against finalized store shapes. Read [`references/state-translation.md`](references/state-translation.md) for the procedure.

Core actions:
- For each source state container, decide: shared store, page-local `useState`, or ref-guard.
- Eliminate bidirectional sync — derive-at-render beats effect-sync every time.
- Narrow effect deps to primitive fields, not whole store slices.
- Audit every `useRef` guard against the StrictMode pattern in [`references/react19-strictmode-hazards.md`](references/react19-strictmode-hazards.md).

For source projects with 3+ providers or deep Context composition, use the **Plan agent** on this phase alone — don't improvise architecture.

**Exit gate:** stores written, state-hazard audit resolved.

### Phase 6 — Port components (Track A)

Bulk mechanical port. Use the script:

```bash
node .claude/skills/migrate-prototype/scripts/port_components.mjs \
  <source-components-dir> <target-components-dir>
```

The script copies files, renames kebab→PascalCase for components and kebab→camelCase for data, and applies the full transformation table from [`references/transformation-rules.md`](references/transformation-rules.md). See the script's `--help` for options.

After bulk transform:
1. Read 2–3 random ported files as a sanity check — the rule table never catches everything on the first pass.
2. `npm run typecheck` — fix remaining issues with surgical `Edit` calls, not rewrites.
3. Start the dev server (keep it running for the rest of the migration) and load the page.
4. Check `preview_console_logs --level error` after the page mounts.

Do NOT batch more than one page's components without a verification pass.

**Exit gate:** all pages mount; no console errors.

### Phase 7 — Routing + index-route replacement

Register routes in `src/app/routes.tsx`. Delete the target's stub `Home/` or `Example/` index page. Use the layout branches (`PlatformLayout` / `FullscreenLayout`) per the target's `layouts.md`. Navigation uses `useNavigate()` from `react-router` — never `<Link>` or `<a>`.

**Exit gate:** all routes resolve; programmatic navigation works.

### Phase 8 — Verification

Run all four:
```bash
npm run typecheck   # must pass
npm run lint        # must pass (pre-existing shadcn primitive errors are acceptable)
npm run format      # Prettier pass
npm run build       # production build succeeds
```

Then **side-by-side visual parity**:
- Start source prototype on a second port (`-p 3001` or similar).
- Use `preview_screenshot` on both, compare key screens.
- Any divergence in color, spacing, elevation = a raw palette or hex slipped through — convert to semantic token per target's `styling.md`.

Walk every flow from the source project to confirm functional parity. Read [`references/verification-gates.md`](references/verification-gates.md) for the checklist.

**Exit gate:** all four commands clean, visual parity confirmed, no console errors in preview.

## Key invariants (do not violate)

1. **React 19 StrictMode is the trap.** Every `useRef` guard, every `useEffect` that writes state, every object-ref dep array is suspect. Read [`references/react19-strictmode-hazards.md`](references/react19-strictmode-hazards.md) once per migration.
2. **Bidirectional sync is an antipattern.** Derive at render, commit on user action. Never "sync A↔B via useEffect."
3. **Effect deps must be primitive fields** unless the effect genuinely needs the whole object.
4. **`react-hooks/set-state-in-effect` lint is load-bearing** during migration. Do not silence it — it flags real StrictMode hazards.
5. **`cp` + scripted edit beats read-then-rewrite for mechanical ports.** Only rewrite by hand for state, entries, routes.
6. **Keep the dev server running from Phase 6 onward.** Early signal is the cheapest debugging.
7. **Named exports only. `type` not `interface`. PascalCase components, camelCase data, kebab-case routes.** The target's `.claude/rules/` is authoritative for all conflicts.

## Anti-patterns observed in past migrations

These have actually burned us. Audit for each during Phase 5.

- Local component state that syncs with a shared store via `useEffect(() => onChange(local), [local])` plus `useEffect(() => setLocal(shared), [shared])` → derive from `shared` at render instead.
- `useRef(false)` guards that check `if (!ref.current) { ref.current = true; return }` → invert to `if (ref.current) return; ref.current = true;` (set the ref BEFORE work, not after).
- `useEffect(() => { ... }, [wholeStoreSlice])` when only two fields matter → destructure primitives first, depend on those.
- Custom hooks whose only purpose is "own interactive state for this page" → inline into the page's Zustand store.

## Resources

- [`scripts/port_components.mjs`](scripts/port_components.mjs) — the bulk-transform script for Track A.
- [`references/transformation-rules.md`](references/transformation-rules.md) — the mechanical rule table.
- [`references/state-translation.md`](references/state-translation.md) — how to do Track B correctly.
- [`references/react19-strictmode-hazards.md`](references/react19-strictmode-hazards.md) — read before Phase 5.
- [`references/verification-gates.md`](references/verification-gates.md) — Phase 8 checklist.
