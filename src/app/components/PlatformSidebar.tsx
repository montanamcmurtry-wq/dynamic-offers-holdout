import * as React from "react"
import { useState } from "react"
import {
  Home,
  SlidersVertical,
  Radio,
  Users,
  PenTool,
  ChartNoAxesColumn,
  ArrowDownUp,
  Ticket,
  Wrench,
  CircleHelp,
  LayoutGrid,
  Settings,
  ChevronDown,
} from "lucide-react";

import { cn } from "@/app/components/ui/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/app/components/ui/avatar"
import { WunderkindLogo } from "@/app/components/WunderkindLogo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/app/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/app/components/ui/collapsible";

// ============================================================================
// WEBSITE PICKER (custom component for sidebar header)
// ============================================================================

interface WebsitePickerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  websiteName: string;
  websiteLogo?: string;
}

function WebsitePicker({
  className,
  websiteName,
  websiteLogo,
  ...props
}: WebsitePickerProps) {
  return (
    <button
      data-qa="website-button"
      className={cn(
        "flex items-center justify-between gap-2",
        "w-full py-0.75 px-2",
        "bg-transparent border border-transparent rounded-md",
        "border-light-gray",
        "text-[13px] text-left",
        "hover:bg-subdued-blue-hover hover:border-subdued-blue-hover ",
        "focus:outline-2 focus:outline-offset-2 focus:outline-primary",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-1 min-w-0">
        <Avatar size="sm" className="rounded-lg">
          <AvatarImage src={websiteLogo} />
          <AvatarFallback className="bg-black text-white">
            <WunderkindLogo width="12" height="10" />
          </AvatarFallback>
        </Avatar>
        <span className="truncate">{websiteName}</span>
      </div>
      <ChevronDown className="size-4 opacity-60 shrink-0" />
    </button>
  );
}

interface PlatformSidebarMenuItemProps {
  item: { id: string; label: string; icon: React.ElementType };
  activeItem: string;
  handleNavigate: (itemId: string) => void;
}

function PlatformSidebarMenuItem({ item, activeItem, handleNavigate }: PlatformSidebarMenuItemProps) {
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={activeItem === item.id}
        onClick={() => handleNavigate(item.id)}
        data-qa={`${item.id}-navigation-item`}
        className={cn(
          "h-9 overflow-visible rounded-md active:bg-sidebar data-[active=true]:font-bold text-[13px] cursor-pointer p-2",
          activeItem !== item.id && "hover:bg-transparent"
        )}
      >
        <item.icon className="size-4.25" />
        <span>{item.label}</span>
        <div className={cn(
          "absolute w-1 h-8.75 rounded-l-sm -right-2 top-px",
          activeItem === item.id ? "bg-sidebar-foreground" : "bg-transparent"
        )} />
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

// ============================================================================
// NAVIGATION ITEMS DATA
// ============================================================================

const mainNavItems = [
  { id: "home", label: "Home", icon: Home },
  { id: "global-controls", label: "Global controls", icon: SlidersVertical },
];

const buildingBlocksItems = [
  { id: "experiences", label: "Experiences", icon: Radio },
  { id: "audiences", label: "Audiences", icon: Users },
  { id: "studio", label: "Studio", icon: PenTool },
  { id: "analytics", label: "Analytics", icon: ChartNoAxesColumn },
  { id: "feeds", label: "Feeds", icon: ArrowDownUp },
  { id: "offers", label: "Offers", icon: Ticket },
];

const settingsItems = [
  { id: "tools", label: "Tools", icon: Wrench },
  { id: "help", label: "Help and feedback", icon: CircleHelp },
  { id: "integrations", label: "Apps and integrations", icon: LayoutGrid },
  { id: "settings", label: "Settings", icon: Settings },
];

interface PlatformSidebarProps
  extends React.ComponentProps<typeof Sidebar> {
   websiteName?: string;
  activeItem?: string;
  onNavigate?: (item: string) => void;
}

export function PlatformSidebar({ websiteName = "WKND Prototyping", activeItem = "home", onNavigate, ...props }: PlatformSidebarProps) {
  const [buildingBlocksOpen, setBuildingBlocksOpen] = useState(true);

  return (
    <Sidebar variant="floating" className="*:data-[slot=sidebar-inner]:p-2 *:data-[slot=sidebar-inner]:ring-0 *:data-[slot=sidebar-inner]:shadow-(--elevation-level-1)" {...props}>
      {/* Website Picker Header */}
      <SidebarHeader className="p-0 pb-2 gap-0">
        <SidebarMenu className="gap-0">
          <SidebarMenuItem>
            <WebsitePicker websiteName={websiteName} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* Main Navigation Content */}
      <SidebarContent className="overflow-visible gap-0">
        {/* Main Navigation Items */}
        <SidebarGroup className="px-0">
          <SidebarMenu className="gap-0">
            {mainNavItems.map((item) => (
              <PlatformSidebarMenuItem
                key={item.id}
                item={item}
                activeItem={activeItem}
                handleNavigate={(itemId) => onNavigate?.(itemId)}
              />
            ))}
          </SidebarMenu>
        </SidebarGroup>

        {/* Building Blocks Collapsible Group */}
        <Collapsible
          open={buildingBlocksOpen}
          onOpenChange={setBuildingBlocksOpen}
          className="group/collapsible"
        >
          <SidebarGroup className="p-0 pb-2">
            <SidebarSeparator className="mx-0 mb-2 bg-accent-foreground/10" />
            <SidebarGroupLabel asChild>
              <CollapsibleTrigger
                className="flex w-full items-center justify-between cursor-pointer h-9 text-xs font-bold! leading-4 tracking-[1px] uppercase text-sidebar-accent-foreground/70! px-2!"
                data-qa="sidebar-group-header"
              >
                <span>Building Blocks</span>
                <ChevronDown
                  className={cn(
                    "size-4 transition-transform duration-200",
                    !buildingBlocksOpen && "-rotate-90"
                  )}
                />
              </CollapsibleTrigger>
            </SidebarGroupLabel>
            <CollapsibleContent>
              <SidebarGroupContent>
                <SidebarMenu className="gap-0">
                  {buildingBlocksItems.map((item) => (
                    <PlatformSidebarMenuItem
                      key={item.id}
                      item={item}
                      activeItem={activeItem}
                      handleNavigate={(itemId) => onNavigate?.(itemId)}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
        <SidebarSeparator className="bg-accent-foreground/10" />
      </SidebarContent>

      {/* Settings Footer Section */}
      <SidebarFooter className="px-0 py-1 mt-auto gap-0">
        <SidebarMenu className="gap-0">
          {settingsItems.map((item) => (
            <PlatformSidebarMenuItem
              key={item.id}
              item={item}
              activeItem={activeItem}
              handleNavigate={(itemId) => onNavigate?.(itemId)}
            />
          ))}
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
