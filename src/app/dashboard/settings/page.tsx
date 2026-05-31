"use client"

import React, { useState, useEffect } from "react"
import { useSettings } from "@/contexts/SettingsContext"
import { PlayCircle, CheckCircle2, RefreshCw, Key, Image as ImageIcon } from "lucide-react"

export default function SettingsPage() {
  const { agencyName, setAgencyName, agencyLogo, setAgencyLogo, emailProviderApiKey, setEmailProviderApiKey, fromEmailAddress, setFromEmailAddress } = useSettings()
  
  const [activeTab, setActiveTab] = useState<"profile" | "integrations">("integrations")
  
  // Gemini Integration State
  const [geminiKey, setGeminiKey] = useState("")
  const [validating, setValidating] = useState(false)
  const [isValidated, setIsValidated] = useState(false)
  const [typedMessage, setTypedMessage] = useState("")

  const successMessage = "Bağlantı kusursuz! Sizin için sunumlar ve senaryolar oluşturmaya hazırım."

  // Typewriter effect
  useEffect(() => {
    if (isValidated) {
      let i = 0
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTypedMessage("")
      const intervalId = setInterval(() => {
        setTypedMessage(successMessage.substring(0, i + 1))
        i++
        if (i === successMessage.length) {
          clearInterval(intervalId)
        }
      }, 40) // speed of typing
      return () => clearInterval(intervalId)
    } else {
      setTypedMessage("")
    }
  }, [isValidated])

  const handleConnectGemini = () => {
    if (!geminiKey.trim()) return
    setValidating(true)
    setIsValidated(false)
    
    // Simulate API connection delay
    setTimeout(() => {
      setValidating(false)
      setIsValidated(true)
    }, 1500)
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      if (event.target?.result) {
        setAgencyLogo(event.target.result as string)
      }
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[--foreground]">Ayarlar & Profil</h1>
        <p className="text-sm text-[--foreground]/60">Hesap tercihlerinizi ve entegrasyonlarınızı yönetin.</p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[--border-glass]">
        <button 
          onClick={() => setActiveTab("profile")}
          className={`pb-3 text-sm font-semibold transition-colors ${
            activeTab === "profile" 
              ? "text-[--primary] border-b-2 border-[--primary]" 
              : "text-[--foreground]/60 hover:text-[--foreground]"
          }`}
        >
          Profil
        </button>
        <button 
          onClick={() => setActiveTab("integrations")}
          className={`pb-3 text-sm font-semibold transition-colors ${
            activeTab === "integrations" 
              ? "text-[--primary] border-b-2 border-[--primary]" 
              : "text-[--foreground]/60 hover:text-[--foreground]"
          }`}
        >
          Entegrasyonlar
        </button>
      </div>

      <div className="pt-4 max-w-3xl">
        {activeTab === "profile" && (
          <div className="glass-panel p-6 rounded-2xl space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <h2 className="text-lg font-semibold text-[--foreground]">Ajans Profili</h2>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/50">Ajans Adı</label>
                <input 
                  type="text" 
                  value={agencyName}
                  onChange={e => setAgencyName(e.target.value)}
                  className="w-full bg-[--secondary]/50 border border-[--border-glass] rounded-xl px-4 py-2.5 text-sm text-[--foreground] focus:outline-none focus:border-[--primary] focus:ring-2 focus:ring-[--primary]/20 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/50">Ajans Logosu</label>
                <div className="flex items-center gap-4">
                  {agencyLogo ? (
                    <div className="w-16 h-16 rounded-xl border border-[--border-glass] bg-white flex items-center justify-center p-2 shrink-0">
                      <img src={agencyLogo} alt="Ajans Logosu" className="max-w-full max-h-full object-contain" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-xl border border-dashed border-[--border-glass] bg-[--secondary]/30 flex flex-col items-center justify-center shrink-0 text-[--foreground]/30">
                      <ImageIcon className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="block w-full text-xs text-[--foreground]/70 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-[--primary]/10 file:text-[--primary] hover:file:bg-[--primary]/20 transition-all cursor-pointer"
                    />
                    <p className="text-[10px] text-[--foreground]/40 mt-1">Önerilen: Şeffaf PNG, max 1MB. Bu logo tüm PDF sunumlarında görünecektir.</p>
                  </div>
                </div>
              </div>
            </div>
            
            <h2 className="text-lg font-semibold text-[--foreground] pt-6 border-t border-[--border-glass]">E-posta Yapılandırması</h2>
            <div className="space-y-4 max-w-md">
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/50">Gönderen E-posta Adresi</label>
                <input 
                  type="email" 
                  value={fromEmailAddress}
                  onChange={e => setFromEmailAddress(e.target.value)}
                  className="w-full bg-[--secondary]/50 border border-[--border-glass] rounded-xl px-4 py-2.5 text-sm text-[--foreground] focus:outline-none focus:border-[--primary] focus:ring-2 focus:ring-[--primary]/20 transition-all"
                  placeholder="hello@youragency.com"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/50">Resend API Anahtarı</label>
                <input 
                  type="password" 
                  value={emailProviderApiKey}
                  onChange={e => setEmailProviderApiKey(e.target.value)}
                  className="w-full bg-[--secondary]/50 border border-[--border-glass] rounded-xl px-4 py-2.5 text-sm text-[--foreground] focus:outline-none focus:border-[--primary] focus:ring-2 focus:ring-[--primary]/20 transition-all"
                  placeholder="re_xxxxxxxxxxxx"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "integrations" && (
          <div className="glass-panel p-6 rounded-2xl space-y-8 animate-in fade-in slide-in-from-bottom-2">
            <div>
              <h2 className="text-lg font-semibold text-[--foreground] flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <Key className="w-4 h-4" />
                </span>
                Google Gemini API
              </h2>
              <p className="text-sm text-[--foreground]/60 mt-1 pl-10">
                Yapay zeka destekli sunum oluşturma ve dijital varlık analizi için Gemini API anahtarınızı bağlayın.
              </p>
            </div>

            <div className="pl-10 max-w-2xl">
              {/* Instructional Video Placeholder */}
              <div className="aspect-video w-full rounded-xl border border-dashed border-[--border-glass] bg-[--secondary]/30 flex flex-col items-center justify-center mb-6 text-[--foreground]/40 relative overflow-hidden group cursor-pointer hover:bg-[--secondary]/50 transition-colors">
                <PlayCircle className="w-12 h-12 mb-2 group-hover:scale-110 transition-transform duration-300 text-[--primary]/50" />
                <span className="text-sm font-medium">API Anahtarınızı nasıl alırsınız (15s eğitim)</span>
                
                {/* Subtle gradient overlay to simulate video player look */}
                <div className="absolute bottom-0 inset-x-0 h-12 bg-gradient-to-t from-black/5 to-transparent" />
              </div>

              {/* Input Area */}
              <div className="flex items-start gap-4">
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[--foreground]/50">Gemini API Anahtarı</label>
                  <input 
                    type="password" 
                    value={geminiKey}
                    onChange={e => {
                      setGeminiKey(e.target.value)
                      setIsValidated(false)
                    }}
                    className="w-full bg-[--secondary]/50 border border-[--border-glass] rounded-xl px-4 py-3 text-sm text-[--foreground] focus:outline-none focus:border-[--primary] focus:ring-2 focus:ring-[--primary]/20 transition-all shadow-inner"
                    placeholder="AIzaSy..."
                  />
                </div>
                <button
                  onClick={handleConnectGemini}
                  disabled={validating || !geminiKey}
                  className="mt-6 px-6 py-3 bg-[--primary] hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/20 transition-all disabled:opacity-50 flex items-center gap-2 min-w-[120px] justify-center"
                >
                  {validating ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Bağlanıyor</>
                  ) : isValidated ? (
                    <><CheckCircle2 className="w-4 h-4" /> Bağlandı</>
                  ) : (
                    "Bağlan"
                  )}
                </button>
              </div>

              {/* Magic Validation Typewriter Output */}
              {isValidated && (
                <div className="mt-6 p-4 rounded-xl bg-blue-50 border border-blue-100 flex gap-3 animate-in fade-in slide-in-from-top-2">
                  <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="font-mono text-sm text-blue-800 pt-1 min-h-[40px]">
                    {typedMessage}
                    <span className="inline-block w-2 h-4 bg-blue-500 ml-1 animate-pulse" style={{ animationDuration: "800ms" }}></span>
                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  )
}
