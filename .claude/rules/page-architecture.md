# Page Architecture Standard

## Directory Structure

Every page lives in a PascalCase directory under `app/pages/` with `index.tsx` as the entry point:

```
app/pages/
  ExperienceOverview/
    index.tsx
    _components/
      MetricCard.tsx
      CampaignTable.tsx
    _data/
      campaigns.ts
      chartMetrics.ts
```

## Entry File

- Always `index.tsx`
- Must export a **named export matching the directory name**

```tsx
// app/pages/ExperienceOverview/index.tsx
export function ExperienceOverview() {
  return (
    <div className="space-y-6">
      {/* page content */}
    </div>
  )
}
```

Import from the router or other files resolves cleanly:

```tsx
import { ExperienceOverview } from "@/app/pages/ExperienceOverview"
```

## Page-Local Components

Components used only by this page live in `_components/`:

```
ExperienceOverview/
  _components/
    MetricCard.tsx
    CampaignTable.tsx
```

```tsx
import { MetricCard } from "./_components/MetricCard"
import { CampaignTable } from "./_components/CampaignTable"
```

## Page-Local Data

Mock data lives in `_data/` per the mock data standard:

```tsx
import { campaigns, type Campaign } from "./_data/campaigns"
```

## Page-Local State

Interactive state lives in `_state/` per the state management standard:

```tsx
import { usePageStore } from "./_state/pageStore"
```

## Underscore Prefix Convention

Directories prefixed with `_` are **private to the page**. They contain internals that are not imported from outside the page directory:

| Directory | Contains |
|-----------|----------|
| `_components/` | Page-local components |
| `_data/` | Page-local mock data |
| `_state/` | Page-local zustand store |

## Creating a New Page — Checklist

1. **Create the page directory** under `app/pages/` using PascalCase: `app/pages/ExperienceOverview/`
2. **Create `index.tsx`** with a named export matching the directory name
3. **Choose a layout**
   - Standard view → register under `PlatformLayout` in `routes.tsx`
   - Builder/editor/fullscreen → register under `FullscreenLayout` in `routes.tsx`
4. **Register the route** in `src/app/routes.tsx`
5. **Add `_data/`** if the page needs mock data
6. **Add `_components/`** if the page needs local components
7. **Add `_state/`** if the page needs interactive state
