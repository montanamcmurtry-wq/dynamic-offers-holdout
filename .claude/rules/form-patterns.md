# Form Patterns

## Controlled Components

All form inputs are controlled. The value and onChange handler are always explicit — no uncontrolled inputs with `defaultValue` or refs.

```tsx
// Good — controlled
const searchQuery = useExperienceOverviewStore((s) => s.searchQuery)
const setSearchQuery = useExperienceOverviewStore((s) => s.setSearchQuery)

<Input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />

// Bad — uncontrolled
<Input defaultValue="search..." ref={inputRef} />
```

## Form State Location

Form state follows the same rules as all other state.

- **Single-component forms** (a lone search input, a toggle): `useState` is acceptable
- **Multi-component forms** (a form with fields spread across components, or a form whose values affect other parts of the page): state lives in the page's zustand store

## Use shadcn Form Primitives

Always use shadcn primitives for form elements.

## Validation

Prototypes do not need production-grade validation. For prototypes that show validation states (error messages, field highlighting), represent validation as explicit state in the store:

```ts
type FormStore = {
  form: { name: string; email: string }
  errors: { name?: string; email?: string }
  validate: () => boolean
}
```

Do not install form libraries for prototype work.
