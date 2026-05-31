"use client"

import React, { createContext, useContext, useEffect, useState } from "react"

interface SettingsContextType {
  agencyName: string
  agencyLogo: string // Base64 or URL
  brandColor: string // Hex code
  emailProviderApiKey: string
  fromEmailAddress: string
  setAgencyName: (name: string) => void
  setAgencyLogo: (logo: string) => void
  setBrandColor: (color: string) => void
  setEmailProviderApiKey: (key: string) => void
  setFromEmailAddress: (email: string) => void
  portfolioLinks: { sector: string; url: string }[]
  setPortfolioLinks: (links: { sector: string; url: string }[]) => void
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [agencyName, setAgencyName] = useState("Aura Digital")
  const [agencyLogo, setAgencyLogo] = useState("")
  const [brandColor, setBrandColor] = useState("#3b82f6") // Default blue
  const [emailProviderApiKey, setEmailProviderApiKey] = useState("")
  const [fromEmailAddress, setFromEmailAddress] = useState("")
  const [portfolioLinks, setPortfolioLinks] = useState<{ sector: string; url: string }[]>([
    { sector: "Restaurants", url: "https://vimeo.com/showcase/food-marketing" },
    { sector: "Dentists", url: "https://dribbble.com/shots/dental-clinic-promo" },
    { sector: "Coffee Shops", url: "https://instagram.com/coffee_aesthetic_ads" }
  ])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
    const storedName = localStorage.getItem("settings_agencyName")
    const storedLogo = localStorage.getItem("settings_agencyLogo")
    const storedColor = localStorage.getItem("settings_brandColor")
    const storedKey = localStorage.getItem("settings_emailKey")
    const storedFrom = localStorage.getItem("settings_fromEmail")
    const storedLinks = localStorage.getItem("settings_portfolioLinks")

    if (storedName) setAgencyName(storedName)
    if (storedLogo) setAgencyLogo(storedLogo)
    if (storedColor) setBrandColor(storedColor)
    if (storedKey) setEmailProviderApiKey(storedKey)
    if (storedFrom) setFromEmailAddress(storedFrom)
    if (storedLinks) {
      try {
        setPortfolioLinks(JSON.parse(storedLinks))
      } catch (e) {
        console.error("Failed to parse portfolio links", e)
      }
    }
  }, [])

  const handleSetName = (val: string) => {
    setAgencyName(val)
    localStorage.setItem("settings_agencyName", val)
  }

  const handleSetLogo = (val: string) => {
    setAgencyLogo(val)
    localStorage.setItem("settings_agencyLogo", val)
  }

  const handleSetColor = (val: string) => {
    setBrandColor(val)
    localStorage.setItem("settings_brandColor", val)
  }

  const handleSetEmailKey = (val: string) => {
    setEmailProviderApiKey(val)
    localStorage.setItem("settings_emailKey", val)
  }

  const handleSetFromEmail = (val: string) => {
    setFromEmailAddress(val)
    localStorage.setItem("settings_fromEmail", val)
  }

  const handleSetPortfolioLinks = (val: { sector: string; url: string }[]) => {
    setPortfolioLinks(val)
    localStorage.setItem("settings_portfolioLinks", JSON.stringify(val))
  }

  // Hydration handling inside effects, always provide context
  return (
    <SettingsContext.Provider
      value={{
        agencyName,
        agencyLogo,
        brandColor,
        emailProviderApiKey,
        fromEmailAddress,
        portfolioLinks,
        setAgencyName: handleSetName,
        setAgencyLogo: handleSetLogo,
        setBrandColor: handleSetColor,
        setEmailProviderApiKey: handleSetEmailKey,
        setFromEmailAddress: handleSetFromEmail,
        setPortfolioLinks: handleSetPortfolioLinks,
      }}
    >
      <div style={{ visibility: mounted ? "visible" : "hidden", display: "contents" }}>
        {children}
      </div>
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider")
  }
  return context
}
