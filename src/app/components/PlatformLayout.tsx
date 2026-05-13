import { type ComponentProps, type ReactNode } from "react"
import { Outlet, useLocation, useNavigate } from "react-router"
import { cn } from "@/app/components/ui/utils"
import { SidebarProvider } from "@/app/components/ui/sidebar"
import { PlatformSidebar } from "./PlatformSidebar"
import { PlatformMenubar } from "./PlatformMenubar"

function LayoutContent({ children }: { children?: ReactNode }) {
  return (
    <main
      data-slot="layout-content"
      className="pt-4"
    >
      {children}
    </main>
  )
}

function LayoutWrapper({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="layout-wrapper"
      className={cn(
        "flex flex-col min-h-[calc(100vh-4rem)] w-full px-8 pb-8",
        className
      )}
      {...props}
    />
  )
}

export function PlatformLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const activeItem = location.pathname === "/"
    ? "home"
    : location.pathname.split("/")[1] || "home"

  return (
    <SidebarProvider>
      <PlatformSidebar
        activeItem={activeItem}
        onNavigate={(item) => navigate(item === "home" ? "/" : `/${item}`)}
      />
      <LayoutWrapper>
        <PlatformMenubar />
        <LayoutContent>
          <Outlet />
        </LayoutContent>
      </LayoutWrapper>
    </SidebarProvider>
  )
}

