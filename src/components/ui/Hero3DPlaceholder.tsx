import * as React from "react"
import { cn } from "@/lib/utils"
import { Box } from "lucide-react"

export function Hero3DPlaceholder({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative w-full aspect-video md:aspect-[21/9] rounded-3xl overflow-hidden glass-panel flex items-center justify-center group",
        "bg-gradient-to-tr from-[--card-glass] to-[rgba(59,130,246,0.1)]",
        className
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_0%,transparent_100%)] pointer-events-none" />
      
      <div className="flex flex-col items-center justify-center space-y-4 text-[--foreground]/50 group-hover:text-[--foreground]/80 transition-colors duration-500">
        <Box className="w-16 h-16 animate-pulse" strokeWidth={1.5} />
        <p className="text-sm tracking-wider uppercase font-medium">3D Asset Placeholder</p>
      </div>
      
      {/* Decorative gradient orb */}
      <div className="absolute -top-1/2 -right-1/4 w-[80%] h-[150%] bg-[--primary] rounded-full mix-blend-screen filter blur-[120px] opacity-20 pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
    </div>
  )
}
