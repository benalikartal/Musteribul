import * as React from "react"
import { cn } from "@/lib/utils"

export type GlassCardProps = React.HTMLAttributes<HTMLDivElement>

export function GlassCard({ className, ...props }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-panel rounded-2xl p-6 shadow-xl relative overflow-hidden",
        className
      )}
      {...props}
    />
  )
}
