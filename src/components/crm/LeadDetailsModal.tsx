import React, { useState } from "react"
import { useCRM } from "@/contexts/CRMContext"
import { useSettings } from "@/contexts/SettingsContext"
import type { Lead } from "@/types/leads"
import { X, Mail, CheckCircle2, RefreshCw, Send, Eye } from "lucide-react"

interface LeadDetailsModalProps {
  lead: Lead
  onClose: () => void
}

export function LeadDetailsModal({ lead, onClose }: LeadDetailsModalProps) {
  const { updateLead } = useCRM()
  const { emailProviderApiKey, fromEmailAddress } = useSettings()
  
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSendEmail = async () => {
    if (!emailProviderApiKey || !fromEmailAddress) {
      setError("Please configure your Resend API Key and From Email in Settings.")
      return
    }

    if (!lead.savedPitchHtml) {
      setError("No pitch generated. Please generate a pitch first.")
      return
    }

    setSending(true)
    setError(null)

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const res = await fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: lead.contactEmail,
          from: fromEmailAddress,
          subject: "Your Digital Presence Analysis",
          html: lead.savedPitchHtml,
          apiKey: emailProviderApiKey
        })
      })

      if (!res.ok) throw new Error("Failed to send email.")

      // Update local state to mark as sent and move to pitch_sent
      updateLead(lead.id, {
        emailSentAt: new Date().toISOString(),
        status: "pitch_sent"
      })

      // Simulate Email Open Tracking event after 8 seconds
      setTimeout(() => {
        updateLead(lead.id, {
          emailOpenedAt: new Date().toISOString()
        })
      }, 8000)

    } catch (err: any) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="absolute inset-0 bg-[--background]/80 backdrop-blur-xl" />
      <div className="relative z-10 w-full max-w-2xl bg-[--card-glass] border border-[--border-glass] rounded-2xl shadow-2xl flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[--border-glass] bg-[--background]/50 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-[--foreground]">{lead.name}</h2>
            <div className="text-sm text-[--foreground]/60 mt-1 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              {lead.contactEmail || "No email available"}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[--foreground]/50 hover:text-[--foreground] hover:bg-[--secondary] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[--secondary]/30 border border-[--border-glass]">
              <div className="text-xs uppercase tracking-wider text-[--foreground]/50 mb-1">Status</div>
              <div className="font-semibold text-[--foreground] capitalize">{lead.status.replace("_", " ")}</div>
            </div>
            <div className="p-4 rounded-xl bg-[--secondary]/30 border border-[--border-glass]">
              <div className="text-xs uppercase tracking-wider text-[--foreground]/50 mb-1">Tracking</div>
              <div className="flex flex-col gap-1">
                <span className="flex items-center gap-1.5 text-xs text-[--foreground]/80">
                  <Send className="w-3.5 h-3.5 text-blue-400" />
                  Sent: {lead.emailSentAt ? new Date(lead.emailSentAt).toLocaleTimeString() : "Pending"}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-[--foreground]/80">
                  <Eye className="w-3.5 h-3.5 text-green-400" />
                  Opened: {lead.emailOpenedAt ? new Date(lead.emailOpenedAt).toLocaleTimeString() : "Pending"}
                </span>
              </div>
            </div>
          </div>

          {/* Storefront Preview (Golden Trick) */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[--foreground]">Dış Cephe Görünümü (Storefront Preview)</h3>
            <div className="relative w-full h-48 rounded-xl overflow-hidden border border-[--border-glass] bg-[--secondary]/50 group">
              <img 
                src={`https://picsum.photos/seed/${lead.id}/800/400`} 
                alt="Storefront placeholder" 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <div className="text-white text-xs font-medium bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 shadow-lg">
                  Google Street View API (Simulated)
                </div>
                {lead.googleMapsUrl && (
                  <a 
                    href={lead.googleMapsUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-white text-xs font-semibold bg-blue-500 hover:bg-blue-600 px-4 py-1.5 rounded-full shadow-lg transition-colors pointer-events-auto"
                  >
                    Haritada Aç
                  </a>
                )}
              </div>
            </div>
            <p className="text-xs text-[--foreground]/50 leading-relaxed">
              Video kurgucu ekibiniz, bu dış mekan görselini kullanarak sinematik senaryoya karar vermeden önce işletmenin fiziksel konumunu gözlemleyebilir.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[--foreground] mb-3">Saved Pitch Content</h3>
            {lead.savedPitchHtml ? (
              <div className="p-5 rounded-xl border border-[--border-glass] bg-[--background]/50 text-sm text-[--foreground] leading-relaxed max-h-[300px] overflow-y-auto" dangerouslySetInnerHTML={{ __html: lead.savedPitchHtml }} />
            ) : (
              <div className="p-8 text-center border border-dashed border-[--border-glass] rounded-xl text-[--foreground]/50 text-sm">
                No pitch has been generated and saved for this lead yet.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[--border-glass] bg-[--background]/50 shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-semibold text-[--foreground]/60 hover:text-[--foreground] transition-colors"
          >
            Close
          </button>
          <button
            onClick={handleSendEmail}
            disabled={sending || !!lead.emailSentAt || !lead.savedPitchHtml}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all"
          >
            {sending ? (
              <><RefreshCw className="w-4 h-4 animate-spin" /> Sending...</>
            ) : lead.emailSentAt ? (
              <><CheckCircle2 className="w-4 h-4" /> Sent</>
            ) : (
              <><Send className="w-4 h-4" /> Send Pitch Email</>
            )}
          </button>
        </div>

      </div>
    </div>
  )
}
