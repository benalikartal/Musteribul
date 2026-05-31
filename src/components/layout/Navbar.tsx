"use client"

import * as React from "react"
import Link from "next/link"
import { Bell, UserCircle, Zap } from "lucide-react"
import { useBilling } from "@/contexts/BillingContext"

export function Navbar() {
  const { plan, pitchCredits, scanCredits } = useBilling()
  const [mounted, setMounted] = React.useState(false)

  const [greeting, setGreeting] = React.useState("Hoş Geldiniz")

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 12) setGreeting("Günaydın, yeni müşteriler bulalım.")
    else if (hour >= 12 && hour < 17) setGreeting("İyi günler, satışlara devam edelim.")
    else if (hour >= 17 && hour < 22) setGreeting("İyi akşamlar, günü bitirdik mi?")
    else setGreeting("Gece mesaisi, değil mi?")
  }, [])

  return (
    <header className="h-16 border-b border-[--border-glass] bg-[--card-glass] backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center">
        {mounted ? (
          <h2 className="text-[15px] font-medium tracking-tight text-[--foreground]/80">{greeting}</h2>
        ) : (
          <h2 className="text-[15px] font-medium tracking-tight text-[--foreground]/80 opacity-0">Yükleniyor...</h2>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <button className="p-2 rounded-full hover:bg-[--secondary] transition-colors relative">
          <Bell className="w-5 h-5 text-[--foreground]/70" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[--card]"></span>
        </button>


        {/* Credits Badge */}
        {mounted && (
          <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-[--secondary]/50 border border-[--border-glass] text-xs font-medium text-[--foreground]/80">
            <div className="flex items-center gap-1" title="Tarama Kredisi">
              <span className="text-blue-400">Tarama:</span> 
              <span className={scanCredits === 0 ? "text-red-400 font-bold" : "text-[--foreground]"}>{plan === "pro" ? "500" : scanCredits}</span>
            </div>
            <div className="w-px h-3 bg-[--border-glass]" />
            <div className="flex items-center gap-1" title="Sunum Kredisi">
              <span className="text-purple-400">Sunum:</span> 
              <span className={pitchCredits === 0 ? "text-red-400 font-bold" : "text-[--foreground]"}>{plan === "pro" ? "∞" : pitchCredits}</span>
            </div>
          </div>
        )}

        {/* Upgrade Button */}
        {mounted && plan === "free" && (
          <Link 
            href="/dashboard/pricing"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-full text-xs font-bold shadow-lg shadow-orange-500/20 transition-all"
          >
            <Zap className="w-3.5 h-3.5" />
            Yükselt
          </Link>
        )}

        <div className="h-8 w-px bg-[--border-glass] mx-2" />

        <Link 
          href="/dashboard/settings"
          className="p-2 rounded-full hover:bg-[--secondary] transition-colors"
        >
          <UserCircle className="w-5 h-5 text-[--foreground]/70" />
        </Link>
      </div>
    </header>
  )
}
