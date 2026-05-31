"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import type { Lead, MarketplaceListing } from "@/types/leads"
import { useCRM } from "./CRMContext"

// Mock current user
export const CURRENT_USER = {
  id: "u_admin",
  name: "Admin User"
}

// Seed data to make the marketplace look active
const SEED_LISTINGS: MarketplaceListing[] = [
  {
    id: "m_seed_1",
    lead: {
      id: "l_seed_1",
      name: "Downtown Dental Clinic",
      address: "45 Main St, City Center",
      location: "City Center",
      sector: "Dentists",
      phone: "+1 555-0102",
      rating: 3.2,
      reviewCount: 4,
      googleMapsUrl: "https://maps.google.com/?cid=123",
      placeId: "p_seed_1",
      digitalWeaknesses: ["no_website", "low_reviews", "unverified"],
      weaknessScore: 80,
      status: "lead_found",
      fetchedAt: new Date().toISOString()
    },
    originatingUserId: "u_sarah",
    originatingUserName: "Sarah Jenkins",
    commissionSplit: 25,
    listedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    status: "available"
  },
  {
    id: "m_seed_2",
    lead: {
      id: "l_seed_2",
      name: "The Rusty Anchor Bar",
      address: "12 Harbor View",
      location: "Harbor",
      sector: "Bars",
      rating: 4.8,
      reviewCount: 112,
      googleMapsUrl: "https://maps.google.com/?cid=456",
      placeId: "p_seed_2",
      digitalWeaknesses: ["no_website", "no_phone"],
      weaknessScore: 65,
      status: "lead_found",
      fetchedAt: new Date().toISOString()
    },
    originatingUserId: "u_marcus",
    originatingUserName: "Marcus Chen",
    commissionSplit: 15,
    listedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    status: "available"
  }
]

interface MarketplaceContextType {
  listings: MarketplaceListing[]
  listLead: (lead: Lead, commissionSplit: number) => void
  claimLead: (listingId: string) => void
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined)

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [listings, setListings] = useState<MarketplaceListing[]>([])
  const [mounted, setMounted] = useState(false)
  
  // We need to push the claimed lead to the CRM
  const { addLead } = useCRM()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    const stored = localStorage.getItem("marketplace_listings")
    if (stored) {
      try {
        setListings(JSON.parse(stored))
      } catch (e) {
        console.error("Failed to parse marketplace listings", e)
        setListings(SEED_LISTINGS)
      }
    } else {
      setListings(SEED_LISTINGS)
      localStorage.setItem("marketplace_listings", JSON.stringify(SEED_LISTINGS))
    }
  }, [])

  const saveListings = (newListings: MarketplaceListing[]) => {
    setListings(newListings)
    localStorage.setItem("marketplace_listings", JSON.stringify(newListings))
  }

  const listLead = (lead: Lead, commissionSplit: number) => {
    const newListing: MarketplaceListing = {
      id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      lead,
      originatingUserId: CURRENT_USER.id,
      originatingUserName: CURRENT_USER.name,
      commissionSplit,
      listedAt: new Date().toISOString(),
      status: "available"
    }
    saveListings([newListing, ...listings])
  }

  const claimLead = (listingId: string) => {
    const listing = listings.find(l => l.id === listingId)
    if (!listing || listing.status === "claimed") return

    // Mark as claimed
    saveListings(listings.map(l => 
      l.id === listingId 
        ? { 
            ...l, 
            status: "claimed", 
            claimedByUserId: CURRENT_USER.id, 
            claimedByUserName: CURRENT_USER.name 
          } 
        : l
    ))

    // Push the actual lead to the user's CRM Board
    // Change the status to "lead_found" so it enters the pipeline fresh for the new user
    addLead({ ...listing.lead, status: "lead_found" })
  }

  return (
    <MarketplaceContext.Provider value={{ listings, listLead, claimLead }}>
      <div style={{ visibility: mounted ? "visible" : "hidden", display: "contents" }}>
        {children}
      </div>
    </MarketplaceContext.Provider>
  )
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext)
  if (context === undefined) {
    throw new Error("useMarketplace must be used within a MarketplaceProvider")
  }
  return context
}
