# Code Patterns

## Icons

Icons come from `lucide-react`. Always import with the `Icon` suffix:

```tsx
// Good
import { SearchIcon, PlusIcon, ChevronDownIcon } from "lucide-react"

// Bad — unsuffixed names
import { Search, Plus, ChevronDown } from "lucide-react"
```

## className Composition

Always use `cn()` for conditional or merged classes:

```tsx
import { cn } from "@/app/components/ui/utils"

<div className={cn(
  "base-styles",
  isActive && "active-styles",
  className
)} />
```

## data-slot Pattern

Use `data-slot` attributes for semantic structure on container elements:

```tsx
<div data-slot="metric-header">
  <h3 data-slot="metric-title">{title}</h3>
</div>
```

## Export Conventions

- **Named exports only** — no default exports