# Routing Standard

## Route Registration

All routes are registered in `src/app/routes.tsx`. The router uses `createBrowserRouter` from `react-router` in data mode.

## Index Route

Always **replace** the `Home` component at the existing index route **before** creating additional named routes. 

Because this is a prototype, the index page can be used for a specific feature or utility page. 

If the prototype includes multiple pages, higher level views like dashboards take priority on the index route.

Additional pages — including pages added during migration from another prototype — get their own named routes.

## Adding a Route

Import the page's named export and add a route object under the appropriate layout:

```tsx
import { ExperienceOverview } from "./pages/ExperienceOverview"

// Under PlatformLayout children:
{ path: "experience-overview", Component: ExperienceOverview },
```

**Route path convention:** kebab-case, matching the page's semantic name (not necessarily the directory name).

## Navigation

Use `useNavigate()` from `react-router` for all programmatic navigation:

```tsx
import { useNavigate } from "react-router"

function MyComponent() {
  const navigate = useNavigate()

  return (
    <Button onClick={() => navigate("/experience-overview")}>
      View Experiences
    </Button>
  )
}
```

Do not use `<Link>`, `<a href>`, or `window.location` for internal navigation. Always use `useNavigate()`.

## Route Structure

- Each route maps to one page component
- The route is the named export from the page's `index.tsx`
- Nested routes (subroutes within a page) are acceptable but should be registered in `routes.tsx`, not handled internally by the page
