# State Translation (Track B)

How to convert source state — React Context, custom hooks holding state, `useReducer`, older Zustand stores — into Wunderkind-toolkit page-local Zustand stores. This is the hardest phase of a migration; rushing it guarantees infinite loops, stale closures, or bidirectional-sync bugs later.

## The three questions for every piece of state

For each state slice in the source project, classify it:

1. **Is it shared across multiple components in one page?** → Zustand store slice (in `_state/pageStore.ts`).
2. **Is it private to one component AND never read elsewhere?** → `useState` inside that component.
3. **Is it a one-time initialization guard (hydrate-once, event-listener-attach)?** → `useRef` guard, audited per [`react19-strictmode-hazards.md`](react19-strictmode-hazards.md).

If you can't answer which bucket a slice belongs to, err toward the store — it's cheap to move down, expensive to move up later.

## Procedure

### 1. Inventory source state containers

Before writing any store code, list every container:

- Every `createContext` + `Provider`
- Every `useReducer`
- Every custom hook whose return shape includes state setters (`use-X.ts` that returns `{ foo, setFoo, ... }`)
- Every top-level `useState` in a source page component

Note which components consume each. The Phase 1 discovery doc should already have this list.

### 2. Map source containers to target stores

Rules:

- **One store per target page.** Source may have context split across many providers; target collapses into a single page-scoped store.
- **Shared providers that wrap multiple pages** → each target page gets its own copy. Page stores are intentionally duplicated across pages (see `state-management.md`).
- **Context that only exists for "prop drilling avoidance" across one tree** → still a store, but very small; selectors are the win.
- **Custom hooks whose only purpose is "own some state for this page"** → fold directly into the store, don't port as separate hooks.

### 3. Design the store shape

Use the store-structure pattern from `.claude/rules/state-management.md`:

```ts
// imports → type → create
import { create } from "zustand"
import { experiences, type Experience } from "../_data/experiences"

type PageStore = {
  // State
  activeTab: "all" | "active" | "paused"
  selectedIds: string[]

  // Actions (imperative state updates)
  setActiveTab: (tab: PageStore["activeTab"]) => void
  toggleSelection: (id: string) => void
  clearSelection: () => void
}

export const usePageStore = create<PageStore>((set) => ({
  activeTab: "all",
  selectedIds: [],
  setActiveTab: (activeTab) => set({ activeTab }),
  toggleSelection: (id) =>
    set((s) => ({
      selectedIds: s.selectedIds.includes(id)
        ? s.selectedIds.filter((x) => x !== id)
        : [...s.selectedIds, id],
    })),
  clearSelection: () => set({ selectedIds: [] }),
}))

// Derived state — selector hooks BELOW the store
export const useSelectedCount = () =>
  usePageStore((s) => s.selectedIds.length)

export const useFilteredExperiences = () => {
  const activeTab = usePageStore((s) => s.activeTab)
  if (activeTab === "all") return experiences
  return experiences.filter((e) => e.status === activeTab)
}
```

### 4. Translate source consumers

For every source consumer of the state you just translated:

- `useContext(FooContext)` → `useFooStore((s) => s.slice)` per-slice (never destructure the whole store).
- `useReducer` dispatchers → named action methods on the store (`setFoo`, `toggleFoo`, `clearFoo`).
- `useX()` custom hook returns → split into selector hooks on the store.

### 5. Hunt bidirectional sync

This is the single most common bug when porting older Context-based state. Look for this shape:

```tsx
// Source (broken under React 19 StrictMode — and often under React 18, just quieter)
const [local, setLocal] = useState(initial)
useEffect(() => {
  onChange(local)   // local → parent
}, [local])
useEffect(() => {
  setLocal(shared)  // parent → local
}, [shared])
```

Two effects, each writing what the other reads. Under StrictMode, cleanup + re-setup runs the handlers in an order that can resurrect stale values. Even when it doesn't crash, it double-commits and loses user input.

**Fix: eliminate `local` entirely. Derive from `shared` at render; commit on user action.**

```tsx
// Target
const shared = useStore((s) => s.value)
const setShared = useStore((s) => s.setValue)

return (
  <Input
    value={shared}
    onChange={(e) => setShared(e.target.value)}
  />
)
```

If the source has an obvious "staging" step (e.g. an input that only commits on blur), lift the commit trigger, not the staging state — the store holds the canonical value.

### 6. Narrow effect deps

Every effect you inherit from the source: ask whether its dep array references objects (arrays, maps, whole slices) or primitives.

```tsx
// Dangerous — `config` is an object reference
useEffect(() => { doThing(config.count) }, [config])

// Correct — depend on the primitive
const count = useStore((s) => s.config.count)
useEffect(() => { doThing(count) }, [count])
```

Under StrictMode with Zustand, selecting `(s) => s.config` returns a new identity whenever the store publishes — even if the fields you care about didn't change. Object-ref deps cause infinite-loop effects that look inexplicable.

Rule: **depend on primitive fields unless the effect genuinely consumes the whole object shape.**

### 7. Audit `useRef` guards

See [`react19-strictmode-hazards.md`](react19-strictmode-hazards.md) — every `useRef(false)` guard is suspect. The correct pattern is *set the ref BEFORE the work, not after.*

### 8. Decide: store or hydrate-in-effect?

Some source projects hydrate store state from URL params or other sources in a `useEffect`. Three valid patterns in target:

- **Lazy initializer** (preferred if the source is known at render): `create<T>((set) => ({ foo: readFromSearchParams() }))` — no effect needed.
- **Hydrate-once `useEffect` with `useRef` guard** (correct pattern, see hazards doc): when source is async or requires access to React Router hooks.
- **Derive at render**: often best. If the store reads a search param on every render, no hydration is needed — just select from `useSearchParams()` at the consumer.

Default to deriving at render. Only introduce `useEffect`-based hydration if state must genuinely persist across unmount/remount.

## Exit checklist for Phase 5

Before moving to Phase 6 (component port), confirm:

- [ ] Every source context has a target store (or is confirmed as `useState`-local).
- [ ] Every bidirectional `useEffect` sync from the source is eliminated.
- [ ] No effect in target stores depends on an object reference — only primitive fields.
- [ ] No `useRef` guard sets its flag AFTER the work it guards.
- [ ] Selector hooks for derived state are defined below the store.
- [ ] The store compiles (`npm run typecheck` in target passes for the `_state/` file specifically).

Only then port components against it. The store must be frozen first — components that consume a moving target are a waste of tokens.
