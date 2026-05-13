# Mock Data Standard

## Directory Structure

Every page that needs mock data gets a `_data/` directory as a direct child:

```
app/pages/
  MyPage/
    _data/
      campaigns.ts
      chartMetrics.ts
    index.tsx
```

## File Conventions

- **One file per domain concept** — `campaigns.ts`, `users.ts`, `chartMtrics.ts`
- **camelCase file names** matching the domain concept they represent

## File Structure

Each `_data/` file follows the same internal layout:

```ts
// 1. Type definitions
export type Campaign = {
  id: string
  name: string
  status: "active" | "paused" | "draft"
  startDate: string
  revenue: number
}

// 2. Mock data
export const campaigns: Campaign[] = [
  {
    id: "camp-001",
    name: "Spring Sale 2026",
    status: "active",
    startDate: "2026-03-01",
    revenue: 142_500,
  },
  // ...
]

// 3. Derived data (optional — computed from mock data)
export const activeCampaigns = campaigns.filter(c => c.status === "active")
export const totalRevenue = campaigns.reduce((sum, c) => sum + c.revenue, 0)
```

**Order matters:** types first, then raw data, then derivations. This is the pattern agents should replicate.

## Import Pattern

```ts
import { campaigns, type Campaign } from "./_data/campaigns"
import { chartMetrics } from "./_data/chartMetrics"
```

Always use relative imports from the page to its own `_data/`.

## When to Use `_data/`

- Domain entities (users, campaigns, experiences, audiences)
- Chart and visualization data (time series, metrics, aggregates)

## When NOT to Use `_data/`

- UI configuration (nav items, form options, column definitions) — keep inline or in the component
- Media/asset URLs — keep inline
- Component-local constants that aren't "data" (animation durations, color maps)

## Data Realism

Mock data should look realistic — real-sounding names, plausible numbers, internally consistent dates and relationships. Avoid `"User 1"`, `100`, `"test"`.

## Duplication Across Pages

When multiple pages in a prototype represent different views of the same domain, each page owns its own copy of the data in its own `_data/`. This is intentional — it keeps pages portable.
