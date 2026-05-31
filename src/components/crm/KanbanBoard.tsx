"use client"

import React, { useMemo, useState } from "react"
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { useCRM } from "@/contexts/CRMContext"
import { useMarketplace } from "@/contexts/MarketplaceContext"
import type { Lead } from "@/types/leads"
import { LeadDetailsModal } from "./LeadDetailsModal"
import { ExternalLink, Star, Briefcase, MessageSquare, AlertCircle, Phone, ArrowRight, Store, Send, Eye, GripVertical, MoreVertical, X, Ghost, CheckCircle2, FolderDown, MessageCircle, Camera, Search, Mail, Loader2, PhoneCall, MapPin, LayoutList, Map as MapIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import JSZip from "jszip"
import { RoutePlannerMap } from "./RoutePlannerMap"

// ─── Column Definition ────────────────────────────────────────────────────────

const COLUMNS = [
  { id: "lead_found", title: "Yeni Müşteri", color: "bg-blue-500/10 border-blue-500/20 text-blue-400" },
  { id: "pitch_sent", title: "Sunum Gönderildi", color: "bg-purple-500/10 border-purple-500/20 text-purple-400" },
  { id: "meeting_booked", title: "Toplantı Ayarlandı", color: "bg-amber-500/10 border-amber-500/20 text-amber-400" },
  { id: "sale_closed", title: "Satış Kapandı", color: "bg-green-500/10 border-green-500/20 text-green-400" },
] as const

// ─── Sortable Card Component ──────────────────────────────────────────────────

function KanbanCard({ lead, isOverlay = false, onSendToMarketplace, setSelectedLead }: { lead: Lead; isOverlay?: boolean; onSendToMarketplace?: (l: Lead) => void; setSelectedLead: (l: Lead) => void }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id, data: { type: "Lead", lead } })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const { updateLead } = useCRM()
  const [copied, setCopied] = useState(false)
  const [isExtractingEmail, setIsExtractingEmail] = useState(false)
  
  // Mobile Detection
  const isMobile = React.useMemo(() => {
    if (!lead.phone) return false
    // Match basic Turkish mobile patterns: +905xx, 05xx, 5xx with spaces
    const cleanNum = lead.phone.replace(/[\s-]/g, "")
    return /^(?:\+90|0)?5\d{9}$/.test(cleanNum)
  }, [lead.phone])

  const waNumber = React.useMemo(() => {
    if (!isMobile || !lead.phone) return ""
    const cleanNum = lead.phone.replace(/\D/g, "")
    if (cleanNum.startsWith("05")) return "90" + cleanNum.substring(1)
    if (cleanNum.startsWith("5")) return "90" + cleanNum
    return cleanNum // already starts with 90
  }, [isMobile, lead.phone])

  const plainPitchText = React.useMemo(() => {
    if (!lead.savedPitchHtml) return ""
    return lead.savedPitchHtml.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  }, [lead.savedPitchHtml])

  const igSearchUrl = `https://www.google.com/search?q=site:instagram.com+${encodeURIComponent(lead.name + " " + lead.location)}`

  const handleExtractEmail = async (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsExtractingEmail(true)
    // Simulate scraping delay
    await new Promise(r => setTimeout(r, 2000))
    updateLead(lead.id, { 
      extractedEmail: `iletisim@${lead.name.toLowerCase().replace(/[^a-z]/g, "")}.com` 
    })
    setIsExtractingEmail(false)
  }

  const isGhosted = React.useMemo(() => {
    if (lead.status !== "pitch_sent" || !lead.pitchSentAt) return false
    
    const pitchDate = new Date(lead.pitchSentAt)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - pitchDate.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    return diffDays >= 3
  }, [lead.status, lead.pitchSentAt])

  const handlePing = (e: React.MouseEvent) => {
    e.stopPropagation()
    const text = `Hi, did you get a chance to review the scenario I sent over for ${lead.name}? Happy to jump on a quick call if you have any questions. - Alex`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrepareWorkspace = async (e: React.MouseEvent) => {
    e.stopPropagation()
    
    // Simulate detecting brand colors (e.g. from Google Places image)
    const mockBrandColors = ["#FF5733", "#333333", "#F4F4F4"]
    const mockLogoUrl = "https://via.placeholder.com/500x500.png?text=Logo"
    
    const projectMeta = {
      businessName: lead.name,
      location: lead.location,
      sector: lead.sector,
      brandColorsHex: mockBrandColors,
      logoUrl: mockLogoUrl,
      approvedScript: lead.savedPitchHtml || "No script saved.",
      exportDate: new Date().toISOString()
    }

    const zip = new JSZip()
    
    // Create folders
    const rootFolder = zip.folder(`${lead.name.replace(/[^a-zA-Z0-9]/g, "_")}_Workspace`)
    if (!rootFolder) return
    
    // Add meta JSON (used by Adobe Premiere / After Effects scripts)
    rootFolder.file("project_meta.json", JSON.stringify(projectMeta, null, 2))
    
    // Create bin structure
    rootFolder.folder("01_Footage")
    rootFolder.folder("02_Audio")
    const assetsFolder = rootFolder.folder("03_Assets")
    rootFolder.folder("04_Exports")
    
    // Mock downloading a logo and adding it to the ZIP
    try {
      const imgData = await fetch(mockLogoUrl).then(res => res.blob())
      assetsFolder?.file("logo.png", imgData)
    } catch (err) {
      console.warn("Failed to fetch mock logo for zip", err)
    }

    const content = await zip.generateAsync({ type: "blob" })
    
    // Trigger download
    const link = document.createElement("a")
    link.href = URL.createObjectURL(content)
    link.download = `${lead.name.replace(/\s+/g, "_")}_Workspace.zip`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => setSelectedLead(lead)}
      className={cn(
        "relative p-4 rounded-xl border border-[--border-glass] bg-[--card-glass] shadow-sm flex flex-col gap-2 group cursor-pointer",
        isDragging && "opacity-30",
        isOverlay && "opacity-100 shadow-xl cursor-grabbing rotate-2 scale-105 bg-[--secondary]"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="font-semibold text-sm text-[--foreground] leading-tight flex-1">
          {lead.name}
        </div>
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab hover:bg-[--secondary]/50 p-1 rounded transition-colors -mr-2 -mt-2"
        >
          <GripVertical className="w-4 h-4 text-[--foreground]/40" />
        </div>
      </div>
      
      <div className="text-xs text-[--foreground]/60 truncate">{lead.sector}</div>
      
      <div className="flex items-center gap-1 mt-1 flex-wrap">
        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[--primary]/10 text-[--primary] border border-[--primary]/20">
          Skor: {lead.weaknessScore}
        </span>
        {lead.emailSentAt && !lead.emailOpenedAt && (
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 gap-1">
            <Send className="w-2.5 h-2.5" /> Gönderildi
          </span>
        )}
        {lead.emailOpenedAt && (
          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-green-500/10 text-green-400 border border-green-500/20 gap-1">
            <Eye className="w-2.5 h-2.5" /> Okundu
          </span>
        )}
        {lead.digitalWeaknesses.map(w => (
          <span key={w} className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" title={w} />
        ))}
      </div>

      {/* Prominent Contact Info Block */}
      <div className="mt-3 p-3 bg-[--background]/80 border border-[--border-glass] rounded-lg flex flex-col gap-2">
        
        {/* Full Address */}
        <div className="flex items-start gap-2 pb-2 mb-1 border-b border-[--border-glass]/50">
          {lead.googleMapsUrl ? (
            <a 
              href={lead.googleMapsUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="mt-0.5 shrink-0 hover:scale-110 transition-transform"
              title="Haritada Aç"
            >
              <MapPin className="w-4 h-4 text-red-500" />
            </a>
          ) : (
            <MapPin className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 flex flex-col items-start">
            <span className="text-xs font-medium text-[--foreground] leading-tight">
              {lead.address || <span className="text-[--foreground]/30 italic">Adres bulunamadı</span>}
            </span>
            {lead.googleMapsUrl && (
              <a 
                href={lead.googleMapsUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                className="text-[10px] text-blue-400 hover:text-blue-500 font-semibold mt-1 flex items-center gap-1 transition-colors"
              >
                Haritada Aç <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-[--foreground]/50 shrink-0" />
          <span className="text-sm font-medium text-[--foreground] tracking-wide font-mono">
            {lead.phone || <span className="text-[--foreground]/30 italic text-xs">Bulunamadı</span>}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-pink-500/70 shrink-0" />
          <span className="text-sm font-medium text-[--foreground]">
            {lead.instagramUrl || <span className="text-[--foreground]/30 italic text-xs">Bulunamadı</span>}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-blue-500/70 shrink-0" />
          <span className="text-sm font-medium text-[--foreground] truncate">
            {lead.extractedEmail || lead.contactEmail || <span className="text-[--foreground]/30 italic text-xs">Bulunamadı</span>}
          </span>
        </div>
      </div>

      {isGhosted && (
        <div className="mt-2 p-2 rounded-lg bg-orange-500/10 border border-orange-500/20 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-orange-500 text-xs font-semibold">
            <Ghost className="w-3.5 h-3.5" />
            Cevap Yok (3+ Gün)
          </div>
          <button 
            onClick={handlePing}
            className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-md bg-orange-500/20 hover:bg-orange-500 hover:text-white transition-colors text-xs font-medium text-orange-600"
          >
            {copied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
            {copied ? "Kopyalandı!" : "Hızlı Hatırlatma"}
          </button>
        </div>
      )}

      {lead.status === "sale_closed" && (
        <div className="mt-2 pt-2 border-t border-[--border-glass]">
          <button 
            onClick={handlePrepareWorkspace}
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white transition-all text-xs font-bold shadow-lg shadow-blue-500/20"
          >
            <FolderDown className="w-4 h-4" />
            Çalışma Alanını Hazırla
          </button>
        </div>
      )}

      {!isOverlay && onSendToMarketplace && (
        <div className="absolute top-2 right-8 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.stopPropagation(); onSendToMarketplace(lead); }}
            title="Pazar Yerine Gönder"
            className="p-1.5 rounded-lg bg-[--secondary]/80 hover:bg-[--primary] hover:text-white text-[--foreground]/60 transition-colors"
          >
            <Store className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick Action Bar */}
      <div className="mt-1 flex items-center gap-1.5 pt-2 border-t border-[--border-glass] overflow-x-auto pb-1 hide-scrollbar">
        {/* WhatsApp or Phone */}
        {lead.phone && isMobile ? (
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(plainPitchText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            title="WhatsApp ile Sunum Gönder"
            className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium text-xs shadow-md shadow-green-500/20 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
          </a>
        ) : lead.phone ? (
          <a
            href={`tel:${lead.phone.replace(/\D/g, "")}`}
            onClick={e => e.stopPropagation()}
            className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[--secondary] hover:bg-[--secondary]/80 text-[--foreground] font-medium text-xs transition-colors"
          >
            <PhoneCall className="w-3 h-3" /> Ara
          </a>
        ) : null}

        {/* Instagram Detective */}
        {!lead.website && (
          <a
            href={igSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[--border-glass] hover:border-pink-500/50 hover:bg-pink-500/10 text-[--foreground]/70 hover:text-pink-500 font-medium text-xs transition-colors"
          >
            <Camera className="w-3.5 h-3.5" /> Bul
          </a>
        )}

        {/* Email Scraper */}
        {lead.extractedEmail || lead.contactEmail ? (
          <button
            onClick={e => { e.stopPropagation(); setSelectedLead(lead); }}
            className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium text-xs shadow-md shadow-blue-500/20 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" /> E-posta Gönder
          </button>
        ) : (
          <button
            onClick={handleExtractEmail}
            disabled={isExtractingEmail}
            className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-[--border-glass] hover:border-blue-500/50 hover:bg-blue-500/10 text-[--foreground]/70 hover:text-blue-500 font-medium text-xs transition-colors disabled:opacity-50"
          >
            {isExtractingEmail ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            {isExtractingEmail ? "Taranıyor..." : "E-posta Bul"}
          </button>
        )}
      </div>

    </div>
  )
}

// ─── Column Component ─────────────────────────────────────────────────────────

function KanbanColumn({
  column,
  leads,
  onSendToMarketplace,
  setSelectedLead,
}: {
  column: typeof COLUMNS[number]
  leads: Lead[]
  onSendToMarketplace: (l: Lead) => void
  setSelectedLead: (l: Lead) => void
}) {
  const { setNodeRef } = useSortable({
    id: column.id,
    data: { type: "Column", column },
  })

  return (
    <div className="flex flex-col h-full bg-[--background]/40 rounded-2xl border border-[--border-glass] overflow-hidden">
      <div className="px-4 py-3 border-b border-[--border-glass] bg-[--card-glass] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn("w-2 h-2 rounded-full", column.color.split(" ")[0].replace("bg-", "bg-").replace("/10", ""))} />
          <h3 className="font-semibold text-sm text-[--foreground]">{column.title}</h3>
        </div>
        <span className="text-xs font-medium text-[--foreground]/50 bg-[--secondary] px-2 py-0.5 rounded-full">
          {leads.length}
        </span>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 p-3 space-y-3 overflow-y-auto min-h-[150px]"
      >
        <SortableContext items={leads.map(l => l.id)}>
          {leads.map((lead) => (
            <KanbanCard key={lead.id} lead={lead} onSendToMarketplace={onSendToMarketplace} setSelectedLead={setSelectedLead} />
          ))}
        </SortableContext>
      </div>
    </div>
  )
}

// ─── Main Board ───────────────────────────────────────────────────────────────

export function KanbanBoard() {
  const { leads, updateLeadStatus, removeLead } = useCRM()
  const { listLead } = useMarketplace()
  const [activeLead, setActiveLead] = useState<Lead | null>(null)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [viewMode, setViewMode] = useState<"kanban" | "map">("kanban")
  
  // Marketplace Modal State
  const [marketLead, setMarketLead] = useState<Lead | null>(null)
  const [commission, setCommission] = useState(20)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const onDragStart = (event: DragStartEvent) => {
    const { active } = event
    if (active.data.current?.type === "Lead") {
      setActiveLead(active.data.current.lead)
    }
  }

  const onDragEnd = (event: DragEndEvent) => {
    setActiveLead(null)
    const { active, over } = event
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string

    if (activeId === overId) return

    const isActiveLead = active.data.current?.type === "Lead"
    const isOverColumn = over.data.current?.type === "Column"
    const isOverLead = over.data.current?.type === "Lead"

    if (!isActiveLead) return

    // Dropping a lead over a column
    if (isOverColumn) {
      updateLeadStatus(activeId, overId as Lead["status"])
    }

    // Dropping a lead over another lead (reordering within/across column)
    if (isOverLead) {
      const overLead = over.data.current?.lead as Lead
      if (overLead.status !== active.data.current?.lead.status) {
        // Just move to that column
        updateLeadStatus(activeId, overLead.status)
      }
    }
  }

  // Pre-filter leads by column for rendering
  const columnsData = useMemo(() => {
    return COLUMNS.map(col => ({
      ...col,
      leads: leads.filter(l => l.status === col.id),
    }))
  }, [leads])

  const handleListToMarketplace = () => {
    if (!marketLead) return
    listLead(marketLead, commission)
    removeLead(marketLead.id)
    setMarketLead(null)
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-[--foreground]">Saha Operasyonları & CRM</h2>
            <p className="text-sm text-[--foreground]/60">Müşterileri sürükle-bırak ile yönetin veya toplantı rotalarını haritada planlayın.</p>
          </div>
          <div className="flex items-center bg-[--secondary]/50 border border-[--border-glass] rounded-lg p-1">
            <button
              onClick={() => setViewMode("kanban")}
              className={cn("flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors text-sm font-medium", viewMode === "kanban" ? "bg-[--card] shadow-sm text-[--foreground]" : "text-[--foreground]/50 hover:text-[--foreground]")}
            >
              <LayoutList className="w-4 h-4" /> Kanban
            </button>
            <button
              onClick={() => setViewMode("map")}
              className={cn("flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors text-sm font-medium", viewMode === "map" ? "bg-[--card] shadow-sm text-[--foreground]" : "text-[--foreground]/50 hover:text-[--foreground]")}
            >
              <MapIcon className="w-4 h-4" /> Harita Rota
            </button>
          </div>
        </div>

        {viewMode === "kanban" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-[calc(100vh-220px)] min-h-[600px]">
            <SortableContext items={COLUMNS.map(c => c.id)}>
              {columnsData.map((col) => (
                <KanbanColumn key={col.id} column={col} leads={col.leads} onSendToMarketplace={setMarketLead} setSelectedLead={setSelectedLead} />
              ))}
            </SortableContext>
          </div>
        ) : (
          <div className="h-[calc(100vh-220px)] min-h-[600px]">
            <RoutePlannerMap leads={leads.filter(l => l.status === "meeting_booked")} />
          </div>
        )}

        <DragOverlay>
          {activeLead ? <KanbanCard lead={activeLead} isOverlay setSelectedLead={() => {}} /> : null}
        </DragOverlay>
      </DndContext>

      {/* Detail Modal */}
      {selectedLead && (
        <LeadDetailsModal 
          lead={selectedLead}
          onClose={() => setSelectedLead(null)}
        />
      )}

      {/* Send to Marketplace Modal */}
      {marketLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[--background]/80 backdrop-blur-sm" onClick={() => setMarketLead(null)} />
          <div className="relative z-10 w-full max-w-sm glass-panel rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-base text-[--foreground] flex items-center gap-2">
                <Store className="w-4 h-4 text-purple-500" />
                Pazar Yerinde Listele
              </h2>
              <button onClick={() => setMarketLead(null)} className="text-[--foreground]/50 hover:text-[--foreground]">
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-sm text-[--foreground]/70 mb-4">
              Komisyon oranınızı belirleyin. Başka bir kullanıcı bu satışı kapatırsa, size bu yüzdede komisyon ödemek zorundadır.
            </p>

            <div className="space-y-2 mb-6">
              <label className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/50">Komisyon Oranı (%)</label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="5"
                  value={commission}
                  onChange={e => setCommission(Number(e.target.value))}
                  className="flex-1 accent-purple-500"
                />
                <span className="font-bold text-purple-400 w-12 text-right">{commission}%</span>
              </div>
            </div>

            <button
              onClick={handleListToMarketplace}
              className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-purple-500/25 transition-all"
            >
              %{commission} Komisyonla Listele
            </button>
          </div>
        </div>
      )}
    </>
  )
}

