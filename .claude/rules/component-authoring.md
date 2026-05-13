# Component Authoring Standard

## Component Location

All prototype components live in `_components/` inside the page directory.

- Imported with relative paths: `import { MetricCard } from "./_components/MetricCard"`
- Private to the page — not imported by any other page
- When two pages need the same component, each owns its own copy

> `app/components/` contains toolkit-level shared components (shadcn primitives, layout chrome). Prototypes do not add authored components to or modify files in this directory.

## File Conventions

- **PascalCase filenames** matching the primary export: `MetricCard.tsx` exports `MetricCard`
- One component per file (small helper components used only within the same file are acceptable)

## Component Structure

Follow this internal layout:

```tsx
// 1. Imports
import * as React from "react"
import { Card, CardContent } from "@/app/components/ui/card"
import { cn } from "@/app/components/ui/utils"

// 2. Type definition
type MetricCardProps = {
  title: string
  value: number
  trend?: "up" | "down" | "flat"
  className?: string
}

// 3. Component
export function MetricCard({ title, value, trend, className }: MetricCardProps) {
  return (
    <Card className={cn("p-4", className)}>
      <CardContent>
        <h3>{title}</h3>
        <p>{value}</p>
      </CardContent>
    </Card>
  )
}
```

## Props Pattern

- Define props as a `type` (not `interface`) named `ComponentNameProps`
- Accept `className` when the component renders a container element
- Spread remaining HTML props when extending native elements:

```tsx
type MetricCardProps = React.ComponentProps<"div"> & {
  title: string
  value: number
}

export function MetricCard({ title, value, className, ...props }: MetricCardProps) {
  return (
    <div className={cn("p-4", className)} {...props}>
      {/* ... */}
    </div>
  )
}
```

## Naming Collisions

Page-local components must not shadow shadcn primitive names. Use specific names:

- `CampaignCard` not `Card`
- `ChannelDropdown` not `DropdownMenu`
- `MetricBadge` not `Badge`
