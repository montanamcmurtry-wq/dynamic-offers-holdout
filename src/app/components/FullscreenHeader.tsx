import type { ReactNode } from "react"
import { useNavigate } from "react-router"
import { ArrowLeftIcon } from "lucide-react"
import { Button } from "@/app/components/ui/button"

type FullscreenHeaderProps = {
  title: string
  actions?: ReactNode
  backTo?: string
}

export function FullscreenHeader({ title, actions, backTo }: FullscreenHeaderProps) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-50 flex items-center h-14 px-4 border-b bg-background">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => backTo ? navigate(backTo) : navigate(-1)}
        >
          <ArrowLeftIcon className="size-5" />
        </Button>
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      {actions && (
        <div className="ml-auto flex items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  )
}
