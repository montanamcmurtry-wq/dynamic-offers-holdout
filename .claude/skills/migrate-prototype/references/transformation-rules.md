# Transformation Rules

The mechanical rule table that drives Track A (scripted bulk port). Every source file in a migration falls into one of these buckets.

## How this table is used

- **Regex** rules are applied automatically by [`scripts/port_components.mjs`](../scripts/port_components.mjs) during the bulk port. Add or tweak rows there if the source project has non-standard patterns.
- **Structural** rules require model judgment — they're applied in Phase 5 (state translation) and Phase 7 (routing), not by the script.
- **Filesystem** rules (renames, relocations) are handled by the script's path-transform logic.

When you add a new source framework (e.g. CRA, Remix), keep the target column stable — it's always the current Wunderkind toolkit — and add rows for the new source patterns.

## Rule table (Next.js baseline → Wunderkind toolkit)

| # | Kind | Source (Next.js) | Target (Vite/RR7/Zustand/shadcn) |
|---|------|------------------|----------------------------------|
| 1 | Structural | `app/(group)/my-page/page.tsx` | `src/app/pages/MyPage/index.tsx` with named export `MyPage` |
| 2 | Structural | Nested `app/(group)/foo/bar/page.tsx` | Flatten to `src/app/pages/FooBar/index.tsx`, register as `/foo-bar` |
| 3 | Filesystem | `components/prototypes/X/*.tsx` (page-specific) | `src/app/pages/X/_components/*.tsx` (rename kebab → PascalCase) |
| 4 | Filesystem | `lib/*` data, `app/.../utils/constants.tsx` | `src/app/pages/X/_data/*.ts` (camelCase filename) |
| 5 | Structural | `hooks/use-X.ts` used by one page | Folded into that page's `_state/pageStore.ts` as selector-hooks |
| 6 | Structural | React `createContext` + `useContext` | Zustand `create()` store in `_state/` |
| 7 | Regex | `"use client"` directive (leading line) | Delete |
| 8 | Regex | `from "next/navigation"` with `useRouter` | `from "react-router"` with `useNavigate` |
| 9 | Regex | `useSearchParams` from `next/navigation` | `useSearchParams` from `react-router` (same API) |
| 10 | Structural | `<Suspense>` wrapper around search-params reader | Delete — not required in Vite |
| 11 | Regex | `interface Foo {` | `type Foo = {` (and close with `}` → `}`) |
| 12 | Structural | `enum Status { ... }` | `type Status = "a" \| "b" \| ...` |
| 13 | Regex | `export default function PageName()` | `export function PageName()` (named) |
| 14 | Structural | `<button>`, `<input>`, raw HTML form elements | shadcn `<Button>`, `<Input>`, etc. from `@/app/components/ui/*` |
| 15 | Regex | `next/font` imports | Delete — target serves fonts via `src/styles/fonts.css` |
| 16 | Regex | `import Image from "next/image"` + `<Image ...>` | Plain `<img>` (prototype-grade) |
| 17 | Structural | Firebase auth / AuthGate / inspector / Agentation | Delete — source-toolkit concerns |
| 18 | Filesystem | kebab-case component files (`filter-bar.tsx`) | PascalCase (`FilterBar.tsx`) |
| 19 | Filesystem | kebab-case util/data files (`experience-types.ts`) | camelCase (`experienceTypes.ts`) |
| 20 | Structural | Raw Tailwind palette (`bg-gray-50`) or hex values | Semantic tokens from `theme.css` (`bg-background`, `border-border`) |
| 21 | Regex | `from "@/components/ui/X"` | `from "@/app/components/ui/X"` |
| 22 | Regex | `from "@/lib/utils"` | `from "@/app/components/ui/utils"` |
| 23 | Structural | `from "@/hooks/use-Y"` | Rewrite manually to the page's `_state`/store import during state translation |
| 24 | Regex | `router.push("/path")` | `navigate("/path")` |
| 25 | Regex | `useRouter()` | `useNavigate()` (and rename the local binding) |

## Regex patterns (consumed by the script)

The script contains an ordered list of regex rules. Order matters — import-source rewrites come before symbol rewrites so we don't leave dangling imports. The source of truth is the `RULES` array in `scripts/port_components.mjs`; update it there when adjusting.

Key rules by name:

- `drop-use-client` — strips leading `"use client"` directive
- `next-navigation-source` — `"next/navigation"` → `"react-router"`
- `drop-next-font-import` / `drop-next-image-import` — strip imports
- `interface-to-type` — `interface X {` → `type X = {` (declaration only; does not touch implementation files for declaration-merged types, which are rare in prototypes)
- `ui-path` — `@/components/ui/X` → `@/app/components/ui/X`
- `utils-path` — `@/lib/utils` → `@/app/components/ui/utils`
- Routing call rewrite — `router.push(` → `navigate(` (documented here for completeness; use the exact script rule name from `port_components.mjs` in reports)
- `use-router-hook` — `const router = useRouter()` → `const navigate = useNavigate()`
- `default-export-function` — `export default function Foo` → `export function Foo` (script-safe only for the page-entry bucket; component files rarely use default exports in modern shadcn-style code, but the rule catches stragglers)

## Structural rules — handled manually

These are the rules that require reading context, not pattern-matching:

- **Rule 1/2 — page entries**: reading `page.tsx`, deciding index vs named route, hoisting into `pages/<PascalCase>/index.tsx`. See [`state-translation.md`](state-translation.md) for how state consumers are rewired.
- **Rule 5/6 — hooks/context → store**: the Track B work. Read the custom hook's entire body, classify each slice (shared / page-local / ref-guarded), assemble into a Zustand store. See [`state-translation.md`](state-translation.md).
- **Rule 10 — Suspense wrappers**: search for `<Suspense`, confirm it wraps only `useSearchParams`, inline the child.
- **Rule 12 — enums**: low-volume; find with `rg '^(export )?enum '` and rewrite.
- **Rule 14 — raw HTML form elements**: bulk-audit with `rg '<button|<input|<select|<textarea' <target-dir>` after Track A completes.
- **Rule 17 — auth/inspector/Agentation imports**: the script drops known import sources (allowlist in `port_components.mjs`), but a final manual pass catches one-off usages.
- **Rule 20 — raw palette → semantic tokens**: audit in Phase 8. `rg 'bg-(white|black|gray-|neutral-|zinc-|slate-)' <target-dir>` — every hit is a bug.

## When the source framework isn't Next.js

For CRA, Remix, or a bespoke Vite setup, the transformation still lives here — add a new column or new rows as needed, keeping target (Wunderkind toolkit) constant. If the source project has framework-specific patterns, document them in this table and update the existing script rules directly rather than relying on a framework-selection flag.

The structural rules (state, routing, layout) are almost always the same regardless of source: any source that ships a prototype page must have *some* form of router and *some* state — the job is translating those to Zustand + React Router 7.
