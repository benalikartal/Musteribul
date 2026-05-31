"use client"

import React, { useState } from "react"
import { useBilling } from "@/contexts/BillingContext"
import { GlassCard } from "@/components/ui/GlassCard"
import { CheckCircle2, Zap, Shield, ArrowRight, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

export default function PricingPage() {
  const { plan, upgradeToPro } = useBilling()
  const router = useRouter()
  const [isCheckout, setIsCheckout] = useState(false)

  const handleUpgrade = () => {
    setIsCheckout(true)
    // Simulate Stripe Checkout Redirect / Processing Delay
    setTimeout(() => {
      upgradeToPro()
      setIsCheckout(false)
      // Redirect to dashboard after successful payment
      router.push("/dashboard")
    }, 2500)
  }

  if (plan === "pro") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
          <Shield className="w-10 h-10 text-green-500" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-[--foreground] mb-4">You are on the Pro Plan</h1>
        <p className="text-[--foreground]/60 max-w-md mx-auto mb-8">
          Thank you for subscribing! You have access to 500 monthly Map Scans, unlimited AI Pitches, and White-Label PDF exports.
        </p>
        <button 
          onClick={() => router.push("/dashboard")}
          className="px-6 py-3 bg-[--primary] text-white rounded-xl font-bold shadow-lg shadow-[--primary]/20 transition-all hover:scale-105"
        >
          Return to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-500 pb-20">
      
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold tracking-tight text-[--foreground]">
          Supercharge Your Agency
        </h1>
        <p className="text-lg text-[--foreground]/60 max-w-2xl mx-auto">
          Upgrade to the Pro plan to unlock more scans, unlimited AI pitches, and fully branded White-Label PDFs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Free Plan */}
        <GlassCard className="relative flex flex-col p-8 opacity-70">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-[--foreground]">Starter</h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold text-[--foreground]">
              $0
              <span className="ml-1 text-xl font-medium text-[--foreground]/50">/mo</span>
            </div>
            <p className="mt-4 text-sm text-[--foreground]/60">Perfect for trying out the platform.</p>
          </div>
          <ul className="flex-1 space-y-4 text-sm text-[--foreground]/80 mb-8">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-500" /> 20 Map Scan Credits
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-500" /> 5 Gemini Pitches
            </li>
            <li className="flex items-center gap-3 opacity-50">
              <CheckCircle2 className="w-5 h-5 text-transparent border-2 rounded-full" /> No White-Label PDF Export
            </li>
            <li className="flex items-center gap-3 opacity-50">
              <CheckCircle2 className="w-5 h-5 text-transparent border-2 rounded-full" /> No CRM Marketplace
            </li>
          </ul>
          <div className="w-full py-3 rounded-xl text-center text-sm font-bold border border-[--border-glass] text-[--foreground]/50 bg-[--background]/50 cursor-not-allowed">
            Current Plan
          </div>
        </GlassCard>

        {/* Pro Plan */}
        <GlassCard className="relative flex flex-col p-8 border-orange-500/30 bg-gradient-to-b from-orange-500/10 to-transparent scale-105 shadow-2xl shadow-orange-500/10 z-10">
          <div className="absolute top-0 right-8 transform -translate-y-1/2">
            <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold uppercase tracking-wider py-1.5 px-3 rounded-full shadow-lg">
              Most Popular
            </span>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-bold text-orange-400 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Pro Agency
            </h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold text-[--foreground]">
              $49
              <span className="ml-1 text-xl font-medium text-[--foreground]/50">/mo</span>
            </div>
            <p className="mt-4 text-sm text-[--foreground]/60">Everything you need to scale your sales.</p>
          </div>
          
          <ul className="flex-1 space-y-4 text-sm text-[--foreground]/80 mb-8 font-medium">
            <li className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /></div>
              500 Map Scan Credits
            </li>
            <li className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /></div>
              Unlimited Gemini Pitches
            </li>
            <li className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /></div>
              White-Label PDF Exports (Custom Logo & Color)
            </li>
            <li className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /></div>
              Full CRM Marketplace Access
            </li>
            <li className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center shrink-0"><CheckCircle2 className="w-3.5 h-3.5 text-green-500" /></div>
              Visual Phone Mockup Automation
            </li>
          </ul>

          <button
            onClick={handleUpgrade}
            disabled={isCheckout}
            className="group w-full py-3.5 rounded-xl text-center text-sm font-bold text-white bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg shadow-orange-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait"
          >
            {isCheckout ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Connecting to Stripe...
              </>
            ) : (
              <>
                Upgrade to Pro
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </GlassCard>

      </div>
    </div>
  )
}
