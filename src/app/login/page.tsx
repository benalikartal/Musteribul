"use client"

import React, { useEffect, useState } from "react"
import { ArrowRight, Shield, Zap } from "lucide-react"
import { useRouter } from "next/navigation"

export default function LoginPage() {
  const router = useRouter()
  const [isAdmin, setIsAdmin] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  // Secret Admin Trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault()
        setIsAdmin((prev) => !prev)
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    // Simulate network delay
    setTimeout(() => {
      router.push("/dashboard")
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-[--background] flex items-center justify-center p-4 selection:bg-[--primary] selection:text-white">
      
      {/* 3D Perspective Container */}
      <div className="relative w-full max-w-sm h-[400px]" style={{ perspective: "1000px" }}>
        
        {/* Flipping Card Container */}
        <div 
          className="w-full h-full relative transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ 
            transformStyle: "preserve-3d", 
            transform: isAdmin ? "rotateY(180deg)" : "rotateY(0deg)" 
          }}
        >
          
          {/* FRONT FACE: Standard User Login */}
          <div 
            className="absolute inset-0 w-full h-full bg-white rounded-2xl p-8 flex flex-col justify-center border border-[--border-glass] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="mb-8 text-center space-y-2">
              <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-[--foreground]">Tekrar Hoş Geldiniz</h1>
              <p className="text-sm text-[--foreground]/50">Devam etmek için bilgilerinizi girin</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="isim@ajans.com"
                  className="w-full px-4 py-3 bg-[--secondary]/50 border border-[--border-glass] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[--primary]/20 focus:border-[--primary] transition-all"
                />
              </div>
              <div>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Şifre"
                  className="w-full px-4 py-3 bg-[--secondary]/50 border border-[--border-glass] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[--primary]/20 focus:border-[--primary] transition-all"
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[--primary] hover:bg-blue-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
              >
                {loading ? "Giriş yapılıyor..." : "Giriş Yap"}
                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </form>
          </div>

          {/* BACK FACE: Super Admin Login */}
          <div 
            className="absolute inset-0 w-full h-full bg-slate-900 rounded-2xl p-8 flex flex-col justify-center border border-slate-800 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)]"
            style={{ 
              backfaceVisibility: "hidden", 
              transform: "rotateY(180deg)" 
            }}
          >
            <div className="mb-8 text-center space-y-2">
              <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                <Shield className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">Süper Yönetici</h1>
              <p className="text-sm text-slate-400">Kısıtlı sistem erişimi</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Yönetici Erişim Anahtarı"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all placeholder:text-slate-500"
                />
              </div>
              <button 
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-red-500/20 transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
              >
                {loading ? "Yetkilendiriliyor..." : "Yetkilendir"}
                {!loading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
              </button>
            </form>

            <button 
              onClick={() => setIsAdmin(false)}
              className="mt-6 text-xs text-slate-500 hover:text-slate-300 transition-colors mx-auto block"
            >
              Standart girişe dön
            </button>
          </div>

        </div>
      </div>
      
      {/* Hidden hint */}
      <div className="fixed bottom-4 right-4 text-[10px] text-[--foreground]/20 font-mono">
        v2.0.4
      </div>
    </div>
  )
}
