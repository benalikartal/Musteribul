"use client"

import * as React from "react"
import {
  Search,
  MapPin,
  Tag,
  Globe,
  PhoneOff,
  Star,
  AlertTriangle,
  ExternalLink,
  Download,
  RefreshCw,
  Wifi,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  CheckCircle2,
  XCircle,
  Info,
  WandSparkles,
  Zap,
  LayoutList,
  Layers,
  Bookmark,
  Phone,
  Store
} from "lucide-react"
import { GlassCard } from "@/components/ui/GlassCard"
import { PitchModal } from "@/components/leads/PitchModal"
import { useCRM } from "@/contexts/CRMContext"
import { useBilling } from "@/contexts/BillingContext"
import { cn } from "@/lib/utils"
import Link from "next/link"
import type { Lead, DigitalWeakness } from "@/types/leads"
import { TURKEY_PROVINCES } from "@/lib/data/turkey"
import { SECTOR_CATEGORIES } from "@/lib/data/sectors"

// ---------------------------------------------------------------------------
// Weakness badge config
// ---------------------------------------------------------------------------
const WEAKNESS_CONFIG: Record<
  DigitalWeakness,
  { label: string; icon: React.ElementType; color: string }
> = {
  no_website: {
    label: "Web Sitesi Yok",
    icon: Globe,
    color: "text-red-400 bg-red-500/10 border-red-500/20",
  },
  low_reviews: {
    label: "Düşük Yorum",
    icon: Star,
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  no_phone: {
    label: "Telefon Yok",
    icon: PhoneOff,
    color: "text-orange-400 bg-orange-500/10 border-orange-500/20",
  },
  unverified: {
    label: "Düşük Puan",
    icon: AlertTriangle,
    color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  },
}

// ---------------------------------------------------------------------------
// Score badge
// ---------------------------------------------------------------------------
function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 70 ? "text-red-400 border-red-500/30 bg-red-500/10" :
    score >= 40 ? "text-amber-400 border-amber-500/30 bg-amber-500/10" :
    "text-green-400 border-green-500/30 bg-green-500/10"

  return (
    <span className={cn(
      "inline-flex items-center font-bold text-xs px-2 py-0.5 rounded-full border",
      color
    )}>
      {score}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Sort helpers
// ---------------------------------------------------------------------------
type SortKey = keyof Pick<Lead, "name" | "reviewCount" | "rating" | "weaknessScore">
type SortDir = "asc" | "desc"

function sortLeads(leads: Lead[], key: SortKey, dir: SortDir): Lead[] {
  return [...leads].sort((a, b) => {
    const av = a[key] ?? 0
    const bv = b[key] ?? 0
    if (typeof av === "string" && typeof bv === "string") {
      return dir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av)
    }
    return dir === "asc" ? Number(av) - Number(bv) : Number(bv) - Number(av)
  })
}

// ---------------------------------------------------------------------------
// Table header cell
// ---------------------------------------------------------------------------
function SortableHeader({
  label,
  sortKey,
  currentKey,
  currentDir,
  onSort,
}: {
  label: string
  sortKey: SortKey
  currentKey: SortKey
  currentDir: SortDir
  onSort: (k: SortKey) => void
}) {
  const active = currentKey === sortKey
  return (
    <button
      onClick={() => onSort(sortKey)}
      className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[--foreground]/50 hover:text-[--foreground]/80 transition-colors"
    >
      {label}
      {active ? (
        currentDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
      ) : (
        <ChevronsUpDown className="w-3 h-3 opacity-40" />
      )}
    </button>
  )
}

// ---------------------------------------------------------------------------
// Lead table row
// ---------------------------------------------------------------------------
function LeadListCard({ lead, onPitch, onAdd }: { lead: Lead; onPitch: (l: Lead) => void; onAdd: (l: Lead) => void }) {
  const { leads: crmLeads, removeLead } = useCRM()
  const bookmarkedLead = crmLeads.find(l => l.id === lead.id || l.placeId === lead.placeId)
  const isBookmarked = !!bookmarkedLead

  return (
    <div className="flex flex-col sm:flex-row gap-4 p-4 border-b border-[--border-glass] hover:bg-[--secondary]/40 transition-colors group">
      {/* Left Content (Text) */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-start justify-between mb-1">
          <h3 className="font-bold text-lg text-[--foreground] leading-tight truncate pr-4">
            {lead.name}
          </h3>
          <ScoreBadge score={lead.weaknessScore} />
        </div>

        {/* Rating and Reviews */}
        <div className="flex items-center gap-2 mb-2">
          {lead.rating ? (
            <div className="flex items-center">
              <span className="font-bold text-[--foreground] mr-1">{lead.rating.toFixed(1)}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star 
                    key={star} 
                    className={cn(
                      "w-3.5 h-3.5",
                      star <= Math.round(lead.rating!) ? "text-amber-400 fill-amber-400" : "text-amber-400/20 fill-amber-400/10"
                    )} 
                  />
                ))}
              </div>
              <span className="text-[--foreground]/50 text-xs ml-1">({lead.reviewCount})</span>
            </div>
          ) : (
            <span className="text-[--foreground]/40 text-xs italic">Değerlendirme yok</span>
          )}

          {/* Operating Hours Badge */}
          {lead.isOpen !== undefined && (
            <>
              <span className="text-[--border-glass]">|</span>
              <span className={cn(
                "text-xs font-bold px-1.5 py-0.5 rounded",
                lead.isOpen ? "text-green-500 bg-green-500/10" : "text-red-500 bg-red-500/10"
              )}>
                {lead.isOpen ? "Şu an Açık" : "Kapalı"}
              </span>
            </>
          )}
        </div>

        {/* Address and Contacts */}
        <div className="text-sm text-[--foreground]/70 mb-3 flex flex-col gap-1">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[--foreground]/40 shrink-0" />
            <span className="truncate">{lead.address}</span>
          </div>
          <div className="flex items-center gap-4">
            {lead.phone && (
              <div className="flex items-center gap-1.5 text-xs text-[--foreground]/60">
                <Phone className="w-3 h-3 text-[--foreground]/40 shrink-0" />
                {lead.phone}
              </div>
            )}
            {lead.website ? (
              <a href={lead.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-400 hover:text-blue-500 text-xs">
                <Wifi className="w-3 h-3 shrink-0" /> Web Sitesi
              </a>
            ) : (
              <div className="flex items-center gap-1.5 text-red-400 text-xs">
                <XCircle className="w-3 h-3 shrink-0" /> Web Sitesi Yok
              </div>
            )}
          </div>
        </div>

        {/* Weaknesses */}
        <div className="flex flex-wrap gap-1.5 mb-4 mt-auto">
          {lead.digitalWeaknesses.map((w) => {
            const cfg = WEAKNESS_CONFIG[w]
            const Icon = cfg.icon
            return (
              <span
                key={w}
                className={cn(
                  "inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded border",
                  cfg.color
                )}
              >
                <Icon className="w-3 h-3" />
                {cfg.label}
              </span>
            )
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => isBookmarked ? removeLead(bookmarkedLead.id) : onAdd(lead)}
            title={isBookmarked ? "Beklemeden Çıkar" : "CRM Panosunda Beklemeye Al"}
            className={cn("inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border transition-all shadow-sm group/btn",
              isBookmarked ? "bg-green-500/10 border-green-500/30 text-green-500 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-500" : "bg-[--secondary] hover:bg-green-500/10 border-[--border-glass] hover:border-green-500/30 text-[--foreground]/80 hover:text-green-500"
            )}
          >
            {isBookmarked ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 group-hover/btn:hidden" />
                <XCircle className="w-3.5 h-3.5 hidden group-hover/btn:block" />
                <span className="group-hover/btn:hidden">Beklemede</span>
                <span className="hidden group-hover/btn:block">Çıkar</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                <span>Beklemeye Al</span>
              </>
            )}
          </button>
          <button
            onClick={() => onPitch(lead)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-gradient-to-r from-[--primary]/20 to-purple-500/20 border border-[--primary]/40 text-[--primary] hover:from-[--primary]/40 hover:to-purple-500/40 hover:border-[--primary]/60 transition-all group/pitch shadow-sm"
          >
            <WandSparkles className="w-3.5 h-3.5 group-hover/pitch:rotate-12 transition-transform" />
            Satış Senaryosu
          </button>
          <a
            href={lead.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-[--border-glass] text-[--foreground]/60 hover:border-[--primary]/50 hover:text-[--primary] transition-all shadow-sm"
          >
            <MapPin className="w-3.5 h-3.5" /> Haritada Gör
          </a>
        </div>
      </div>

      {/* Right Content (Photo Thumbnail) */}
      <div className="w-full sm:w-40 shrink-0 flex flex-col justify-center">
        {lead.photoUrl ? (
          <img 
            src={lead.photoUrl} 
            alt={lead.name}
            className="w-full h-32 sm:h-40 object-cover rounded-xl border border-[--border-glass] shadow-md group-hover:scale-[1.02] transition-transform"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-32 sm:h-40 rounded-xl border border-[--border-glass] border-dashed flex flex-col items-center justify-center bg-[--secondary]/20 text-[--foreground]/30">
            <Store className="w-8 h-8 mb-2 opacity-50" />
            <span className="text-[10px] font-medium uppercase tracking-wider">Fotoğraf Yok</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Triage View Component
// ---------------------------------------------------------------------------
function TriageView({ 
  leads, 
  currentIndex, 
  onAdd, 
  onPitch,
  onDiscard
}: { 
  leads: Lead[], 
  currentIndex: number, 
  onAdd: (l: Lead) => void,
  onPitch: (l: Lead) => void,
  onDiscard: () => void
}) {
  if (leads.length === 0) return null
  if (currentIndex >= leads.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-[--foreground]/50 space-y-4">
        <CheckCircle2 className="w-12 h-12 text-green-500/50" />
        <h3 className="text-xl font-bold">Hepsi bu kadar!</h3>
        <p>Bu aramadaki tüm müşterileri elediniz.</p>
      </div>
    )
  }

  const currentLead = leads[currentIndex]

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="w-full max-w-lg mb-4 flex items-center justify-between text-xs text-[--foreground]/50 font-semibold uppercase tracking-wider">
        <span>Seçim Modu</span>
        <span>{currentIndex + 1} / {leads.length}</span>
      </div>

      <div className="w-full max-w-lg bg-[--card] border border-[--border-glass] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <div className="p-8 pb-6 border-b border-[--border-glass]">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-3xl font-bold text-[--foreground] leading-tight">
              {currentLead.name}
            </h2>
            <ScoreBadge score={currentLead.weaknessScore} />
          </div>
          <p className="text-sm text-[--foreground]/60 font-medium mb-4">{currentLead.sector}</p>
          <div className="text-sm text-[--foreground]/80 flex items-center gap-2 mb-2">
            <MapPin className="w-4 h-4 text-[--foreground]/40" /> {currentLead.address}
          </div>
          {currentLead.website && (
            <div className="text-sm text-blue-500 flex items-center gap-2">
              <Globe className="w-4 h-4" /> {currentLead.website}
            </div>
          )}
        </div>

        <div className="p-8 bg-[--secondary]/20">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[--foreground]/40 mb-3">Dijital Zayıflıklar</h4>
          <div className="flex flex-col gap-3">
            {currentLead.digitalWeaknesses.map(w => {
              const cfg = WEAKNESS_CONFIG[w]
              const Icon = cfg.icon
              return (
                <div key={w} className={cn("flex items-center gap-3 p-3 rounded-xl border", cfg.color)}>
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="font-semibold text-sm">{cfg.label}</span>
                </div>
              )
            })}
            {currentLead.digitalWeaknesses.length === 0 && (
              <div className="text-sm text-green-500 font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Güçlü dijital varlık.
              </div>
            )}
          </div>
        </div>

        <div className="p-4 bg-[--secondary]/50 border-t border-[--border-glass] flex items-center justify-between text-xs font-mono text-[--foreground]/50">
          <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-[--card] border border-[--border-glass]">←</kbd> Atla</span>
          <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-[--card] border border-[--border-glass]">Boşluk</kbd> Sunum</span>
          <span className="flex items-center gap-1"><kbd className="px-1.5 py-0.5 rounded bg-[--card] border border-[--border-glass]">→</kbd> Kaydet</span>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Main export
// ---------------------------------------------------------------------------
export default function LeadsPage() {
  const { leads: crmLeads, addLead } = useCRM()
  const [province, setProvince] = React.useState(TURKEY_PROVINCES[33].name) // Default: İstanbul
  const [district, setDistrict] = React.useState(TURKEY_PROVINCES[33].districts[0])
  const [sector, setSector] = React.useState(SECTOR_CATEGORIES["Yeme & İçme"][0])
  const [leads, setLeads] = React.useState<Lead[]>([])
  const [loading, setLoading] = React.useState(false)
  const [loadingMore, setLoadingMore] = React.useState(false)
  const [nextPageToken, setNextPageToken] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [searched, setSearched] = React.useState(false)
  const [sortKey, setSortKey] = React.useState<SortKey>("weaknessScore")
  const [sortDir, setSortDir] = React.useState<SortDir>("desc")
  const [filterWeakness, setFilterWeakness] = React.useState<DigitalWeakness | "all">("all")
  const [pitchLead, setPitchLead] = React.useState<Lead | null>(null)
  const [showUpgradeModal, setShowUpgradeModal] = React.useState(false)
  const [viewMode, setViewMode] = React.useState<"table" | "triage" | "bookmarked">("table")
  const [triageIndex, setTriageIndex] = React.useState(0)
  const [apiKey, setApiKey] = React.useState("")

  React.useEffect(() => {
    const saved = localStorage.getItem("google_maps_api_key")
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (saved) setApiKey(saved)
  }, [])

  const handleApiKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setApiKey(val)
    localStorage.setItem("google_maps_api_key", val)
  }


  const { deductScanCredit, plan } = useBilling()

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc")
    else { setSortKey(key); setSortDir("desc") }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!province || !district || !sector) return

    // Billing check
    if (plan === "free") {
      const hasCredit = deductScanCredit()
      if (!hasCredit) {
        setShowUpgradeModal(true)
        return
      }
    }

    setLoading(true)
    setError(null)
    setLeads([])
    setSearched(false)

    try {
      const location = `${district}, ${province}`
      const res = await fetch(
        `/api/leads/search?location=${encodeURIComponent(location)}&sector=${encodeURIComponent(sector)}`,
        {
          headers: apiKey ? { "x-google-api-key": apiKey } : {}
        }
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Arama başarısız oldu")
      setLeads(data.leads)
      setNextPageToken(data.nextPageToken ?? null)
      setSearched(true)
      setTriageIndex(0)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bilinmeyen bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleLoadMore = async () => {
    if (!nextPageToken || loadingMore) return
    setLoadingMore(true)
    setError(null)
    try {
      const location = `${district}, ${province}`
      const res = await fetch(
        `/api/leads/search?location=${encodeURIComponent(location)}&sector=${encodeURIComponent(sector)}&pageToken=${encodeURIComponent(nextPageToken)}`,
        {
          headers: apiKey ? { "x-google-api-key": apiKey } : {}
        }
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Daha fazla sonuç yüklenemedi")
      setLeads(prev => [...prev, ...data.leads])
      setNextPageToken(data.nextPageToken ?? null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Daha fazla yükleme sırasında hata oluştu")
    } finally {
      setLoadingMore(false)
    }
  }

  const displayedLeads = React.useMemo(() => {
    const sourceLeads = viewMode === "bookmarked" ? crmLeads : leads
    const filtered = filterWeakness === "all"
      ? sourceLeads
      : sourceLeads.filter(l => l.digitalWeaknesses.includes(filterWeakness))
    return sortLeads(filtered, sortKey, sortDir)
  }, [leads, crmLeads, viewMode, filterWeakness, sortKey, sortDir])

  React.useEffect(() => {
    if (viewMode !== "triage" || showUpgradeModal || pitchLead) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (displayedLeads.length === 0 || triageIndex >= displayedLeads.length) return
      
      const currentLead = displayedLeads[triageIndex]
      
      if (e.key === "ArrowRight") {
        e.preventDefault()
        addLead(currentLead)
        setTriageIndex(i => i + 1)
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        setTriageIndex(i => i + 1)
      } else if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault()
        setPitchLead(currentLead)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [viewMode, showUpgradeModal, pitchLead, displayedLeads, triageIndex, addLead])

  const handleExportCSV = () => {
    const headers = ["Name", "Address", "Phone", "Website", "Rating", "Reviews", "Weaknesses", "Score", "Maps URL"]
    const rows = displayedLeads.map(l => [
      `"${l.name}"`,
      `"${l.address}"`,
      l.phone ?? "",
      l.website ?? "",
      l.rating ?? "",
      l.reviewCount,
      l.digitalWeaknesses.join("|"),
      l.weaknessScore,
      l.googleMapsUrl,
    ])
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `leads-${district}-${province}-${sector}-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const weaknessCounts = React.useMemo(() => {
    const counts: Partial<Record<DigitalWeakness, number>> = {}
    leads.forEach(l => l.digitalWeaknesses.forEach(w => { counts[w] = (counts[w] ?? 0) + 1 }))
    return counts
  }, [leads])

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[--foreground]">Müşteri Bulucu</h1>
          <p className="text-[--foreground]/60 mt-1">
            Dijital zayıflıkları olan yerel işletmeleri keşfedin.
          </p>
        </div>
        {(leads.length > 0 || crmLeads.length > 0) && (
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[--secondary]/50 border border-[--border-glass] rounded-lg p-1">
              <button
                onClick={() => setViewMode("table")}
                className={cn("p-1.5 rounded-md transition-colors", viewMode === "table" ? "bg-[--card] shadow-sm text-[--foreground]" : "text-[--foreground]/50 hover:text-[--foreground]")}
                title="Tablo Görünümü"
              >
                <LayoutList className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("triage")}
                className={cn("p-1.5 rounded-md transition-colors", viewMode === "triage" ? "bg-[--card] shadow-sm text-[--foreground]" : "text-[--foreground]/50 hover:text-[--foreground]")}
                title="Seçim Modu (Klavye Hızı)"
              >
                <Layers className="w-4 h-4" />
              </button>
              <div className="w-px h-4 bg-[--border-glass] mx-1" />
              <button
                onClick={() => setViewMode("bookmarked")}
                className={cn("p-1.5 rounded-md transition-colors flex items-center gap-1.5 px-2", viewMode === "bookmarked" ? "bg-[--card] shadow-sm text-[--foreground]" : "text-[--foreground]/50 hover:text-[--foreground]")}
                title="Beklemeye Alınanlar"
              >
                <Bookmark className="w-4 h-4" />
                <span className="text-xs font-semibold hidden sm:inline">Bekleyenler ({crmLeads.length})</span>
              </button>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[--border-glass] text-sm font-medium text-[--foreground]/70 hover:text-[--foreground] hover:border-[--primary] transition-all"
            >
              <Download className="w-4 h-4" /> CSV İndir
            </button>
          </div>
        )}
      </div>

      {/* API Key Banner */}
      <GlassCard className="bg-blue-500/5 border-blue-500/20 p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0 mt-0.5">
            <MapPin className="w-5 h-5 text-blue-500" />
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-bold text-[--foreground] mb-1">Google Places API Anahtarı</h3>
            <p className="text-xs text-[--foreground]/60">Gerçek mekan verilerini ve fotoğrafları çekmek için gereklidir (Tarayıcınızda şifreli saklanır).</p>
          </div>
          <div className="w-full sm:w-72">
            <input 
              type="password"
              placeholder="AIzaSy..."
              value={apiKey}
              onChange={handleApiKeyChange}
              className="w-full px-3 py-2 rounded-lg bg-[--background]/60 border border-[--border-glass] focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-xs font-mono"
            />
          </div>
        </div>
      </GlassCard>

      {/* Search Form */}
      <GlassCard>
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Location input */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[--foreground]/60">
                <MapPin className="w-3.5 h-3.5" /> Konum
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={province}
                  onChange={e => {
                    setProvince(e.target.value)
                    const newProvince = TURKEY_PROVINCES.find(p => p.name === e.target.value)
                    setDistrict(newProvince ? newProvince.districts[0] : "")
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-[--background]/60 border border-[--border-glass] focus:outline-none focus:ring-2 focus:ring-[--primary]/50 focus:border-[--primary]/50 transition-all text-[--foreground] text-sm appearance-none"
                >
                  {TURKEY_PROVINCES.map(p => (
                    <option key={p.name} value={p.name}>{p.name}</option>
                  ))}
                </select>
                <select
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[--background]/60 border border-[--border-glass] focus:outline-none focus:ring-2 focus:ring-[--primary]/50 focus:border-[--primary]/50 transition-all text-[--foreground] text-sm appearance-none"
                >
                  {TURKEY_PROVINCES.find(p => p.name === province)?.districts.map(d => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sector input */}
            <div className="space-y-1.5">
              <label htmlFor="sector" className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[--foreground]/60">
                <Tag className="w-3.5 h-3.5" /> Sektör / İşletme Türü
              </label>
              <div className="relative">
                <select
                  id="sector"
                  value={sector}
                  onChange={e => setSector(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[--background]/60 border border-[--border-glass] focus:outline-none focus:ring-2 focus:ring-[--primary]/50 focus:border-[--primary]/50 transition-all text-[--foreground] text-sm appearance-none"
                >
                  {Object.entries(SECTOR_CATEGORIES).map(([category, items]) => (
                    <optgroup key={category} label={category}>
                      {items.map(item => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-[--foreground]/40 flex items-center gap-1">
              <Info className="w-3 h-3" />
              Sonuçlar dijital fırsat skoruna göre (en yüksekten) sıralanır.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 bg-[--primary] hover:bg-blue-600 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl font-medium text-sm transition-all shadow-lg shadow-blue-500/20"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              {loading ? "Aranıyor..." : "Müşteri Bul"}
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Error */}
      {error && (
        <GlassCard className="border-red-500/30 bg-red-500/5">
          <div className="flex items-center gap-3 text-red-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        </GlassCard>
      )}

      {/* Summary cards — only after a search */}
      {searched && leads.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <GlassCard className="!p-4">
            <div className="text-2xl font-bold text-[--foreground]">{leads.length}</div>
            <div className="text-xs text-[--foreground]/60 mt-0.5">Toplam Müşteri</div>
          </GlassCard>
          {(Object.keys(WEAKNESS_CONFIG) as DigitalWeakness[]).map(w => (
            <GlassCard key={w} className="!p-4 cursor-pointer hover:border-[--primary]/50 transition-colors" onClick={() => setFilterWeakness(fw => fw === w ? "all" : w)}>
              <div className={cn("text-2xl font-bold", WEAKNESS_CONFIG[w].color.split(" ")[0])}>
                {weaknessCounts[w] ?? 0}
              </div>
              <div className="text-xs text-[--foreground]/60 mt-0.5">{WEAKNESS_CONFIG[w].label}</div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Triage / Data Table Switch */}
      {searched && (
        viewMode === "triage" ? (
          <TriageView 
            leads={displayedLeads} 
            currentIndex={triageIndex} 
            onAdd={(l) => { addLead(l); setTriageIndex(i => i + 1) }}
            onPitch={setPitchLead}
            onDiscard={() => setTriageIndex(i => i + 1)}
          />
        ) : (
          <GlassCard className="!p-0 overflow-hidden">
            {/* Table toolbar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 border-b border-[--border-glass]">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-[--foreground]">{displayedLeads.length} sonuç</span>
                {filterWeakness !== "all" && (
                  <span className={cn(
                    "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border",
                    WEAKNESS_CONFIG[filterWeakness].color
                  )}>
                    {React.createElement(WEAKNESS_CONFIG[filterWeakness].icon, { className: "w-3 h-3" })}
                    {WEAKNESS_CONFIG[filterWeakness].label}
                    <button onClick={() => setFilterWeakness("all")} className="ml-1 hover:opacity-70"><XCircle className="w-3 h-3" /></button>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[--foreground]/50">Filtre:</span>
                <select
                  value={filterWeakness}
                  onChange={e => setFilterWeakness(e.target.value as DigitalWeakness | "all")}
                  className="text-xs px-2 py-1.5 rounded-lg bg-[--background]/50 border border-[--border-glass] text-[--foreground] focus:outline-none focus:ring-1 focus:ring-[--primary]/50"
                >
                  <option value="all">Tüm Müşteriler</option>
                  {(Object.keys(WEAKNESS_CONFIG) as DigitalWeakness[]).map(w => (
                    <option key={w} value={w}>{WEAKNESS_CONFIG[w].label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Table */}
            {displayedLeads.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-[--foreground]/40 space-y-2">
                <Search className="w-10 h-10 opacity-30" />
                <p className="text-sm">Filtrenize uygun sonuç bulunamadı.</p>
                <button onClick={() => setFilterWeakness("all")} className="text-xs text-[--primary] hover:underline">Filtreyi temizle</button>
              </div>
            ) : (
              <div className="flex flex-col">
                {/* List View Header / Controls can go here if needed */}
                <div className="flex items-center justify-between p-4 border-b border-[--border-glass] bg-[--background]/30">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-[--foreground]">{displayedLeads.length} Sonuç Bulundu</span>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-xs bg-[--secondary] hover:bg-[--secondary]/80 px-2 py-1 rounded" onClick={() => handleSort("rating")}>Puan</button>
                    <button className="text-xs bg-[--secondary] hover:bg-[--secondary]/80 px-2 py-1 rounded" onClick={() => handleSort("weaknessScore")}>Fırsat</button>
                  </div>
                </div>
                
                {/* Cards Container */}
                <div className="flex flex-col divide-y divide-[--border-glass]">
                  {displayedLeads.map(lead => (
                    <LeadListCard key={lead.id} lead={lead} onPitch={setPitchLead} onAdd={addLead} />
                  ))}
                </div>
              </div>
            )}

            {nextPageToken && displayedLeads.length > 0 && (
              <div className="p-4 border-t border-[--border-glass] flex justify-center bg-[--background]/30">
                <button
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="px-6 py-2 bg-[--secondary] hover:bg-[--secondary]/80 text-[--foreground] text-sm font-semibold rounded-xl border border-[--border-glass] transition-all flex items-center gap-2"
                >
                  {loadingMore ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ChevronDown className="w-4 h-4" />}
                  {loadingMore ? "Yükleniyor..." : "Daha Fazla Yükle"}
                </button>
              </div>
            )}
          </GlassCard>
        )
      )}

      {/* Empty / initial state */}
      {!searched && !loading && viewMode !== "bookmarked" && (
        <GlassCard className="py-16 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[--primary]/10 flex items-center justify-center">
            <Search className="w-8 h-8 text-[--primary]/60" />
          </div>
          <h3 className="font-semibold text-[--foreground]">Aramaya Hazır</h3>
          <p className="text-sm text-[--foreground]/50 max-w-xs">
            Yüksek dijital fırsat skoruna sahip potansiyel müşterileri bulmak için yukarıya konum ve sektör girin.
          </p>
        </GlassCard>
      )}

      {/* Bookmarked Empty State */}
      {viewMode === "bookmarked" && crmLeads.length === 0 && (
        <GlassCard className="py-16 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-[--primary]/10 flex items-center justify-center">
            <Bookmark className="w-8 h-8 text-[--primary]/60" />
          </div>
          <h3 className="font-semibold text-[--foreground]">Henüz Bekleyen Müşteri Yok</h3>
          <p className="text-sm text-[--foreground]/50 max-w-xs">
            Arama sonuçlarından ilgilendiğiniz müşterileri "Beklemeye Al" butonuna tıklayarak buraya ekleyebilirsiniz.
          </p>
        </GlassCard>
      )}

      {/* Webhook Info Card */}
      <GlassCard className="border-[--primary]/20">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-[--primary]/10 flex items-center justify-center shrink-0 mt-0.5">
            <Wifi className="w-5 h-5 text-[--primary]" />
          </div>
          <div className="space-y-2 flex-1">
            <h3 className="font-semibold text-[--foreground]">Webhook Integration</h3>
            <p className="text-sm text-[--foreground]/60">
              Use the endpoints below to connect Make.com, Zapier, or any custom scraper directly to this dashboard.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
              <div className="bg-[--background]/50 rounded-lg border border-[--border-glass] p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20">POST</span>
                  <span className="text-xs font-medium text-[--foreground]">Push Leads</span>
                </div>
                <code className="text-xs text-[--foreground]/60 break-all">/api/webhooks/leads</code>
                <p className="text-xs text-[--foreground]/40 mt-1">Send scraped leads from Make.com / Zapier</p>
              </div>
              <div className="bg-[--background]/50 rounded-lg border border-[--border-glass] p-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">GET</span>
                  <span className="text-xs font-medium text-[--foreground]">Pull Leads</span>
                </div>
                <code className="text-xs text-[--foreground]/60 break-all">/api/webhooks/leads?limit=50</code>
                <p className="text-xs text-[--foreground]/40 mt-1">Fetch accumulated webhook leads</p>
              </div>
            </div>
            <p className="text-xs text-[--foreground]/40 mt-2">
              Add <code className="bg-[--secondary] px-1 rounded">x-webhook-secret</code> header and set <code className="bg-[--secondary] px-1 rounded">WEBHOOK_SECRET</code> env var to secure the endpoint.
            </p>
          </div>
        </div>
      </GlassCard>

      {/* Pitch Modal */}
      {pitchLead && <PitchModal lead={pitchLead} onClose={() => setPitchLead(null)} />}

      {/* Upgrade Guard Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[--background]/80 backdrop-blur-sm" onClick={() => setShowUpgradeModal(false)} />
          <div className="relative z-10 w-full max-w-sm glass-panel rounded-2xl shadow-2xl p-6 text-center">
            <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-orange-400" />
            </div>
            <h2 className="text-lg font-bold text-[--foreground] mb-2">Tarama Krediniz Bitti</h2>
            <p className="text-sm text-[--foreground]/70 mb-6">
              Aylık 20 ücretsiz harita tarama hakkınızı tükettiniz. Ayda 500 arama yapmak ve daha fazla müşteri bulmak için Pro Plana yükseltin.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowUpgradeModal(false)} className="flex-1 py-2 rounded-xl text-sm font-medium border border-[--border-glass] text-[--foreground]/70 hover:bg-[--secondary]">
                İptal
              </button>
              <Link href="/dashboard/pricing" className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 text-center">
                Yükselt
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
