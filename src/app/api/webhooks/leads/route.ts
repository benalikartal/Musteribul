import { type NextRequest } from "next/server"
import { type WebhookLeadPayload, type Lead } from "@/types/leads"

// ---------------------------------------------------------------------------
// In-memory store (replace with a DB like Postgres/Redis in production)
// ---------------------------------------------------------------------------
// In production, replace this with your preferred persistence layer.
declare global {
   
  var __webhookLeads: Lead[] | undefined
}
if (!global.__webhookLeads) global.__webhookLeads = []

const store = {
  getAll: (): Lead[] => global.__webhookLeads ?? [],
  push: (leads: Lead[]) => {
    global.__webhookLeads = [...(global.__webhookLeads ?? []), ...leads]
  },
  clear: () => {
    global.__webhookLeads = []
  },
}

// ---------------------------------------------------------------------------
// CORS headers — required so Make.com / Zapier can reach the endpoint
// ---------------------------------------------------------------------------
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, x-webhook-secret",
}

/** Validate the optional shared secret passed as a header */
function validateSecret(request: NextRequest): boolean {
  const envSecret = process.env.WEBHOOK_SECRET
  if (!envSecret) return true // secret not configured — open endpoint
  const incoming = request.headers.get("x-webhook-secret")
  return incoming === envSecret
}

// ---------------------------------------------------------------------------
// OPTIONS — preflight for CORS
// ---------------------------------------------------------------------------
export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

// ---------------------------------------------------------------------------
// GET — Pull leads (for Zapier "Trigger" / Make.com "Watch" modules)
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  if (!validateSecret(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: CORS })
  }

  const params = request.nextUrl.searchParams
  const limit = parseInt(params.get("limit") ?? "50", 10)
  const offset = parseInt(params.get("offset") ?? "0", 10)
  const all = store.getAll()
  const page = all.slice(offset, offset + limit)

  return Response.json(
    {
      data: page,
      total: all.length,
      limit,
      offset,
      hasMore: offset + limit < all.length,
    },
    { headers: CORS }
  )
}

// ---------------------------------------------------------------------------
// POST — Push leads from external tools (Make.com / Zapier / custom scrapers)
// ---------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  if (!validateSecret(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: CORS })
  }

  let body: WebhookLeadPayload

  try {
    body = await request.json()
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400, headers: CORS })
  }

  if (!body.event || !Array.isArray(body.leads)) {
    return Response.json(
      { error: 'Payload must include "event" string and "leads" array' },
      { status: 422, headers: CORS }
    )
  }

  const enriched: Lead[] = body.leads.map((lead, i) => ({
    ...lead,
    id: lead.id ?? `webhook-${Date.now()}-${i}`,
    status: lead.status ?? "new",
    fetchedAt: lead.fetchedAt ?? new Date().toISOString(),
    digitalWeaknesses: lead.digitalWeaknesses ?? [],
    weaknessScore: lead.weaknessScore ?? 0,
    reviewCount: lead.reviewCount ?? 0,
    googleMapsUrl: lead.googleMapsUrl ?? "",
    placeId: lead.placeId ?? "",
  }))

  store.push(enriched)

  return Response.json(
    {
      received: enriched.length,
      event: body.event,
      source: body.source ?? "unknown",
      timestamp: new Date().toISOString(),
    },
    { status: 201, headers: CORS }
  )
}

// ---------------------------------------------------------------------------
// DELETE — Clear the webhook lead store
// ---------------------------------------------------------------------------
export async function DELETE(request: NextRequest) {
  if (!validateSecret(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: CORS })
  }
  store.clear()
  return Response.json({ cleared: true }, { headers: CORS })
}
