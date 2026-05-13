# Layouts

## Two Layout Modes

Every page renders inside one of two layout wrappers. The layout is determined by which route group the page is registered under in `routes.tsx`.

### Platform Layout (`PlatformLayout`)

The standard chrome wrapper. Renders the platform sidebar on the left and a menubar across the top. The page renders inside a content area with built-in padding and constraints.

Use for: dashboards, list views, detail views, settings pages — any standard application view.

**Space constraints:**
- The sidebar consumes space on the left (~256px expanded, ~48px collapsed)
- The menubar sits above the page content (~64px)
- The content area has horizontal padding (`px-8`) and bottom padding (`pb-8`)
- Top padding of `pt-4` is applied to the `<main>` content container

**Authoring rules:**
- Do not add outer horizontal padding to your page — the layout already provides `px-8`
- Do not add a top navigation bar — the menubar is provided
- Do not set a page-level max-width unless the design specifically calls for it — the layout handles the content area
- Your page component receives the full remaining width; use it responsively

```
┌──────────────────────────────────────────────┐
│ Sidebar │ Menubar                            │
│         │────────────────────────────────────│
│         │ px-8                          px-8 │
│         │   ┌──────────────────────────┐     │
│         │   │ Your page renders here   │     │
│         │   │                          │     │
│         │   └──────────────────────────┘     │
│         │                              pb-8  │
└──────────────────────────────────────────────┘
```

### Fullscreen Layout (`FullscreenLayout`)

No sidebar or menubar. The page gets the entire viewport. The layout provides only a flex column container with `min-h-screen` and `bg-background`.

Use for: builders, editors, create flows — views where the user needs maximum screen real estate and the platform chrome would be a distraction.

**Space constraints:**
- The full viewport is available
- No padding is applied — the page is responsible for its own spacing and structure

**Authoring rules:**
- Each fullscreen page must render its own `<FullscreenHeader>`
- The page is responsible for all padding, max-width, and layout decisions
- Use `min-h-screen` or `h-screen` on your root element as appropriate

```
┌──────────────────────────────────────────────┐
│ Your page renders here                       │
│ (full viewport — you manage everything)      │
│                                              │
│                                              │
└──────────────────────────────────────────────┘
```

## Choosing a Layout

| If the page is... | Use |
|-------------------|-----|
| A standard view within the application | PlatformLayout |
| A builder, editor, or create flow | FullscreenLayout |
| A dashboard or list view | PlatformLayout |
| A detail/settings page | PlatformLayout |

When in doubt, use PlatformLayout.
