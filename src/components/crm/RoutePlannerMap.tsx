"use client"

import React, { useEffect, useRef, useState } from "react"
import type { Lead } from "@/types/leads"
import { Map, Navigation, Loader2, Route, Clock, Navigation2 } from "lucide-react"

// Ensure window.google exists in types
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google: any
  }
}

export function RoutePlannerMap({ leads }: { leads: Lead[] }) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [routeInfo, setRouteInfo] = useState<{ time: string, distance: string } | null>(null)
  const [calculating, setCalculating] = useState(false)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any[]>([])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const directionsServiceRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const directionsRendererRef = useRef<any>(null)

  const validLeads = leads.filter(l => l.lat && l.lng)

  // Load Google Maps Script
  useEffect(() => {
    if (window.google?.maps) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMapLoaded(true)
      return
    }

    const apiKey = localStorage.getItem("google_maps_api_key") || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
    if (!apiKey) {
      setError("MOCK_MODE") // We don't have an API key, show mock UI
      return
    }

    const script = document.createElement("script")
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`
    script.async = true
    script.defer = true
    script.onload = () => setMapLoaded(true)
    script.onerror = () => setError("Google Maps yüklenemedi.")
    document.head.appendChild(script)

    return () => {
      // Cleanup script if needed
      if (document.head.contains(script)) document.head.removeChild(script)
    }
  }, [])

  // Initialize Map
  useEffect(() => {
    if (!mapLoaded || !mapRef.current || validLeads.length === 0) return

    if (!mapInstanceRef.current) {
      const { google } = window
      
      const map = new google.maps.Map(mapRef.current, {
        center: { lat: validLeads[0].lat, lng: validLeads[0].lng },
        zoom: 12,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
          { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
          { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
          {
            featureType: "administrative.locality",
            elementType: "labels.text.fill",
            stylers: [{ color: "#d59563" }],
          },
          {
            featureType: "road",
            elementType: "geometry",
            stylers: [{ color: "#38414e" }],
          },
          {
            featureType: "road",
            elementType: "geometry.stroke",
            stylers: [{ color: "#212a37" }],
          },
          {
            featureType: "road",
            elementType: "labels.text.fill",
            stylers: [{ color: "#9ca5b3" }],
          },
          {
            featureType: "water",
            elementType: "geometry",
            stylers: [{ color: "#17263c" }],
          },
        ]
      })

      mapInstanceRef.current = map
      directionsServiceRef.current = new google.maps.DirectionsService()
      directionsRendererRef.current = new google.maps.DirectionsRenderer({
        map,
        suppressMarkers: true,
        polylineOptions: {
          strokeColor: "#3b82f6",
          strokeOpacity: 0.8,
          strokeWeight: 5
        }
      })
    }

    // Update Markers
    const { google } = window
    markersRef.current.forEach(m => m.setMap(null))
    markersRef.current = []

    const bounds = new google.maps.LatLngBounds()

    validLeads.forEach((lead, i) => {
      const position = { lat: lead.lat, lng: lead.lng }
      bounds.extend(position)
      
      // Create custom marker with Meeting Booked color (amber)
      const marker = new google.maps.Marker({
        position,
        map: mapInstanceRef.current,
        title: lead.name,
        label: {
          text: (i + 1).toString(),
          color: "#ffffff",
          fontWeight: "bold"
        },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 14,
          fillColor: "#f59e0b",
          fillOpacity: 1,
          strokeColor: "#ffffff",
          strokeWeight: 2,
        }
      })
      
      const infoWindow = new google.maps.InfoWindow({
        content: `<div style="color: black; padding: 4px;"><strong>${lead.name}</strong><br/>${lead.sector}</div>`
      })
      
      marker.addListener("click", () => {
        infoWindow.open(mapInstanceRef.current, marker)
      })

      markersRef.current.push(marker)
    })

    if (validLeads.length > 1) {
      mapInstanceRef.current.fitBounds(bounds)
    } else if (validLeads.length === 1) {
      mapInstanceRef.current.setCenter({ lat: validLeads[0].lat, lng: validLeads[0].lng })
      mapInstanceRef.current.setZoom(14)
    }

  }, [mapLoaded, validLeads])

  const calculateRoute = () => {
    if (!mapLoaded || validLeads.length < 2) return
    
    setCalculating(true)
    const { google } = window
    
    const origin = { lat: validLeads[0].lat, lng: validLeads[0].lng }
    const destination = { lat: validLeads[validLeads.length - 1].lat, lng: validLeads[validLeads.length - 1].lng }
    
    const waypoints = validLeads.slice(1, -1).map(lead => ({
      location: { lat: lead.lat, lng: lead.lng },
      stopover: true
    }))

    directionsServiceRef.current.route(
      {
        origin,
        destination,
        waypoints,
        optimizeWaypoints: true,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (response: any, status: string) => {
        setCalculating(false)
        if (status === "OK") {
          directionsRendererRef.current.setDirections(response)
          
          // Calculate total distance and duration
          let totalDistance = 0
          let totalDuration = 0
          const route = response.routes[0]
          
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          route.legs.forEach((leg: any) => {
            totalDistance += leg.distance.value
            totalDuration += leg.duration.value
          })

          setRouteInfo({
            distance: (totalDistance / 1000).toFixed(1) + " km",
            time: Math.round(totalDuration / 60) + " dk"
          })
        } else {
          console.error("Directions request failed due to " + status)
        }
      }
    )
  }

  // Handle Mock Mode
  if (error === "MOCK_MODE") {
    return (
      <div className="w-full h-full min-h-[500px] flex flex-col rounded-2xl overflow-hidden border border-[--border-glass] relative bg-[#242f3e]">
        <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>
        
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative z-10">
          <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
            <Map className="w-10 h-10 text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Google Maps API Anahtarı Gerekli</h2>
          <p className="text-[--foreground]/60 max-w-md mb-8">
            Canlı harita ve otomatik rota optimizasyonu için <code className="bg-black/30 px-2 py-1 rounded">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> ortam değişkeni gereklidir.
          </p>
          
          {validLeads.length > 0 ? (
            <div className="bg-black/40 backdrop-blur-md border border-[--border-glass] rounded-xl p-6 w-full max-w-md">
              <h3 className="font-semibold text-white mb-4 flex items-center gap-2 justify-center">
                <Navigation className="w-5 h-5 text-blue-400" />
                Simüle Edilmiş Rota Planı ({validLeads.length} Durak)
              </h3>
              <div className="space-y-4 mb-6 text-left">
                {validLeads.map((l, i) => (
                  <div key={l.id} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center text-black font-bold text-xs shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-white">{l.name}</div>
                      <div className="text-xs text-[--foreground]/60">{l.street || l.address}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-[--border-glass]">
                <div className="flex items-center gap-2 text-sm font-medium text-green-400">
                  <Clock className="w-4 h-4" /> Tahmini: {validLeads.length * 15} dk
                </div>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-400">
                  <Route className="w-4 h-4" /> {validLeads.length * 4.2} km
                </div>
              </div>
            </div>
          ) : (
            <div className="text-[--foreground]/40 flex flex-col items-center gap-2">
              <Navigation className="w-8 h-8 opacity-50" />
              <p>Toplantı Ayarlandı kolonunda müşteri yok.</p>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="w-full h-full min-h-[500px] flex flex-col rounded-2xl overflow-hidden border border-[--border-glass] relative group animate-in fade-in duration-500">
      {/* Map Container */}
      <div ref={mapRef} className="absolute inset-0 bg-[--background]" />

      {/* Loading Overlay */}
      {!mapLoaded && !error && (
        <div className="absolute inset-0 bg-[--background]/80 backdrop-blur-sm flex items-center justify-center z-10">
          <Loader2 className="w-8 h-8 text-[--primary] animate-spin" />
        </div>
      )}

      {/* Controls Overlay */}
      {mapLoaded && validLeads.length > 0 && (
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-3">
          <div className="bg-[--card-glass] backdrop-blur-md border border-[--border-glass] p-4 rounded-xl shadow-2xl max-w-sm">
            <h3 className="font-bold text-[--foreground] mb-1">Saha Operasyonu</h3>
            <p className="text-xs text-[--foreground]/60 mb-4">{validLeads.length} adet planlanmış toplantı noktası</p>
            
            <button
              onClick={calculateRoute}
              disabled={calculating || validLeads.length < 2}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 disabled:opacity-50 text-white rounded-lg text-sm font-bold shadow-lg shadow-blue-500/20 transition-all"
            >
              {calculating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Navigation2 className="w-4 h-4" />
              )}
              {calculating ? "Hesaplanıyor..." : "Rotaları Optimize Et"}
            </button>

            {routeInfo && (
              <div className="mt-4 pt-4 border-t border-[--border-glass] flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-wider text-[--foreground]/50 font-semibold">Toplam Süre</span>
                  <span className="text-lg font-bold text-green-500 flex items-center gap-1">
                    <Clock className="w-4 h-4" /> {routeInfo.time}
                  </span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[10px] uppercase tracking-wider text-[--foreground]/50 font-semibold">Mesafe</span>
                  <span className="text-lg font-bold text-blue-500 flex items-center gap-1 justify-end">
                    <Route className="w-4 h-4" /> {routeInfo.distance}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
