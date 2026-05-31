"use client"

import React, { useMemo } from "react"
import { GlassCard } from "@/components/ui/GlassCard"
import { useMarketplace, CURRENT_USER } from "@/contexts/MarketplaceContext"
import { Store, CheckCircle2, TrendingUp, AlertTriangle, UserCircle } from "lucide-react"

export default function MarketplacePage() {
  const { listings, claimLead } = useMarketplace()

  // Only show leads that are available and not originating from the current user
  const availableListings = useMemo(() => {
    return listings.filter(l => l.status === "available" && l.originatingUserId !== CURRENT_USER.id)
  }, [listings])

  const myListings = useMemo(() => {
    return listings.filter(l => l.originatingUserId === CURRENT_USER.id)
  }, [listings])

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[--foreground] flex items-center gap-3">
            <Store className="w-8 h-8 text-purple-500" />
            Müşteri Pazar Yeri
          </h1>
          <p className="text-[--foreground]/60 mt-1">Diğer satıcıların paylaştığı sıcak fırsatları alın. Satışı kapatın ve komisyonu paylaşın.</p>
        </div>
      </div>

      {/* Rules Banner */}
      <GlassCard className="border-purple-500/30 bg-purple-500/5 !p-4 flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center shrink-0 mt-0.5">
          <AlertTriangle className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="font-semibold text-[--foreground]">Pazar Yeri Kuralları</h3>
          <p className="text-sm text-[--foreground]/70 mt-1">
            Bu pazar yerinden bir müşteri almak, listeleyen kullanıcının belirlediği <strong>kesin komisyon oranını</strong> kabul ettiğiniz anlamına gelir. 
            Satışı kapatırsanız, kendi komisyonunuz hesaplanmadan önce listeleyen kullanıcıya yüzdesi ödenmelidir.
          </p>
        </div>
      </GlassCard>

      <div className="space-y-12">
        {/* Available Feed */}
        <div>
          <h2 className="text-lg font-semibold text-[--foreground] mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-500" />
            Alınabilir Fırsatlar
          </h2>
          
          {availableListings.length === 0 ? (
            <GlassCard className="py-16 text-center">
              <p className="text-[--foreground]/50 text-sm">Şu anda pazar yerinde fırsat bulunmuyor.</p>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableListings.map(listing => (
                <GlassCard key={listing.id} className="flex flex-col h-full !p-0 overflow-hidden border-green-500/20 hover:border-green-500/50 transition-colors">
                  
                  {/* Top area */}
                  <div className="p-5 flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-[--foreground] leading-tight text-lg">{listing.lead.name}</h3>
                        <p className="text-xs text-[--foreground]/50 mt-0.5">{listing.lead.location} • {listing.lead.sector}</p>
                      </div>
                      <div className="bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold px-2 py-1 rounded-lg text-center leading-none">
                        <div className="text-[10px] uppercase font-semibold opacity-70 mb-0.5">Pay</div>
                        {listing.commissionSplit}%
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-4 text-xs font-medium bg-[--background]/50 px-3 py-2 rounded-lg border border-[--border-glass]">
                      <span className="text-[--foreground]/50">Skor:</span>
                      <span className="text-green-400">{listing.lead.weaknessScore}/100</span>
                      <span className="text-[--foreground]/30 mx-1">|</span>
                      <span className="text-[--foreground]/50">Eksikler:</span>
                      <span className="text-red-400">{listing.lead.digitalWeaknesses.length}</span>
                    </div>
                  </div>

                  {/* Footer / Originating user */}
                  <div className="px-5 py-3 border-t border-[--border-glass] bg-[--background]/30 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCircle className="w-6 h-6 text-[--foreground]/40" />
                      <div className="text-xs">
                        <div className="text-[--foreground]/50 leading-none">Listeleyen</div>
                        <div className="font-medium text-[--foreground] mt-0.5">{listing.originatingUserName}</div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => claimLead(listing.id)}
                      className="flex items-center gap-1.5 bg-green-500/10 hover:bg-green-500 hover:text-white text-green-500 border border-green-500/30 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Fırsatı Al
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>

        {/* My Listings */}
        {myListings.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-[--foreground] mb-4 flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-[--foreground]/70" />
              Listelediklerim
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {myListings.map(listing => (
                <GlassCard key={listing.id} className="!p-4 opacity-70 hover:opacity-100 transition-opacity">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-medium text-[--foreground] text-sm truncate pr-2">{listing.lead.name}</div>
                    <div className="text-xs font-bold text-purple-400 shrink-0">%{listing.commissionSplit} pay</div>
                  </div>
                  <div className="text-xs text-[--foreground]/50 flex justify-between items-center mt-3">
                    <span className="capitalize">{listing.status === "available" ? "Mevcut" : "Alındı"}</span>
                    {listing.status === "claimed" && (
                      <span className="text-green-400 truncate max-w-[100px]" title={listing.claimedByUserName}>
                        Alan: {listing.claimedByUserName}
                      </span>
                    )}
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
