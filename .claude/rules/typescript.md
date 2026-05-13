# TypeScript Conventions

## Types Over Interfaces

Use `type` for all type definitions. Do not use `interface`.

## Union Types Over Enums

Use string union types. Do not use `enum`.

## Component Signatures

Use plain function declarations. Do not use `React.FC`, `React.FunctionComponent`, or arrow function assignments. Do not annotate return types on components — TypeScript infers JSX return types correctly. For non-component functions where the return type is non-obvious, annotate it.

```tsx
// Good
export function MetricCard({ title, value }: MetricCardProps) {
  return <div>{title}: {value}</div>
}

// Bad — React.FC
export const MetricCard: React.FC<MetricCardProps> = ({ title, value }) => {
  return <div>{title}: {value}</div>
}

// Bad — arrow assignment
export const MetricCard = ({ title, value }: MetricCardProps) => {
  return <div>{title}: {value}</div>
}
```

## No `any`

Never use `any`. Use `unknown` when the type is genuinely not known, then narrow before accessing properties.

```tsx
// Good — narrow before access
const id = typeof data === "object" && data !== null && "id" in data ? (data as { id: string }).id : null

// Bad — untyped escape hatch
const id = (data as any).id
```

## Strict Null Handling

Use optional chaining and nullish coalescing. Do not use non-null assertions unless you can justify why the value is guaranteed.

```tsx
// Good
const name = campaign?.name ?? "Untitled"

// Bad — non-null assertion
const name = campaign!.name
```
