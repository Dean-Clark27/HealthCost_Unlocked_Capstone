"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface EnhancedTooltipProps {
  trigger: React.ReactNode
  content: React.ReactNode
  className?: string
}

export function EnhancedTooltip({ trigger, content, className }: EnhancedTooltipProps) {
  const [open, setOpen] = React.useState(false)

  const handleTriggerClick = (e: React.MouseEvent) => {
    // Prevent the event from propagating to parent elements
    e.preventDefault()
    e.stopPropagation()
    setOpen(!open)
  }

  const handleContentClick = (e: React.MouseEvent) => {
    // Prevent the event from propagating to parent elements
    e.preventDefault()
    e.stopPropagation()
    // Keep the tooltip open when clicking on its content
  }

  return (
    <TooltipProvider>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild>
          <span onClick={handleTriggerClick}>{trigger}</span>
        </TooltipTrigger>
        <TooltipContent
          className={cn("max-w-xs p-3 bg-blue-50 border-blue-200 dark:bg-blue-900/30 dark:border-blue-800", className)}
          onClick={handleContentClick}
        >
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
