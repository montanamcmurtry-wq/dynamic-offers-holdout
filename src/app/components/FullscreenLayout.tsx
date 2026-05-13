import { Outlet } from "react-router"

export function FullscreenLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Outlet />
    </div>
  )
}
