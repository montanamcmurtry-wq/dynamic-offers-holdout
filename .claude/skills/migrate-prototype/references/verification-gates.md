# Verification Gates (Phase 8)

The final phase. Every gate below must pass before a migration is marked complete. Skipping any gate is how known regressions ship to a reviewer.

## Gate 1 — Static checks

Run all four in the target project:

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run format      # prettier --write
npm run build       # vite build (also runs tsc -b)
```

**Must pass:**
- `typecheck` — zero errors. A single `any` slip or missed rename surfaces here.
- `build` — production build succeeds. Catches anything that dev mode's lenient behavior hides (circular deps, missing imports, unused dynamic requires).

**May have acceptable pre-existing failures:**
- `lint` — `src/app/components/ui/*` primitives sometimes carry `react-hooks/set-state-in-effect` errors that shipped with the shadcn install. Target rules say *do not edit these files.* Pre-existing errors in this directory are acceptable. Every other lint error must be fixed.
- `format` — auto-applies, no gate.

Do **not** silence a lint rule to pass the gate. `react-hooks/set-state-in-effect` especially flags real StrictMode hazards (see [`react19-strictmode-hazards.md`](react19-strictmode-hazards.md)); an escape-hatch `eslint-disable-next-line` is only acceptable with a specific, correct reason.

## Gate 2 — Dev-server mount

Keep the dev server running from Phase 6. At this gate, confirm:

```bash
npm run dev   # should already be running
```

For each page in the migration:

1. Navigate to the page path.
2. `preview_console_logs --level error` — should return **no errors after mount**.
3. `preview_screenshot` — visual sanity, nothing visually obviously broken.

Console warnings are not blocking but should be triaged — React 19 key warnings, hydration warnings, or deprecation warnings often indicate a real issue.

## Gate 3 — Visual parity

This is the gate that catches every slipped raw-color / raw-shadow / spacing regression.

1. Start the source prototype on a second port:
   ```bash
   cd <source-project>
   npm run dev -- -p 3001   # or next dev -p 3001
   ```
2. For each migrated page, open both:
   - target: `http://localhost:5173/<path>`
   - source: `http://localhost:3001/<source-path>`
3. `preview_screenshot` on both. Compare key screens side-by-side.

What to look for:

- **Fonts** — the target ships Larsseit + Wunderbrick; if a page shows Geist/Inter/system-ui, there's a stray `next/font` import that survived.
- **Colors** — tokens should match. If the target looks slightly off (a touch darker, different gray), it's almost always a raw palette class that slipped through: `bg-white`, `bg-gray-50`, `text-gray-500`. Audit with `rg 'bg-(white|black|gray-|neutral-|zinc-|slate-)' src/`.
- **Elevation** — shadows should match. Raw `shadow-md`, `shadow-sm`, or `shadow-[...]` values always indicate a slip. Audit with `rg 'shadow-(sm|md|lg|xl|\[)' src/`.
- **Spacing** — padding, gaps, layout grids. Usually correct if the ported JSX is faithful, but double-check builder/fullscreen pages where the source had its own padding and the target's layout provides different padding.

Any divergence that isn't a deliberate design decision = a real bug. Fix it in place, re-screenshot, move on.

## Gate 4 — Functional parity walkthrough

For each migrated page, walk every flow end-to-end:

- Every button click — does the expected thing happen?
- Every form input — does it update the store / trigger the expected derived state?
- Every navigation — does it route to the right page? Are query params preserved where the source preserved them?
- Every modal — opens, closes, does its work, doesn't leak state across reopens?
- Every animation — plays at the expected moment, doesn't cause jank?
- Every keyboard shortcut — fires correctly, has cleanup?

If the source has a flow the target doesn't (intentionally skipped), confirm it's on the scope-exclusion list.

## Gate 5 — No console errors across the walkthrough

Re-check `preview_console_logs --level error` after the full walkthrough, not just after mount. Some bugs only surface under interaction (e.g. effect re-entry on a modal open, state hydration race on a navigation).

## Escalation: when something is broken

- **"Maximum update depth exceeded"** → almost always a hazard from [`react19-strictmode-hazards.md`](react19-strictmode-hazards.md). Grep the offending page for `useEffect.*set[A-Z]`, then for bidirectional sync and object-ref deps.
- **Page renders then blanks** → StrictMode double-mount + effect-based side effect that unmounts. Check for "hydrate once then unmount the listener" patterns.
- **Store state doesn't persist across navigation** → expected if the store is page-scoped and the page unmounts. This is by design; don't "fix" it by promoting to a global store.
- **Sidebar missing on dashboard** → viewport is below shadcn's 768px breakpoint. Use `preview_resize width=1440 height=900` (desktop-only prototypes).

## Exit

All five gates pass → migration is complete. Summarize for the user what was ported, what was skipped, and any known caveats (acceptable pre-existing lint errors in shadcn primitives, skipped flows, etc.). Do not mark complete with known regressions.
