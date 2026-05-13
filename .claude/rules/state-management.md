# State Management Standard

## Overview

Pages that need interactive state use Zustand stores, co-located with the page in a `_state/` directory. One store per page — pages do not share stores.

## Zustand dependency

You can reference the zustand docs [here](https://zustand.docs.pmnd.rs/reference/index) 

## Directory Structure

```
app/pages/
  ExperienceOverview/
    _state/
      experienceOverviewStore.ts
    index.tsx
```

`_state/` is optional. Pages that only render static mock data do not need it.

## Store Structure

One store per page. File layout is always: imports → type → store creation.

```ts
// _state/experienceOverviewStore.ts
import { create } from "zustand"
import { campaigns, type Campaign } from "../_data/campaigns"

type ExperienceOverviewStore = {
  // State
  selectedCampaignId: string | null
  searchQuery: string

  // Actions
  setSelectedCampaignId: (id: string | null) => void
  setSearchQuery: (query: string) => void
}

export const useExperienceOverviewStore = create<ExperienceOverviewStore>((set) => ({
  selectedCampaignId: null,
  searchQuery: "",
  setSelectedCampaignId: (id) => set({ selectedCampaignId: id }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}))
```

## Naming

- **File name**: directory name + `Store`, camelCase → `experienceOverviewStore.ts`
- **Hook name**: `use` + file name → `useExperienceOverviewStore`

## Consuming the Store

Always use selectors. Do not destructure the entire store:

```tsx
// Good — subscribes to one slice
const searchQuery = useExperienceOverviewStore((s) => s.searchQuery)

// Bad — subscribes to all state changes
const { searchQuery } = useExperienceOverviewStore()
```

## Derived State

Computed values live as custom hooks in the store file, below the store creation:

```ts
export const useFilteredCampaigns = () => {
  const searchQuery = useExperienceOverviewStore((s) => s.searchQuery)
  return campaigns.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  )
}
```

## `useState` vs Zustand

**Use zustand** for state shared between components or representing page-level state:
- Selected items, active filters, search queries
- Form data spanning multiple components
- View modes, sort order, pagination

**Use `useState`** for state truly local to a single component:
- A tooltip's open/closed state
- An animation's play/pause toggle
- A transient input value before submission
- Any purely visual/ephemeral state within one component

Rule of thumb: if a second component will ever need to read or write it, it belongs in the store.

## Initializing from Mock Data

Mock data from `_data/` is the source of truth for domain entities. The store holds interactive state that operates on that data (selections, filters, mutations), not a copy of the data itself. If the page just reads data without interacting with it, import from `_data/` directly — don't route it through the store.
