export type DigitalWeakness = 
  | "no_website" 
  | "low_reviews" 
  | "no_phone" 
  | "unverified"

export interface Lead {
  id: string
  name: string
  address: string
  location: string
  sector: string
  phone?: string
  website?: string
  rating?: number
  reviewCount: number
  googleMapsUrl: string
  placeId: string
  digitalWeaknesses: DigitalWeakness[]
  weaknessScore: number // 0–100: higher = more opportunity
  status: "lead_found" | "pitch_sent" | "meeting_booked" | "sale_closed"
  fetchedAt: string
  pitchSentAt?: string
  
  // Contextual Geo-Data & Competitor Radar
  street?: string
  neighborhood?: string
  localCompetitorName?: string
  lat?: number
  lng?: number
  photoUrl?: string
  isOpen?: boolean
  
  // New properties for Mailer & Contact Detection
  contactEmail?: string
  extractedEmail?: string
  instagramUrl?: string
  savedPitchHtml?: string
  emailSentAt?: string
  emailOpenedAt?: string
}

export interface LeadSearchRequest {
  location: string
  sector: string
  radius?: number // in meters, default 5000
}

export interface LeadSearchResponse {
  leads: Lead[]
  total: number
  query: {
    location: string
    sector: string
  }
  nextPageToken?: string
}

export interface WebhookLeadPayload {
  event: "lead.created" | "lead.updated" | "lead.batch"
  source: string // e.g. "make.com", "zapier"
  leads: Lead[]
  timestamp: string
  secret?: string
}

export interface MarketplaceListing {
  id: string
  lead: Lead
  originatingUserId: string
  originatingUserName: string
  commissionSplit: number // e.g. 20 for 20%
  listedAt: string
  status: "available" | "claimed"
  claimedByUserId?: string
  claimedByUserName?: string
}

