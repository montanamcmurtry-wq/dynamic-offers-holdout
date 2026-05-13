# Dependency Policy

## Prefer Existing Dependencies

Before installing a new package, check `package.json` for an existing dependency that solves the same problem.

## Installing New Dependencies

New dependencies are allowed when they address a novel need not covered by the existing stack. No approval is required.

**Do not install** a package that duplicates functionality already available:
- No `axios` — use native `fetch`
- No alternative UI primitive libraries — use shadcn components
