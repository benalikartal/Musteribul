import { type NextRequest } from "next/server"
import { type Lead, type DigitalWeakness, type LeadSearchResponse } from "@/types/leads"

// ---------------------------------------------------------------------------
// Google Places API (New) Integration
// ---------------------------------------------------------------------------

const PLACES_NEW_URL = "https://places.googleapis.com/v1/places:searchText"

interface GooglePlaceNew {
  id: string
  displayName?: { text: string }
  formattedAddress?: string
  shortFormattedAddress?: string
  rating?: number
  userRatingCount?: number
  nationalPhoneNumber?: string
  websiteUri?: string
  currentOpeningHours?: { openNow: boolean }
  photos?: Array<{ name: string }>
  location?: { latitude: number; longitude: number }
}

interface PlaceSearchNewResponse {
  places?: GooglePlaceNew[]
  nextPageToken?: string
  error?: any
}

/** Compute digital weaknesses and opportunity score for a place */
function analyzeWeaknesses(place: GooglePlaceNew): {
  weaknesses: DigitalWeakness[]
  score: number
} {
  const weaknesses: DigitalWeakness[] = []
  let score = 0

  if (!place.websiteUri) {
    weaknesses.push("no_website")
    score += 45 // biggest opportunity
  }

  if (!place.nationalPhoneNumber) {
    weaknesses.push("no_phone")
    score += 20
  }

  const reviews = place.userRatingCount ?? 0
  if (reviews < 10) {
    weaknesses.push("low_reviews")
    score += 25
  } else if (reviews < 25) {
    score += 10
  }

  if (!place.rating || place.rating < 3.5) {
    weaknesses.push("unverified")
    score += 10
  }

  return { weaknesses, score: Math.min(score, 100) }
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const location = params.get("location")?.trim()
  const sector = params.get("sector")?.trim()
  const pageToken = params.get("pageToken")?.trim()

  if (!location || !sector) {
    return Response.json(
      { error: "Missing required query parameters: location, sector" },
      { status: 400 }
    )
  }

  const headerApiKey = request.headers.get("x-google-api-key")
  const apiKey = headerApiKey || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_PLACES_API_KEY

  if (!apiKey) {
    return Response.json(
      { error: "API_KEY_MISSING", message: "Canlı arama yapabilmek için lütfen Google Places API anahtarınızı girin." },
      { status: 401 }
    )
  }

  try {
    const query = `${sector} in ${location}`
    const fieldMask = "places.id,places.displayName,places.formattedAddress,places.shortFormattedAddress,places.rating,places.userRatingCount,places.websiteUri,places.nationalPhoneNumber,places.currentOpeningHours,places.photos,places.location,nextPageToken"
    
    const searchRes = await fetch(PLACES_NEW_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": fieldMask,
      },
      body: JSON.stringify({
        textQuery: query,
        pageSize: 20,
        ...(pageToken ? { pageToken } : {})
      }),
      next: { revalidate: 0 }
    })

    const searchData: PlaceSearchNewResponse = await searchRes.json()

    if (!searchRes.ok || searchData.error) {
      return Response.json(
        { error: `Google API error: ${JSON.stringify(searchData.error)}` },
        { status: 502 }
      )
    }

    const rawPlaces = searchData.places ?? []

    const leads: Lead[] = rawPlaces.map((place) => {
      const { weaknesses, score } = analyzeWeaknesses(place)

      const address = place.formattedAddress ?? ""
      const shortAddress = place.shortFormattedAddress ?? address
      
      const neighborhoodMatch = address.match(/([^,]+(?:Mah\.|Mahallesi|Mh\.))/i)
      const streetMatch = address.match(/([^,]+(?:Cad\.|Caddesi|Cd\.|Sokak|Sk\.|Bulvarı|Bul\.|Blv\.))/i)
      const neighborhood = neighborhoodMatch ? neighborhoodMatch[1].trim() : undefined
      const street = streetMatch ? streetMatch[1].trim() : undefined
      
      const localCompetitorName = score >= 40 ? `Premium ${sector} Merkezi` : undefined
      
      const photoUrl = place.photos && place.photos.length > 0 
        ? `https://places.googleapis.com/v1/${place.photos[0].name}/media?maxWidthPx=400&key=${apiKey}` 
        : undefined

      return {
        id: place.id,
        name: place.displayName?.text || "Bilinmeyen İşletme",
        address: shortAddress,
        location,
        sector,
        phone: place.nationalPhoneNumber,
        website: place.websiteUri,
        rating: place.rating,
        reviewCount: place.userRatingCount ?? 0,
        googleMapsUrl: `https://www.google.com/maps/place/?q=place_id:${place.id}`,
        placeId: place.id,
        digitalWeaknesses: weaknesses,
        weaknessScore: score,
        status: "lead_found" as const,
        fetchedAt: new Date().toISOString(),
        street,
        neighborhood,
        localCompetitorName,
        lat: place.location?.latitude,
        lng: place.location?.longitude,
        photoUrl,
        isOpen: place.currentOpeningHours?.openNow
      }
    })

    // We return all fetched leads, UI will handle sorting and filtering.
    // Optionally filter out perfect businesses (score === 0) if desired.
    const filteredLeads = leads

    // Sort: highest opportunity first
    filteredLeads.sort((a, b) => b.weaknessScore - a.weaknessScore)

    const response: LeadSearchResponse = {
      leads: filteredLeads,
      total: filteredLeads.length,
      query: { location, sector },
      nextPageToken: searchData.nextPageToken
    }
    return Response.json(response)
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error"
    return Response.json({ error: `Fetch failed: ${msg}` }, { status: 500 })
  }
}
