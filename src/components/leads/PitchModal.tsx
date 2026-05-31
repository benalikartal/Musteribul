"use client"

import * as React from "react"
import {
  X,
  Sparkles,
  Mail,
  Film,
  Copy,
  Check,
  RefreshCw,
  WandSparkles,
  FileText,
  Download,
  Save,
  MessageCircle,
  Camera,
  Send
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Lead } from "@/types/leads"
import type { PitchMode } from "@/app/api/leads/pitch/route"
import { useSettings } from "@/contexts/SettingsContext"
import { useBilling } from "@/contexts/BillingContext"
import { useCRM } from "@/contexts/CRMContext"
import { generatePhoneMockup } from "@/lib/mockupGenerator"
import Link from "next/link"

// ─── Types ────────────────────────────────────────────────────────────────────

interface PitchModalProps {
  lead: Lead
  onClose: () => void
}

// ─── Minimal rich text editor ─────────────────────────────────────────────────
// Uses contentEditable for real editing, with toolbar for basic formatting.

interface RichEditorProps {
  value: string
  onChange: (val: string) => void
  streaming: boolean
}

function RichEditor({ value, onChange, streaming }: RichEditorProps) {
  const editorRef = React.useRef<HTMLDivElement>(null)
  const isUserEditing = React.useRef(false)

  // Push streaming text into the editor without clobbering user cursor
  React.useEffect(() => {
    if (streaming && editorRef.current && !isUserEditing.current) {
      editorRef.current.innerText = value
      // Auto-scroll to bottom during stream
      editorRef.current.scrollTop = editorRef.current.scrollHeight
    }
  }, [value, streaming])

  // After stream ends, do one final sync
  React.useEffect(() => {
    if (!streaming && editorRef.current) {
      // Only sync if editor content differs (avoid cursor jump on user edits)
      if (editorRef.current.innerText !== value) {
        editorRef.current.innerText = value
      }
    }
  }, [streaming, value])

  const execCmd = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val)
    editorRef.current?.focus()
  }

  return (
    <div className="flex flex-col border border-[--border-glass] rounded-xl overflow-hidden bg-[--background]/50">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 border-b border-[--border-glass] bg-[--secondary]/40 flex-wrap">
        {[
          { cmd: "bold", label: "B", cls: "font-bold" },
          { cmd: "italic", label: "I", cls: "italic" },
          { cmd: "underline", label: "U", cls: "underline" },
        ].map(({ cmd, label, cls }) => (
          <button
            key={cmd}
            onMouseDown={e => { e.preventDefault(); execCmd(cmd) }}
            className={cn(
              "w-7 h-7 rounded text-sm text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground] transition-colors",
              cls
            )}
            title={cmd.charAt(0).toUpperCase() + cmd.slice(1)}
          >
            {label}
          </button>
        ))}
        <div className="w-px h-4 bg-[--border-glass] mx-1" />
        <button
          onMouseDown={e => { e.preventDefault(); execCmd("formatBlock", "p") }}
          className="px-2 h-7 rounded text-xs text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground] transition-colors"
        >
          ¶ Normal
        </button>
        <button
          onMouseDown={e => { e.preventDefault(); execCmd("formatBlock", "h2") }}
          className="px-2 h-7 rounded text-xs font-bold text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground] transition-colors"
        >
          H
        </button>
        <button
          onMouseDown={e => { e.preventDefault(); execCmd("insertUnorderedList") }}
          className="px-2 h-7 rounded text-xs text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground] transition-colors"
        >
          • List
        </button>
      </div>

      {/* Editor area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onFocus={() => { isUserEditing.current = true }}
        onBlur={() => {
          isUserEditing.current = false
          onChange(editorRef.current?.innerText ?? "")
        }}
        onInput={() => {
          onChange(editorRef.current?.innerText ?? "")
        }}
        className={cn(
          "min-h-[320px] max-h-[420px] overflow-y-auto p-4 text-sm text-[--foreground] leading-relaxed whitespace-pre-wrap focus:outline-none",
          "[&_h2]:text-lg [&_h2]:font-bold [&_h2]:mb-2 [&_h2]:mt-3",
          "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1",
          "[&_strong]:font-semibold [&_em]:italic [&_u]:underline",
          streaming && "cursor-default"
        )}
        style={{ caretColor: "var(--primary)" }}
      />

      {streaming && (
        <div className="flex items-center gap-2 px-4 py-2 border-t border-[--border-glass] bg-[--primary]/5">
          <span className="flex gap-0.5">
            {[0, 1, 2].map(i => (
              <span
                key={i}
                className="w-1 h-1 rounded-full bg-[--primary] animate-bounce"
                style={{ animationDelay: `${i * 120}ms` }}
              />
            ))}
          </span>
          <span className="text-xs text-[--primary]/80 font-medium">Gemini yazıyor…</span>
        </div>
      )}
    </div>
  )
}

// ─── Mode selector card ───────────────────────────────────────────────────────

function ModeCard({
  mode,
  selected,
  onSelect,
}: {
  mode: PitchMode
  selected: boolean
  onSelect: () => void
}) {
  const config = {
    sales_message: {
      icon: Mail,
      title: "Satış Mesajı",
      subtitle: "Dönüşüm sağlayan soğuk e-posta",
      description: "İşletmenin dijital eksiklikleri nedeniyle kaybettiği geliri vurgulayan kısa, ikna edici bir e-posta.",
      color: "from-blue-500/20 to-blue-600/10 border-blue-500/30",
      iconColor: "text-blue-400",
      selectedBorder: "border-blue-500/60 ring-1 ring-blue-500/30",
    },
    scenario_presentation: {
      icon: Film,
      title: "Senaryo Sunumu",
      subtitle: "Sinematik video senaryo konsepti",
      description: "Hikaye odaklı, psikolojik video senaryosu — jargon yok, reklam ağzı yok. Saf insan hikayesi.",
      color: "from-purple-500/20 to-purple-600/10 border-purple-500/30",
      iconColor: "text-purple-400",
      selectedBorder: "border-purple-500/60 ring-1 ring-purple-500/30",
    },
  }

  const cfg = config[mode]
  const Icon = cfg.icon

  return (
    <button
      onClick={onSelect}
      className={cn(
        "relative w-full text-left p-4 rounded-xl border transition-all duration-200 bg-gradient-to-br",
        cfg.color,
        selected ? cfg.selectedBorder : "hover:border-[--border-glass]/80"
      )}
    >
      {selected && (
        <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[--primary] flex items-center justify-center">
          <Check className="w-3 h-3 text-white" />
        </div>
      )}
      <div className={cn("w-9 h-9 rounded-lg bg-[--background]/50 flex items-center justify-center mb-3", cfg.iconColor)}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="font-semibold text-sm text-[--foreground]">{cfg.title}</div>
      <div className="text-xs text-[--foreground]/50 mt-0.5 mb-2">{cfg.subtitle}</div>
      <div className="text-xs text-[--foreground]/70 leading-relaxed">{cfg.description}</div>
    </button>
  )
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

export function PitchModal({ lead, onClose }: PitchModalProps) {
  const [mode, setMode] = React.useState<PitchMode>("sales_message")
  const [step, setStep] = React.useState<"select" | "generating" | "result" | "upgrade">("select")
  const [content, setContent] = React.useState("")
  const [streaming, setStreaming] = React.useState(false)
  const [copied, setCopied] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [exporting, setExporting] = React.useState(false)
  const [mockupDataUrl, setMockupDataUrl] = React.useState<string | null>(null)
  const [isGeneratingMockup, setIsGeneratingMockup] = React.useState(false)
  
  const abortRef = React.useRef<AbortController | null>(null)
  const { agencyName, agencyLogo, brandColor, portfolioLinks } = useSettings()
  const { deductPitchCredit, plan } = useBilling()
  const { updateLead } = useCRM()

  // Close on Escape
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [onClose])

  const generate = React.useCallback(async (format: "email" | "whatsapp" | "ig" = "email") => {
    // Billing Check
    if (plan === "free") {
      const hasCredit = deductPitchCredit()
      if (!hasCredit) {
        setStep("upgrade")
        return
      }
    }

    abortRef.current?.abort()
    abortRef.current = new AbortController()

    setStep("generating")
    setContent("")
    setError(null)
    setStreaming(true)
    setMockupDataUrl(null)
    setIsGeneratingMockup(true)

    // Fire Mockup generation in parallel
    generatePhoneMockup(lead.googleMapsUrl || "https://google.com", lead.name)
      .then(url => setMockupDataUrl(url))
      .catch(err => console.error("Mockup generation failed", err))
      .finally(() => setIsGeneratingMockup(false))

    try {
      const matchAsset = portfolioLinks.find(
        (link) => link.sector.toLowerCase() === lead.sector.toLowerCase()
      )
      const portfolioLink = matchAsset ? matchAsset.url : null

      const res = await fetch("/api/leads/pitch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lead, mode, format, portfolioLink }),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Unknown error" }))
        throw new Error(errData.error ?? `HTTP ${res.status}`)
      }

      const reader = res.body?.getReader()
      if (!reader) throw new Error("No response stream")

      const decoder = new TextDecoder()
      let accumulated = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        accumulated += decoder.decode(value, { stream: true })
        setContent(accumulated)
      }

      setStep("result")
    } catch (err) {
      if ((err as Error).name === "AbortError") return
      setError(err instanceof Error ? err.message : "Generation failed")
      setStep("select")
    } finally {
      setStreaming(false)
    }
  }, [lead, mode])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRegenerate = () => {
    setStep("select")
    setContent("")
  }

  const [markedSent, setMarkedSent] = React.useState(false)

  const handleExportPDF = async () => {
    setExporting(true)
    try {
      const html2pdf = (await import("html2pdf.js")).default

      const element = document.createElement("div")
      
      // Determine layout based on whether we have a mockup
      const layoutHtml = mockupDataUrl 
        ? `
          <div style="display: flex; gap: 40px; align-items: flex-start;">
            <div style="flex: 1; line-height: 1.6; font-size: 14px;">
              ${content}
            </div>
            <div style="width: 250px; flex-shrink: 0;">
              <img src="${mockupDataUrl}" style="width: 100%; border-radius: 20px; box-shadow: 0 20px 40px rgba(0,0,0,0.1);" />
            </div>
          </div>
        `
        : `
          <div style="line-height: 1.6; font-size: 14px;">
            ${content}
          </div>
        `

      element.innerHTML = `
        <div style="font-family: 'Inter', Arial, Helvetica, sans-serif; padding: 40px; color: #1a1a1a;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid ${brandColor}; padding-bottom: 20px; margin-bottom: 30px;">
            ${agencyLogo ? `<img src="${agencyLogo}" alt="Logo" style="max-height: 50px;" />` : `<h1 style="margin: 0; font-size: 24px; font-weight: bold; color: ${brandColor};">${agencyName}</h1>`}
            <div style="text-align: right; color: #666; font-size: 12px;">
              <div>Hazırlanan kişi: <strong>${lead.name}</strong></div>
              <div>Tarih: ${new Date().toLocaleDateString("tr-TR")}</div>
            </div>
          </div>
          
          ${layoutHtml}

          <div style="margin-top: 50px; padding-top: 20px; border-top: 1px solid #eaeaea; text-align: center; color: #999; font-size: 10px;">
            Gizli & Özel Mülkiyet • ${agencyName}
          </div>
        </div>
      `

      const opt = {
        margin: 0,
        filename: `${lead.name.replace(/\s+/g, '_')}_Pitch.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' as const }
      }

      await html2pdf().set(opt).from(element).save()
    } catch (err) {
      console.error("PDF Export failed", err)
    } finally {
      setExporting(false)
    }
  }

  const handleSaveToCRM = () => {
    const mockEmail = lead.contactEmail || `contact@${lead.name.replace(/[^a-zA-Z]/g, "").toLowerCase()}.com`
    updateLead(lead.id, { 
      savedPitchHtml: content,
      contactEmail: mockEmail
    })
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleMarkAsSent = () => {
    const mockEmail = lead.contactEmail || `contact@${lead.name.replace(/[^a-zA-Z]/g, "").toLowerCase()}.com`
    updateLead(lead.id, { 
      savedPitchHtml: content,
      contactEmail: mockEmail,
      status: "pitch_sent",
      emailSentAt: new Date().toISOString()
    })
    setMarkedSent(true)
    setTimeout(() => setMarkedSent(false), 2000)
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Blurred backdrop */}
      <div className="absolute inset-0 bg-[--background]/80 backdrop-blur-xl" />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl max-h-[90vh] flex flex-col glass-panel rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[--border-glass] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[--primary]/30 to-purple-500/20 flex items-center justify-center">
              <WandSparkles className="w-5 h-5 text-[--primary]" />
            </div>
            <div>
              <h2 className="font-bold text-base text-[--foreground] leading-tight">Sunum Oluştur</h2>
              <p className="text-xs text-[--foreground]/50 leading-tight">{lead.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[--foreground]/50 hover:text-[--foreground] hover:bg-[--secondary] transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto">

          {/* Step 1: Mode selection */}
          {step === "select" && (
            <div className="p-6 space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-[--foreground] mb-1">Sunum türünü seçin</h3>
                <p className="text-xs text-[--foreground]/50">Gemini, {lead.name} işletmesinin dijital profiline göre kişiselleştirilmiş bir sunum oluşturacak.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ModeCard mode="sales_message" selected={mode === "sales_message"} onSelect={() => setMode("sales_message")} />
                <ModeCard mode="scenario_presentation" selected={mode === "scenario_presentation"} onSelect={() => setMode("scenario_presentation")} />
              </div>

              {/* Lead context preview */}
              <div className="bg-[--background]/50 rounded-xl border border-[--border-glass] p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/40 mb-2">İşletme Profili</div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
                  <div><span className="text-[--foreground]/50">İşletme: </span><span className="font-medium text-[--foreground]">{lead.name}</span></div>
                  <div><span className="text-[--foreground]/50">Konum: </span><span className="font-medium text-[--foreground]">{lead.location}</span></div>
                  <div><span className="text-[--foreground]/50">Sektör: </span><span className="font-medium text-[--foreground]">{lead.sector}</span></div>
                  <div><span className="text-[--foreground]/50">Yorumlar: </span><span className="font-medium text-[--foreground]">{lead.reviewCount}</span></div>
                  <div className="col-span-2"><span className="text-[--foreground]/50">Eksikler: </span><span className="font-medium text-red-400">{lead.digitalWeaknesses.join(", ") || "—"}</span></div>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Generating */}
          {step === "generating" && (
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-4 h-4 text-[--primary] animate-pulse" />
                <span className="text-sm font-medium text-[--foreground]">
                  {mode === "sales_message" ? "Satış e-postası yazılıyor…" : "Sinematik senaryo oluşturuluyor…"}
                </span>
              </div>
              <RichEditor value={content} onChange={setContent} streaming={streaming} />
            </div>
          )}

          {/* Step 3: Result */}
          {step === "result" && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-sm font-semibold text-[--foreground]">
                    {mode === "sales_message" ? "Satış Mesajı" : "Senaryo"} — Hazır
                  </span>
                </div>
                <span className="text-xs text-[--foreground]/40">
                  Gemini ile oluşturuldu · {lead.name}
                </span>
              </div>
              
              <div className="flex flex-col md:flex-row gap-6 items-start">
                {/* Text Editor */}
                <div className="flex-1 w-full min-w-0 flex flex-col">
                  <RichEditor value={content} onChange={setContent} streaming={false} />
                  
                  {/* Quick Formatters */}
                  {mode === "sales_message" && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs font-semibold text-[--foreground]/40 uppercase tracking-wider mr-2">Hızlı Format:</span>
                      <button
                        onClick={() => generate("email")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[--border-glass] text-[--foreground]/70 hover:bg-[--secondary] hover:text-[--foreground] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5" /> Email
                      </button>
                      <button
                        onClick={() => generate("whatsapp")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-green-500/20 text-green-600 bg-green-500/5 hover:bg-green-500/10 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </button>
                      <button
                        onClick={() => generate("ig")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-pink-500/20 text-pink-600 bg-pink-500/5 hover:bg-pink-500/10 transition-colors"
                      >
                        <Camera className="w-3.5 h-3.5" /> Instagram DM
                      </button>
                    </div>
                  )}
                </div>
                
                {/* Mockup Preview */}
                <div className="w-full md:w-[200px] shrink-0 flex flex-col gap-2">
                  <div className="text-xs font-semibold text-[--foreground]/60 uppercase tracking-wider">Demo Görseli</div>
                  {isGeneratingMockup ? (
                    <div className="w-full aspect-[1/2] rounded-2xl bg-[--secondary]/50 animate-pulse border border-[--border-glass] flex flex-col items-center justify-center gap-3">
                      <RefreshCw className="w-5 h-5 text-[--primary] animate-spin opacity-50" />
                      <span className="text-xs text-[--foreground]/50 font-medium">Görsel Oluşturuluyor...</span>
                    </div>
                  ) : mockupDataUrl ? (
                    <div className="relative group rounded-2xl overflow-hidden border border-[--border-glass] bg-[--background]">
                      <img src={mockupDataUrl} alt="Phone Mockup" className="w-full h-auto" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                        <span className="text-xs text-white font-medium px-3 py-1.5 bg-white/20 rounded-full border border-white/20">
                          PDF&apos;e Eklendi
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full aspect-[1/2] rounded-2xl bg-[--secondary]/50 border border-[--border-glass] border-dashed flex items-center justify-center p-4 text-center">
                      <span className="text-xs text-[--foreground]/40">Görsel oluşturulamadı</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {/* Step 4: Upgrade Guard */}
          {step === "upgrade" && (
            <div className="p-10 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mb-6">
                <WandSparkles className="w-8 h-8 text-purple-400" />
              </div>
              <h2 className="text-xl font-bold text-[--foreground] mb-3">Sunum Krediniz Bitti</h2>
              <p className="text-sm text-[--foreground]/70 max-w-sm mb-8 leading-relaxed">
                Aylık 5 ücretsiz yapay zeka sunum hakkınızı kullandınız. Sınırsız AI sunumu ve PDF dışa aktarma özelliklerini açmak için Pro Plana geçin.
              </p>
              <div className="flex gap-4">
                <button onClick={() => setStep("select")} className="px-6 py-2.5 rounded-xl text-sm font-medium border border-[--border-glass] text-[--foreground]/70 hover:bg-[--secondary]">
                  Geri
                </button>
                <Link onClick={onClose} href="/dashboard/pricing" className="px-8 py-2.5 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-purple-500/20">
                  Pro&apos;ya Yükselt
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step !== "upgrade" && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-[--border-glass] bg-[--background]/30 shrink-0">
          {step === "select" && (
            <>
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-[--foreground]/60 hover:text-[--foreground] transition-colors"
              >
                İptal
              </button>
              <button
                onClick={() => generate("email")}
                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[--primary] to-blue-400 hover:to-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                Gemini ile Oluştur
              </button>
            </>
          )}

          {step === "generating" && (
            <>
              <p className="text-xs text-[--foreground]/40">Oluşturulurken metni doğrudan düzenleyebilirsiniz.</p>
              <button
                onClick={() => { abortRef.current?.abort(); onClose() }}
                className="px-4 py-2 text-sm text-[--foreground]/60 hover:text-[--foreground] transition-colors"
              >
                İptal
              </button>
            </>
          )}

          {step === "result" && (
            <>
              <button
                onClick={handleRegenerate}
                className="flex items-center gap-2 px-4 py-2 text-sm text-[--foreground]/60 hover:text-[--foreground] border border-[--border-glass] hover:border-[--foreground]/30 rounded-lg transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Yeniden Oluştur
              </button>
              <div className="flex items-center gap-2">
                <div className="flex gap-3">
                <button
                  onClick={handleSaveToCRM}
                  className="flex items-center gap-2 px-5 py-2.5 bg-[--secondary] hover:bg-[--secondary]/80 text-[--foreground] rounded-xl text-sm font-semibold transition-colors border border-[--border-glass]"
                >
                  <Save className="w-4 h-4" /> 
                  {copied ? "Kaydedildi!" : "Sadece Kaydet"}
                </button>
                <button
                  onClick={handleMarkAsSent}
                  className="flex items-center gap-2 px-5 py-2.5 bg-green-500/10 text-green-500 hover:bg-green-500/20 rounded-xl text-sm font-semibold transition-colors border border-green-500/20"
                >
                  <Send className="w-4 h-4" /> 
                  {markedSent ? "İşaretlendi!" : "Gönderildi İşaretle"}
                </button>
                <button
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white rounded-xl text-sm font-semibold transition-colors shadow-lg shadow-blue-500/20 disabled:opacity-50"
                >
                  {exporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  PDF İndir
                </button>
              </div>
                <button
                  onClick={handleCopy}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-all",
                    copied
                      ? "bg-green-500/10 border-green-500/30 text-green-400"
                      : "border-[--border-glass] text-[--foreground]/70 hover:border-[--primary]/50 hover:text-[--primary]"
                  )}
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Kopyalandı!" : "Metni Kopyala"}
                </button>
                <button
                  onClick={() => generate("email")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[--primary] to-blue-400 hover:to-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/25 transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  Yeniden Oluştur
                </button>
              </div>
            </>
          )}
        </div>
        )}
      </div>
    </div>
  )
}
