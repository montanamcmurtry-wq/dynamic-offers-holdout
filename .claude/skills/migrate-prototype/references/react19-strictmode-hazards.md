# React 19 + StrictMode Hazards

The target toolkit uses React 19 with StrictMode enabled. Source prototypes written against React 18 (or without StrictMode) often contain patterns that silently break when ported. This doc is the hazard checklist. Read it before writing stores (Phase 5) and before porting any state-owning components (Phase 6).

## The StrictMode double-invocation model

In development, StrictMode intentionally runs effects twice per mount:

```
Setup 1  →  Cleanup 1  →  Setup 2
```

Everything that runs inside `useEffect`, `useLayoutEffect`, `useMemo`, and component render bodies can run twice. The app ships in production with single invocation, so these bugs only surface during development — but they *will* surface, and they'll be the first thing a reviewer sees when loading your migration.

Every `useRef` guard, every `useEffect` that writes state, every object-ref dep array is suspect. Walk the source's hazard list from Phase 1 and resolve each one before porting consumers.

## Hazard 1 — `useRef` guards that set the flag AFTER the work

This is the single highest-frequency bug. The broken pattern:

```tsx
// BROKEN
const didHydrate = useRef(false)
useEffect(() => {
  if (didHydrate.current) return
  hydrateStoreFromParams()   // ← runs
  didHydrate.current = true  // ← flag set AFTER
}, [])
```

