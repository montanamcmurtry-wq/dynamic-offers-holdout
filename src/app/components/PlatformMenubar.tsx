import { type ReactNode, type ComponentProps } from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/app/components/ui/utils"
import { Button } from "@/app/components/ui/button"
import { Bell, ChevronDown, LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar"
import { WunderkindLogo } from "@/app/components/WunderkindLogo"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu"

const mockUser = {
    displayName: "Jane Designer",
    email: "jane@wunderkind.co",
}

function MenuBarWrapper({ children, className }: { children?: ReactNode, className?: string }) {
    return (
        <div className={cn("sticky mb-4 pt-4 top-0 z-50 bg-background shadow-[0px_4px_8px_2px_var(--color-background),0px_0px_16px_8px_var(--color-background)]", className)}>
            {children}
        </div>
    )
}

function MenuChildrenWrapper({ children }: { children?: ReactNode }) {
    return (
        <div className="py-1 justify-between flex items-center">
            {children}
        </div>
    );
}

const menuChildVariants = cva(
    "flex flex-row gap-2 items-center",
    {
        variants: {
            justify: {
                left: "justify-start",
                center: "justify-center",
                right: "justify-end",
            },
        },
        defaultVariants: {
            justify: "left",
        },
    }
)

function MenuChild({
    children,
    className,
    justify,
    ...props
}: ComponentProps<"div"> & VariantProps<typeof menuChildVariants>) {
    return (
        <div
            className={cn(menuChildVariants({ justify, className }))}
            {...props}
        >
            {children}
        </div>
    );
}

interface MenuBarProps {
	className?: string
}

export function PlatformMenubar({ className }: MenuBarProps) {
    const user = mockUser;

    const initials = user.displayName
        .split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    return (
        <MenuBarWrapper className={className}>
            <MenuChildrenWrapper>
                <MenuChild justify="left">
                    <WunderkindLogo />
                </MenuChild>
                <MenuChild justify="right">
                    <Button variant="secondary" size="sm" className="p-1.5!">
                        <Bell className="size-5" />
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="p-1! pr-2! gap-1">
                                <Avatar className="rounded-lg" size="sm">
                                    <AvatarFallback>{initials}</AvatarFallback>
                                </Avatar>
                                <ChevronDown className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuLabel>
                                <div className="font-medium">{user.displayName}</div>
                                <div className="text-xs font-normal text-muted-foreground">{user.email}</div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                                <LogOut className="mr-2 size-4" />
                                Sign out
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </MenuChild>
            </MenuChildrenWrapper>
        </MenuBarWrapper>
    );
}
