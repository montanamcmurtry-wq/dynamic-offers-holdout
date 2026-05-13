# File Naming Standard

## Convention by File Type

| File Type | Case | Example |
|-----------|------|---------|
| Authored components | PascalCase | `MetricCard.tsx`, `CampaignTable.tsx` |
| TypeScript files (non-component) | camelCase | `campaigns.ts`, `chartMetrics.ts`, `utils.ts` |
| shadcn primitives | kebab-case | `button.tsx`, `card.tsx`, `dropdown-menu.tsx` |

## How to Determine the Case

**Is it a shadcn primitive installed via `npx shadcn@latest add`?**
→ kebab-case. Do not rename. Do not modify.

**Is it a React component (exports a function that returns JSX)?**
→ PascalCase. The filename matches the primary export name.

**Is it anything else (data, utilities, hooks, types, config)?**
→ camelCase.

## Directory Naming

| Directory | Case | Example |
|-----------|------|---------|
| Page directories | PascalCase | `ExperienceOverview/`, `CampaignBuilder/` |
| Underscore internals | lowercase with `_` prefix | `_components/`, `_data/` |

## Export Conventions

- Component export name matches filename: `MetricCard.tsx` exports `MetricCard`
- Page entry `index.tsx` export name matches the parent directory: `ExperienceOverview/index.tsx` exports `ExperienceOverview`

## Examples

```
app/
  components/
    shadcn/
      button.tsx              # kebab-case — shadcn primitive
      dropdown-menu.tsx       # kebab-case — shadcn primitive
      utils.ts                # camelCase — utility
    PlatformSidebar.tsx       # PascalCase — authored component
    PlatformMenubar.tsx       # PascalCase — authored component
    WunderkindLogo.tsx        # PascalCase — authored component
  pages/
    ExperienceOverview/       # PascalCase — page directory
      index.tsx               # entry point (special case)
      _components/            # underscore internal
        MetricCard.tsx        # PascalCase — authored component
        CampaignTable.tsx     # PascalCase — authored component
      _data/                  # underscore internal
        campaigns.ts          # camelCase — data file
        chartMetrics.ts       # camelCase — data file
```
