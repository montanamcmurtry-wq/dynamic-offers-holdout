# Styling Standard

## Semantic Color Tokens

Always use semantic color tokens. Never use raw color values, Tailwind color palette names, or arbitrary color values.

```tsx
// Good — semantic tokens
<div className="bg-background text-foreground border-border" />

// Bad — raw Tailwind palette colors
<div className="bg-gray-50 text-gray-900 border-gray-200" />
<div className="bg-white text-black" />

// Bad — arbitrary values
<div className="bg-[#f5f5f5] text-[#333]" />
```

### Available Semantic Tokens

Available semantic tokens live in `@/app/styles/theme.css`

### Elevation

Use elevation tokens for box shadows instead of arbitrary shadow values:

```tsx
// Good — elevation tokens
<div className="shadow-(--elevation-level-1)" />
<div className="shadow-(--elevation-level-2)" />

// Bad — arbitrary shadows
<div className="shadow-md" />
<div className="shadow-[0_2px_8px_rgba(0,0,0,0.1)]" />
```

Levels range from 0 (none) to 5 (heavy). Follow these usage guidelines when choosing a level:
| Elevation token | Usage |
|-----------------|-------|
| `level-1` | First level within a locally navigated view. Cards, buttons, controls. |
| `level-2` | Dialogs, popovers, tooltips, toast.. |
| `level-3` | Floating buttons, sticky headers. |
| `level-4` | Drawers, global notifications. |
| `level-5` | Modals, top-level overlays. |


## Tailwind v4 Syntax

This project uses Tailwind v4. Use the canonical v4 utility names.

When using arbitrary values, prefer utility equivalents when they exist.

## Viewport

Prototypes are designed for **desktop only**. Do not add responsive breakpoints (`sm:`, `md:`, `lg:`) unless the prototype specifically explores a responsive design.

## Dark Mode

The theme includes dark mode tokens (`.dark` class). Components that use semantic tokens automatically support dark mode. Do not add dark-mode-specific styles — the token system handles it.
