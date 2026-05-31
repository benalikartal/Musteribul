"use client"

import React, { useEffect, useState } from "react"
import { Search, Users, LayoutDashboard, Settings, Store, Briefcase, Zap } from "lucide-react"
import { useRouter } from "next/navigation"

const COMMANDS = [
  { id: "dashboard", name: "CRM Board", href: "/dashboard", icon: LayoutDashboard },
  { id: "leads", name: "Lead Finder", href: "/dashboard/leads", icon: Users },
  { id: "templates", name: "Template Factory", href: "/dashboard/templates", icon: Briefcase },
  { id: "marketplace", name: "Marketplace", href: "/dashboard/marketplace", icon: Store },
  { id: "pricing", name: "Upgrade to Pro", href: "/dashboard/pricing", icon: Search },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [selectedIndex, setSelectedIndex] = useState(0)
  const router = useRouter()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen(true)
      } else if (e.key === "Escape") {
        setOpen(false)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const filteredCommands = COMMANDS.filter(cmd => 
    cmd.name.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedIndex(0)
  }, [search])

  useEffect(() => {
    if (!open) return
    const handleNavigation = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault()
        setSelectedIndex(i => (i + 1) % filteredCommands.length)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        setSelectedIndex(i => (i - 1 + filteredCommands.length) % filteredCommands.length)
      } else if (e.key === "Enter" && filteredCommands.length > 0) {
        e.preventDefault()
        router.push(filteredCommands[selectedIndex].href)
        setOpen(false)
        setSearch("")
      }
    }
    window.addEventListener("keydown", handleNavigation)
    return () => window.removeEventListener("keydown", handleNavigation)
  }, [open, filteredCommands, selectedIndex, router])

  if (!open) return null

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4 modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false)
      }}
    >
      <div className="w-full max-w-lg bg-[--card] rounded-2xl shadow-2xl overflow-hidden border border-[--border] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Search Input */}
        <div className="flex items-center px-4 border-b border-[--border]">
          <Search className="w-5 h-5 text-[--foreground]/40" />
          <input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 h-14 bg-transparent border-none px-4 text-base text-[--foreground] focus:outline-none placeholder:text-[--foreground]/40"
            placeholder="Type a command or search..."
          />
          <div className="text-[10px] font-mono bg-[--secondary] text-[--foreground]/50 px-1.5 py-0.5 rounded border border-[--border]">
            ESC
          </div>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-[--foreground]/50 text-sm">
              No results found.
            </div>
          ) : (
            <div className="space-y-1">
              <div className="px-2 py-1.5 text-xs font-semibold text-[--foreground]/40">
                Quick Navigation
              </div>
              {filteredCommands.map((cmd, index) => {
                const Icon = cmd.icon
                const isSelected = index === selectedIndex
                return (
                  <div
                    key={cmd.id}
                    onMouseEnter={() => setSelectedIndex(index)}
                    onClick={() => {
                      router.push(cmd.href)
                      setOpen(false)
                      setSearch("")
                    }}
                    className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected ? "bg-[--primary] text-[--primary-foreground]" : "text-[--foreground]/80 hover:bg-[--secondary]"
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isSelected ? "text-[--primary-foreground]" : "text-[--foreground]/50"}`} />
                    <span className="text-sm font-medium">{cmd.name}</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[--border] bg-[--secondary]/50 flex items-center justify-between">
          <div className="flex items-center gap-4 text-xs text-[--foreground]/50">
            <span className="flex items-center gap-1">
              <kbd className="font-sans px-1 rounded bg-[--border]">↑↓</kbd> to navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="font-sans px-1 rounded bg-[--border]">↵</kbd> to select
            </span>
          </div>
          <span className="text-xs text-[--primary] font-semibold flex items-center gap-1">
            <Zap className="w-3 h-3" /> AuraSaaS
          </span>
        </div>

      </div>
    </div>
  )
}
