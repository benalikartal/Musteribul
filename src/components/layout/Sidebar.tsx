"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  Users, 
  LayoutDashboard, 
  Settings, 
  Briefcase, 
  Store,
  Menu,
  X
} from "lucide-react"

const sidebarItems = [
  { name: "CRM Panosu", href: "/dashboard", icon: LayoutDashboard },
  { name: "Müşteri Bulucu", href: "/dashboard/leads", icon: Users },
  { name: "Şablon Fabrikası", href: "/dashboard/templates", icon: Briefcase },
  { name: "Pazar Yeri", href: "/dashboard/marketplace", icon: Store },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <aside
      className={cn(
        "flex flex-col h-screen sticky top-0 border-r border-[--border-glass] bg-[--card-glass] backdrop-blur-xl transition-all duration-300 z-40",
        collapsed ? "w-20" : "w-64"
      )}
    >
      <div className="p-4 flex items-center justify-between h-16 border-b border-[--border-glass]">
        {!collapsed && (
          <span className="font-bold text-xl tracking-tight text-[--foreground]">
            Aura<span className="text-[--primary]">SaaS</span>
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-[--secondary] transition-colors mx-auto"
        >
          {collapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {sidebarItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                isActive 
                  ? "bg-[--primary] text-[--primary-foreground] shadow-md shadow-blue-500/20" 
                  : "text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground]"
              )}
            >
              <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-[--primary-foreground]" : "text-[--foreground]/50 group-hover:text-[--foreground]")} />
              {!collapsed && (
                <span className="font-medium text-sm whitespace-nowrap overflow-hidden transition-all">
                  {item.name}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-[--border-glass]">
        <Link 
          href="/dashboard/settings"
          className={cn(
            "flex items-center space-x-3 px-3 py-2.5 w-full rounded-lg transition-all duration-200 text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground]",
            collapsed && "justify-center"
          )}
        >
          <Settings className="w-5 h-5 shrink-0 text-[--foreground]/50" />
          {!collapsed && <span className="font-medium text-sm">Ayarlar</span>}
        </Link>
      </div>
    </aside>
  )
}
