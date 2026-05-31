"use client"

import React, { createContext, useContext, useEffect, useState } from "react"

export type PlanType = "free" | "pro"

interface BillingState {
  plan: PlanType
  scanCredits: number
  pitchCredits: number
}

interface BillingContextType extends BillingState {
  deductScanCredit: () => boolean
  deductPitchCredit: () => boolean
  upgradeToPro: () => void
}

const FREE_LIMITS = { scans: 20, pitches: 5 }
const PRO_LIMITS = { scans: 500, pitches: 999999 } // using large number for unlimited in UI

const BillingContext = createContext<BillingContextType | undefined>(undefined)

export function BillingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BillingState>({
    plan: "free",
    scanCredits: FREE_LIMITS.scans,
    pitchCredits: FREE_LIMITS.pitches,
  })
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    const stored = localStorage.getItem("billing_state")
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        // FORCE PRO FOR DEVELOPMENT
        parsed.plan = "pro"
        parsed.pitchCredits = PRO_LIMITS.pitches
        parsed.scanCredits = PRO_LIMITS.scans
        setState(parsed)
        localStorage.setItem("billing_state", JSON.stringify(parsed))
      } catch (e) {
        console.error("Failed to parse billing state", e)
      }
    } else {
      const proState = { plan: "pro" as PlanType, scanCredits: PRO_LIMITS.scans, pitchCredits: PRO_LIMITS.pitches }
      setState(proState)
      localStorage.setItem("billing_state", JSON.stringify(proState))
    }
  }, [])

  const saveState = (newState: BillingState) => {
    setState(newState)
    localStorage.setItem("billing_state", JSON.stringify(newState))
  }

  const deductScanCredit = () => {
    if (state.scanCredits <= 0) return false
    saveState({ ...state, scanCredits: state.scanCredits - 1 })
    return true
  }

  const deductPitchCredit = () => {
    if (state.pitchCredits <= 0) return false
    saveState({ ...state, pitchCredits: state.pitchCredits - 1 })
    return true
  }

  const upgradeToPro = () => {
    saveState({
      plan: "pro",
      scanCredits: PRO_LIMITS.scans,
      pitchCredits: PRO_LIMITS.pitches,
    })
  }

  return (
    <BillingContext.Provider value={{ ...state, deductScanCredit, deductPitchCredit, upgradeToPro }}>
      <div style={{ visibility: mounted ? "visible" : "hidden", display: "contents" }}>
        {children}
      </div>
    </BillingContext.Provider>
  )
}

export function useBilling() {
  const context = useContext(BillingContext)
  if (context === undefined) {
    throw new Error("useBilling must be used within a BillingProvider")
  }
  return context
}
