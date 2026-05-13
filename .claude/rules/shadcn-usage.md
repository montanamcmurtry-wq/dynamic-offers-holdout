# Using shadcn Primitives

## Always Use Primitives Over HTML Elements

When a shadcn primitive exists for a UI element, use it. Do not use raw HTML elements.

| Instead of | Use |
|------------|-----|
| `<button>` | `<Button>` from `@/app/components/ui/button` |
| `<a>` with button styling | `<Button>` with `onClick` and `useNavigate()` |
| `<input>` | `<Input>` from `@/app/components/ui/input` |
| `<table>` | `<Table>` from `@/app/components/ui/table` |
| `<select>` | `<Select>` from `@/app/components/ui/select` |
| `<dialog>` | `<Dialog>` from `@/app/components/ui/dialog` |
| `<label>` | `<Label>` from `@/app/components/ui/label` |

This ensures consistent styling, accessibility, and theming across all pages.

## Import Pattern

```tsx
import { Button } from "@/app/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/app/components/ui/card"
import { Input } from "@/app/components/ui/input"
import { cn } from "@/app/components/ui/utils"
```

## Installing New Primitives

If a needed shadcn component is not already available in `@/app/components/ui/`, install it:

```bash
npx shadcn@latest add [component-name]
```

This installs the component into the `@/app/components/ui/` directory. Do not manually create shadcn component files.

## Do Not Modify Primitives

Files in `@/app/components/ui/` are installed artifacts. Do not edit them. If you need customized behavior, create a new authored component that wraps the primitive:

```tsx
// @/app/pages/MyPage/_components/CampaignCard.tsx
import { Card, CardContent } from "@/app/components/ui/card"

export function CampaignCard({ name, status }: CampaignCardProps) {
  return (
    <Card>
      <CardContent>
        {/* custom composition using the primitive */}
      </CardContent>
    </Card>
  )
}
```

## Available Primitives

Available primitives are located in `@/app/components/ui/`.