Under StrictMode: Setup 1 runs `hydrateStoreFromParams()`, sets flag. Cleanup 1 runs (doesn't touch the ref). Setup 2 sees `didHydrate.current === true` and returns — **good**, this one looks fine.

But this variant is broken:

```tsx
// BROKEN — setup flips the ref as its first action, then does work unconditionally
const didHydrate = useRef(false)
useEffect(() => {
  didHydrate.current = true
  hydrateStoreFromParams()
  return () => { didHydrate.current = false }  // ← cleanup resets
}, [])
```

Because cleanup resets, Setup 2 re-runs the hydrate. Same outcome in production (single run) but double-runs in dev.

**The correct shape** — set the ref BEFORE the work, never reset in cleanup:

```tsx
// CORRECT
const didHydrate = useRef(false)
useEffect(() => {
  if (didHydrate.current) return
  didHydrate.current = true    // ← flag BEFORE the work
  hydrateStoreFromParams()
}, [])
```

Better: **avoid the guard entirely**. Derive from the source of truth at render time, or put the one-time init in a `create` lazy initializer:

```tsx
// BEST — no effect, no guard
export const usePageStore = create<PageStore>((set) => ({
  template: readTemplateFromURL(),   // runs once at store creation
  // ...
}))
```

## Hazard 2 — bidirectional `useEffect` sync

The shape to grep for:

```tsx
// BROKEN
useEffect(() => { onChange(local) }, [local])
useEffect(() => { setLocal(shared) }, [shared])
```

Two effects, each writing what the other reads. In React 18 this usually settled after an extra render or two; in React 19 StrictMode it can produce an actual update loop, or more commonly silently loses user edits when the "parent → local" effect re-fires after a commit.

**The fix is not a bigger dep array.** The fix is to *not have two directions of sync at all.* Derive from `shared` at render, commit on user action:

```tsx
// CORRECT — single source of truth
const shared = useStore((s) => s.value)
const setShared = useStore((s) => s.setValue)

return <Input value={shared} onChange={(e) => setShared(e.target.value)} />
```

If the source has "staging" (edit without commit), lift the commit trigger, not the staging state. The store holds canonical value; a *single* `useEffect(() => commit(draft), [draft])` going one direction only is acceptable if genuinely needed.

## Hazard 3 — object-reference dep arrays

```tsx
// BROKEN — `config` is an object that changes identity on every store publish
const config = useStore((s) => s.config)
useEffect(() => { doThing(config.count) }, [config])
```

Zustand selectors that return objects return a new identity when the store publishes, even if the selected fields didn't change. Under StrictMode, this triggers extra effect runs; under any React, it triggers unnecessary work.

**Fix: select primitives, depend on primitives.**

```tsx
// CORRECT
const count = useStore((s) => s.config.count)
useEffect(() => { doThing(count) }, [count])
```

If you truly need the whole object, either wrap the selector in `useShallow` (Zustand) or accept the re-runs and make the effect body a no-op when nothing changed. Prefer primitive selection — it's free.

## Hazard 4 — `useState` seeded from a prop that changes

```tsx
// BROKEN — local state diverges from prop forever after mount
function Child({ initialValue }: { initialValue: string }) {
  const [value, setValue] = useState(initialValue)
  // parent updates initialValue — child never sees it
}
```

Ported source components frequently do this because the source Context "guaranteed" stable initial values. In target, store hydration can change after first render (e.g. template prefill arriving async). The child clones the stale initial value forever.

**Fix**: derive at render from the store, or lift state into the store.

## Hazard 5 — effects that run `setState` without a guard

```tsx
// LINT-FLAGGED by react-hooks/set-state-in-effect
useEffect(() => {
  setLoading(true)
  fetchThing().then((data) => setThing(data))
}, [])
```

The `react-hooks/set-state-in-effect` lint rule flags these — and it's load-bearing during migration. Do not silence it. Either:

- Move the state into a lazy initializer (if sync).
- Move the fetch into an action called on user intent.
- Accept the rule and guard: keep the effect, but ensure it terminates (the rule flags setter-in-effect that doesn't have a dependency cycle; if that's impossible, the underlying design is wrong).

## Hazard 6 — event listeners without cleanup

```tsx
// BROKEN — Setup 1 attaches, Setup 2 attaches AGAIN; listener fires twice forever
useEffect(() => {
  window.addEventListener("keydown", handleKey)
}, [])
```

Always pair with removal:

```tsx
// CORRECT
useEffect(() => {
  window.addEventListener("keydown", handleKey)
  return () => window.removeEventListener("keydown", handleKey)
}, [])
```

And make sure `handleKey` is a stable reference (defined outside the effect, memoized with `useCallback`, or redeclared inside the effect and added to deps).

## Hazard 7 — effects that depend on store actions

```tsx
// USUALLY FINE, occasionally a trap
const setFoo = useStore((s) => s.setFoo)
useEffect(() => { setFoo("init") }, [setFoo])
```

Zustand actions are stable across renders by default (they're part of the initial state object), so `setFoo` as a dep behaves like a primitive — single effect run. But if someone refactored the store to recreate actions on every state change (via a middleware or by mistake), this becomes an infinite loop. Spot-check by logging `setFoo === setFoo` after a store update in dev.

## Audit checklist (run during Phase 5)

For each state-owning source file, grep:

- `rg 'useRef\('` — is each ref used correctly? Set-before-work?
- `rg 'useEffect\(' -A 10` — is each dep array primitive-only? Each effect idempotent? Each one-shot genuinely guarded?
- `rg '=>.*setState|=>.*set[A-Z]\w+\(' -A 2 | rg useEffect -B 5` — effects that write state are top of the suspect list.
- `rg 'useState\(.*props|useState\([^)]+prop\.'` — state seeded from props.
- `rg 'addEventListener|setInterval|setTimeout' -A 3` — does each have cleanup?

Every positive hit goes on the Phase 5 remediation list.

## Why this doc exists

In the real migration that produced this skill, the single biggest time sink was an infinite-loop "Maximum update depth exceeded" on the builder page — caused by a combination of object-ref deps plus bidirectional sync plus a ref-guard that reset in cleanup. Each one individually would have been tolerable; stacked, they ate hours of debugging. Reading this doc once before Phase 5 is cheaper than discovering each hazard the hard way.
