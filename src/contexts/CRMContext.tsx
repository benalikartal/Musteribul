"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import type { Lead } from "@/types/leads"

interface CRMContextType {
  leads: Lead[]
  addLead: (lead: Lead) => void
  updateLeadStatus: (id: string, newStatus: Lead["status"]) => void
  updateLead: (id: string, updates: Partial<Lead>) => void
  removeLead: (id: string) => void
}

const CRMContext = createContext<CRMContextType | undefined>(undefined)

export function CRMProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    const storedLeads = localStorage.getItem("crm_leads")
    if (storedLeads) {
      try {
        setLeads(JSON.parse(storedLeads))
      } catch (e) {
        console.error("Failed to parse CRM leads from localStorage", e)
      }
    }
  }, [])

  const saveLeads = (newLeads: Lead[]) => {
    setLeads(newLeads)
    localStorage.setItem("crm_leads", JSON.stringify(newLeads))
  }

  const addLead = (lead: Lead) => {
    if (leads.some(l => l.id === lead.id || l.placeId === lead.placeId)) {
      return // Prevent duplicates
    }
    const leadWithStatus = { ...lead, status: "lead_found" as const }
    saveLeads([...leads, leadWithStatus])
  }

  const updateLeadStatus = (id: string, newStatus: Lead["status"]) => {
    saveLeads(leads.map(l => {
      if (l.id === id) {
        const updates: Partial<Lead> = { status: newStatus }
        if (newStatus === "pitch_sent" && !l.pitchSentAt) {
          updates.pitchSentAt = new Date().toISOString()
        }
        return { ...l, ...updates }
      }
      return l
    }))
  }

  const updateLead = (id: string, updates: Partial<Lead>) => {
    saveLeads(leads.map(l => l.id === id ? { ...l, ...updates } : l))
  }

  const removeLead = (id: string) => {
    saveLeads(leads.filter(l => l.id !== id))
  }

  return (
    <CRMContext.Provider value={{ leads, addLead, updateLeadStatus, updateLead, removeLead }}>
      <div style={{ visibility: mounted ? "visible" : "hidden", display: "contents" }}>
        {children}
      </div>
    </CRMContext.Provider>
  )
}

export function useCRM() {
  const context = useContext(CRMContext)
  if (context === undefined) {
    throw new Error("useCRM must be used within a CRMProvider")
  }
  return context
}
