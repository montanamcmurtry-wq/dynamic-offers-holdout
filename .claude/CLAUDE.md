# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A Wunderkind UX prototyping environment. Designers use Claude Code to rapidly build interactive UI prototypes within a platform shell (sidebar + menubar). All prototypes share the Wunderkind design system and shadcn component library.

## Commands

```bash
npm run dev          # Vite dev server (localhost:5173)
npm run build        # Type-check (tsc -b) then Vite build
npm run typecheck    # Type-check only (tsc --noEmit)
npm run lint         # ESLint
npm run format       # Prettier (ts/tsx files)
```

## Architecture

**Vite + React 19 + React Router 7 (data mode) + Tailwind CSS 4 + shadcn/ui**

Entry: `src/main.tsx` → `src/app/App.tsx` (wraps `RouterProvider` + `TooltipProvider`) → `src/app/routes.tsx`

### Routing

`src/app/routes.tsx` uses `createBrowserRouter` with two layout branches:

- **PlatformLayout** (`/`) — sidebar + menubar chrome, `px-8`/`pb-8` padding on content area. Used for dashboards, list views, detail pages.
- **FullscreenLayout** — no chrome, full viewport. Used for builders/editors. Pages must render their own `<FullscreenHeader>`.

### Page Structure

Each page is a PascalCase directory under `src/app/pages/` with `index.tsx` as entry:

```
src/app/pages/ExperienceOverview/
  index.tsx              # Named export matching directory name
  _components/           # Page-local components (PascalCase files)
  _data/                 # Page-local mock data (camelCase files)
  _state/                # Page-local zustand store (optional)
```

Underscore-prefixed directories (`_components/`, `_data/`, `_state/`) are private to the page. Pages do not share stores or import from each other's internals.

### Components

- `src/app/components/ui/` — shadcn primitives (55+ installed). **Do not edit these files.** Install new ones with `npx shadcn@latest add [name]`.
- `src/app/components/` — toolkit-level shared components (PlatformLayout, PlatformSidebar, PlatformMenubar, FullscreenLayout, FullscreenHeader, WunderkindLogo). Prototypes do not add to this directory.
- Page-local components live in `_components/` within each page directory.

### Styling

Tailwind CSS 4 with custom Wunderkind theme. Design tokens defined in `src/styles/theme.css` using OkLCH color space. Always use semantic color tokens (`bg-background`, `text-foreground`, `border-border`) — never raw palette colors or hex values. Elevation shadows use `shadow-(--elevation-level-N)` (levels 1-5).

Custom fonts: Larsseit (body/headings), Wunderbrick (display).

### State Management

Zustand stores, one per page, in `_state/`. Use selectors (not destructuring) when consuming. `useState` is fine for single-component ephemeral state.

### Path Alias

`@` maps to `./src` (configured in vite.config.ts and tsconfig).

## Key Conventions

- **Named exports only** — no default exports
- **Icons**: import from `lucide-react` with `Icon` suffix (`SearchIcon`, `PlusIcon`)
- **className merging**: always use `cn()` from `@/app/components/ui/utils`
- **Navigation**: `useNavigate()` from `react-router` — no `<Link>` or `<a href>`
- **Types**: `type` not `interface`, union types not `enum`, no `React.FC`
- **Props**: `type ComponentNameProps`, accept `className` on container components
- **shadcn over HTML**: use `<Button>` not `<button>`, `<Input>` not `<input>`, etc.
- **No modifications to `src/app/components/ui/`** — wrap primitives in page-local components instead
- **Desktop only** — no responsive breakpoints unless specifically prototyping responsive design
