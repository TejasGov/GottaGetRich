"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import AboutModal from "./AboutModal"

const LABELS: Record<string, string> = {
  "edison-cars": "Edison Cars",
  "heal-me": "Health Chumps",
  "loud-arena": "Loud Arena",
  lake: "Lake",
  "comet-cafe": "Comet Cafe",
  ADS: "ADS Cinema",
  APTS: "Tall Apartments",
  ICM: "ICM",
  "cry-mart": "Cry Mart",
  "big-bank": "Big Bank",
  "broke-builders": "Broke Builders",
  brainrot: "Brain Rot",
  "stock-exchange": "Stock Exchange",
  "closed-ai": "Closed AI",
  "f-and-u": "F & U",
  hotel: "Hotel",
  SmallHouse1: "Small House 1",
  SmallHouse2: "Small House 2",
  SmallHouse3: "Small House 3",
  SmallHouse4: "Small House 4",
}

const ALIASES: Record<string, string[]> = {
  "edison-cars": ["edison-cars", "EdisonCars"],
  "heal-me": ["heal-me", "HealthChumps", "HealMe"],
  "loud-arena": ["loud-arena", "LoudArena"],
  lake: ["lake", "Lake"],
  "comet-cafe": ["comet-cafe", "CometCafe"],
  ADS: ["ADS", "ADSCinema"],
  APTS: ["APTS", "TallAPT", "TallAPTS"],
  ICM: ["ICM"],
  "cry-mart": ["cry-mart", "CryMart"],
  "big-bank": ["big-bank", "BigBank"],
  "broke-builders": ["broke-builders", "BrokeBuilders"],
  brainrot: ["brainrot", "BrainRot"],
  "stock-exchange": ["stock-exchange", "StockExchange"],
  "closed-ai": ["closed-ai", "ClosedAI"],
  "f-and-u": ["f-and-u", "f-and-m", "FAM"],
  hotel: ["hotel", "DoucheBank", "Hotel"],
  SmallHouse1: ["SmallHouse1"],
  SmallHouse2: ["SmallHouse2"],
  SmallHouse3: ["SmallHouse3"],
  SmallHouse4: ["SmallHouse4"],
}

const IMAGE_MAP: Record<string, string> = {
  "edison-cars": "/assets/edison-cars.png",
  "heal-me": "/assets/heal-me.png",
  "loud-arena": "/assets/loud-arena.png",
  lake: "/assets/lake.png",
  "comet-cafe": "/assets/comet-cafe.png",
  ADS: "/assets/ADS.png",
  APTS: "/assets/APT.png",
  ICM: "/assets/ICM.png",
  "cry-mart": "/assets/cry-mart.png",
  "big-bank": "/assets/big-bank.png",
  "broke-builders": "/assets/broke-builders.png",
  brainrot: "/assets/brain-rot.png",
  "stock-exchange": "/assets/stock-exchange.png",
  "closed-ai": "/assets/closed-ai.png",
  "f-and-u": "/assets/f-and-u.png",
  hotel: "/assets/hotel.png",
  SmallHouse1: "/assets/house.png",
  SmallHouse2: "/assets/house.png",
  SmallHouse3: "/assets/house.png",
  SmallHouse4: "/assets/house.png",
}

const BUILDING_PRICES: Record<string, number> = {
  "edison-cars": 3500000,
  "heal-me": 1000000,
  "loud-arena": 1900000,
  "comet-cafe": 700000,
  ADS: 820000,
  APTS: 500000,
  ICM: 2600000,
  "cry-mart": 1000000,
  "big-bank": 4500000,
  "broke-builders": 2000000,
  brainrot: 2400000,
  "stock-exchange": 0,
  "closed-ai": 5000000,
  "f-and-u": 1200000,
  hotel: 1500000,
  SmallHouse1: 120000,
  SmallHouse2: 120000,
  SmallHouse3: 120000,
  SmallHouse4: 120000,
}

const calculateNetWorth = (
  cash: number,
  ownedProperties: string[],
  holdings: any[] = [],
  stocks: any[] = [],
): number => {
  const propertyValue = ownedProperties.reduce((sum, property) => sum + (BUILDING_PRICES[property] || 0), 0)

  const stockValue = holdings.reduce((sum, h) => {
    const stock = stocks.find((s: any) => s.symbol === h.symbol)
    return sum + (stock ? stock.price * h.shares : 0)
  }, 0)

  return cash + propertyValue + stockValue
}

interface CityCanvasProps {
  playerData: any
  onPlayerDataUpdate: (data: any) => void
  onStockMarketOpen: () => void
}

export default function CityCanvas({ playerData, onPlayerDataUpdate, onStockMarketOpen }: CityCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)
  const [selectedBuilding, setSelectedBuilding] = useState<string | null>(null)
  const [hoveredBuilding, setHoveredBuilding] = useState<string | null>(null)
  const [hudPosition, setHudPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const dragStartRef = useRef({ x: 0, y: 0, startX: 0, startY: 0 })
  const [isAboutOpen, setIsAboutOpen] = useState(false)

  useEffect(() => {
    const loadSVG = async () => {
      try {
        const response = await fetch("/City.svg")
        const svgText = await response.text()
        const parser = new DOMParser()
        const svgDoc = parser.parseFromString(svgText, "image/svg+xml")
        const svgElement = svgDoc.documentElement as unknown as SVGSVGElement

        let defs = svgElement.querySelector("defs")
        if (!defs) {
          defs = document.createElementNS("http://www.w3.org/2000/svg", "defs")
          svgElement.insertBefore(defs, svgElement.firstChild)
        }

        const softFilter = `
          <filter id="bloom-soft">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="blur"/>
            <feFlood floodColor="#38bdf8" result="color"/>
            <feComposite in="color" in2="blur" operator="in" result="glow"/>
            <feMerge>
              <feMergeNode in="glow"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        `

        const strongFilter = `
          <filter id="bloom-strong">
            <feMorphology in="SourceAlpha" operator="dilate" radius="1.5" result="thick"/>
            <feGaussianBlur in="thick" stdDeviation="3.5" result="blur"/>
            <feFlood floodColor="#38bdf8" result="color"/>
            <feComposite in="color" in2="blur" operator="in" result="glow"/>
            <feMerge>
              <feMergeNode in="glow"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        `

        const goldFilter = `
          <filter id="bloom-gold">
            <feMorphology in="SourceAlpha" operator="dilate" radius="2" result="thick"/>
            <feGaussianBlur in="thick" stdDeviation="4" result="blur"/>
            <feFlood floodColor="#ffd700" result="color"/>
            <feComposite in="color" in2="blur" operator="in" result="glow"/>
            <feMerge>
              <feMergeNode in="glow"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        `

        defs.innerHTML += softFilter + strongFilter + goldFilter

        if (containerRef.current) {
          containerRef.current.innerHTML = ""
          containerRef.current.appendChild(svgElement)
          svgRef.current = svgElement

          Object.entries(ALIASES).forEach(([canonical, aliases]) => {
            let element: Element | null = null

            for (const alias of aliases) {
              element = svgElement.querySelector(`#${alias}`)
              if (element) break
            }

            if (element) {
              element.setAttribute("data-building", canonical)
              element.setAttribute("tabindex", "0")
              element.setAttribute("role", "button")
              element.setAttribute("aria-label", LABELS[canonical])
              element.classList.add("cursor-pointer", "transition-all")

              element.addEventListener("click", () => {
                if (canonical === "lake") {
                  setIsAboutOpen(true)
                  return
                }

                if (canonical === "stock-exchange") {
                  onStockMarketOpen()
                  return
                }

                setSelectedBuilding(canonical)
                if (window.innerWidth > 768) {
                  setHudPosition({ x: window.innerWidth - 550, y: 50 })
                } else {
                  setHudPosition({ x: 20, y: window.innerHeight - 350 })
                }
              })

              element.addEventListener("mouseenter", () => {
                setHoveredBuilding(canonical)
              })

              element.addEventListener("mouseleave", () => {
                setHoveredBuilding(null)
              })

              element.addEventListener("keydown", (e: Event) => {
                const keyEvent = e as KeyboardEvent
                if (keyEvent.key === "Enter" || keyEvent.key === " ") {
                  keyEvent.preventDefault()
                  setSelectedBuilding(canonical)
                  if (window.innerWidth > 768) {
                    setHudPosition({ x: window.innerWidth - 550, y: 50 })
                  } else {
                    setHudPosition({ x: 20, y: window.innerHeight - 350 })
                  }
                }
              })
            }
          })
        }
      } catch (error) {
        console.error("Failed to load SVG:", error)
      }
    }

    loadSVG()
  }, [])

  useEffect(() => {
    if (!svgRef.current) return

    const allBuildings = svgRef.current.querySelectorAll("[data-building]")
    allBuildings.forEach((el) => {
      el.removeAttribute("filter")
    })

    const ownedProperties = playerData.ownedProperties || []
    ownedProperties.forEach((buildingName: string) => {
      const element = svgRef.current?.querySelector(`[data-building="${buildingName}"]`)
      if (element) {
        element.setAttribute("filter", "url(#bloom-gold)")
      }
    })

    if (hoveredBuilding && hoveredBuilding !== selectedBuilding && !ownedProperties.includes(hoveredBuilding)) {
      const element = svgRef.current.querySelector(`[data-building="${hoveredBuilding}"]`)
      if (element) {
        element.setAttribute("filter", "url(#bloom-soft)")
      }
    }

    if (selectedBuilding) {
      const element = svgRef.current.querySelector(`[data-building="${selectedBuilding}"]`)
      if (element) {
        element.setAttribute("filter", "url(#bloom-strong)")
      }
    }
  }, [hoveredBuilding, selectedBuilding, playerData.ownedProperties])

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true)
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startX: hudPosition.x,
      startY: hudPosition.y,
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    const touch = e.touches[0]
    dragStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      startX: hudPosition.x,
      startY: hudPosition.y,
    }
  }

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return

      const deltaX = e.clientX - dragStartRef.current.x
      const deltaY = e.clientY - dragStartRef.current.y

      const newX = dragStartRef.current.startX + deltaX
      const newY = dragStartRef.current.startY + deltaY

      const padding = 50
      const maxX = window.innerWidth - padding
      const maxY = window.innerHeight - padding

      setHudPosition({
        x: Math.max(-padding, Math.min(newX, maxX)),
        y: Math.max(-padding, Math.min(newY, maxY)),
      })
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return

      const touch = e.touches[0]
      const deltaX = touch.clientX - dragStartRef.current.x
      const deltaY = touch.clientY - dragStartRef.current.y

      const newX = dragStartRef.current.startX + deltaX
      const newY = dragStartRef.current.startY + deltaY

      const padding = 50
      const maxX = window.innerWidth - padding
      const maxY = window.innerHeight - padding

      setHudPosition({
        x: Math.max(-padding, Math.min(newX, maxX)),
        y: Math.max(-padding, Math.min(newY, maxY)),
      })
    }

    const handleMouseUp = () => {
      setIsDragging(false)
    }

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("touchmove", handleTouchMove)
      document.addEventListener("mouseup", handleMouseUp)
      document.addEventListener("touchend", handleMouseUp)
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("touchmove", handleTouchMove)
      document.removeEventListener("mouseup", handleMouseUp)
      document.removeEventListener("touchend", handleMouseUp)
    }
  }, [isDragging])

  const handleBuy = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!selectedBuilding) {
      return
    }

    const price = BUILDING_PRICES[selectedBuilding]

    if (!playerData.cash || playerData.cash < price) {
      alert(`Not enough cash! You need $${price.toLocaleString()} but only have $${playerData.cash.toLocaleString()}`)
      return
    }

    const ownedProperties = playerData.ownedProperties || []
    if (ownedProperties.includes(selectedBuilding)) {
      alert("You already own this property!")
      return
    }

    const newCash = playerData.cash - price
    if (newCash < 0) {
      alert("Transaction failed: insufficient funds")
      return
    }

    const newOwnedProperties = [...ownedProperties, selectedBuilding]
    const newNetWorth = calculateNetWorth(
      newCash,
      newOwnedProperties,
      playerData.holdings || [],
      playerData.stocks || [],
    )

    const updatedData = {
      ...playerData,
      cash: newCash,
      netWorth: newNetWorth,
      ownedProperties: newOwnedProperties,
    }

    onPlayerDataUpdate(updatedData)
    setSelectedBuilding(null)
  }

  const handleSell = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!selectedBuilding) return

    const ownedProperties = playerData.ownedProperties || []
    if (!ownedProperties.includes(selectedBuilding)) {
      alert("You don't own this property!")
      return
    }

    const price = BUILDING_PRICES[selectedBuilding]
    const sellPrice = Math.floor(price * 0.75)

    const newCash = playerData.cash + sellPrice
    const newOwnedProperties = ownedProperties.filter((p: string) => p !== selectedBuilding)
    const newNetWorth = calculateNetWorth(
      newCash,
      newOwnedProperties,
      playerData.holdings || [],
      playerData.stocks || [],
    )

    const updatedData = {
      ...playerData,
      cash: newCash,
      netWorth: newNetWorth,
      ownedProperties: newOwnedProperties,
      upgradedProperties: (playerData.upgradedProperties || []).filter((p: string) => p !== selectedBuilding),
    }

    onPlayerDataUpdate(updatedData)
    setSelectedBuilding(null)
  }

  const handleUpgrade = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!selectedBuilding) return

    const ownedProperties = playerData.ownedProperties || []
    const upgradedProperties = playerData.upgradedProperties || []

    if (!ownedProperties.includes(selectedBuilding)) {
      alert("You must own this property to upgrade it!")
      return
    }

    if (upgradedProperties.includes(selectedBuilding)) {
      alert("This property is already upgraded!")
      return
    }

    const price = BUILDING_PRICES[selectedBuilding]
    const upgradePrice = Math.floor(price * 0.5)

    if (!playerData.cash || playerData.cash < upgradePrice) {
      alert(
        `Not enough cash to upgrade! You need $${upgradePrice.toLocaleString()} but only have $${playerData.cash.toLocaleString()}`,
      )
      return
    }

    const newCash = playerData.cash - upgradePrice
    if (newCash < 0) {
      alert("Transaction failed: insufficient funds")
      return
    }

    const newNetWorth = calculateNetWorth(
      newCash,
      playerData.ownedProperties || [],
      playerData.holdings || [],
      playerData.stocks || [],
    )

    const updatedData = {
      ...playerData,
      cash: newCash,
      netWorth: newNetWorth,
      upgradedProperties: [...upgradedProperties, selectedBuilding],
    }

    onPlayerDataUpdate(updatedData)
    setSelectedBuilding(null)
  }

  const isOwned = selectedBuilding ? (playerData.ownedProperties || []).includes(selectedBuilding) : false
  const isUpgraded = selectedBuilding ? (playerData.upgradedProperties || []).includes(selectedBuilding) : false

  return (
    <>
      <div ref={containerRef} className="w-full h-full" />
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      {selectedBuilding && (
        <>
          <div className="hud-shield" onClick={() => setSelectedBuilding(null)} />
          <div
            className={`hud ${isDragging ? "dragging" : ""}`}
            style={{
              position: "fixed",
              left: hudPosition.x,
              top: hudPosition.y,
            }}
            onMouseDown={handleMouseDown}
            onTouchStart={handleTouchStart}
          >
            <div className="bg-slate-900/40 backdrop-blur-md p-6 rounded-lg border-4 border-amber-500 min-w-[400px]">
              <div className="w-full h-80 mb-4 overflow-hidden">
                <img
                  src={IMAGE_MAP[selectedBuilding] || "/placeholder.svg"}
                  alt={LABELS[selectedBuilding]}
                  className="w-full h-full object-contain"
                  draggable="false"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 mb-4">
                <button
                  onClick={handleBuy}
                  disabled={isOwned}
                  className={`px-4 py-3 font-mono font-bold text-sm rounded border-2 transition-colors ${
                    isOwned
                      ? "bg-gray-600 border-gray-500 text-gray-400 cursor-not-allowed"
                      : "bg-green-600 hover:bg-green-700 border-green-400 text-white"
                  }`}
                >
                  BUY
                </button>
                <button
                  onClick={handleSell}
                  disabled={!isOwned}
                  className={`px-4 py-3 font-mono font-bold text-sm rounded border-2 transition-colors ${
                    !isOwned
                      ? "bg-gray-600 border-gray-500 text-gray-400 cursor-not-allowed"
                      : "bg-red-600 hover:bg-red-700 border-red-400 text-white"
                  }`}
                >
                  SELL
                </button>
                <button
                  onClick={handleUpgrade}
                  disabled={!isOwned || isUpgraded}
                  className={`px-4 py-3 font-mono font-bold text-sm rounded border-2 transition-colors ${
                    isOwned && !isUpgraded
                      ? "bg-yellow-500 hover:bg-yellow-600 border-yellow-400 text-black"
                      : "bg-gray-600 border-gray-500 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  UPGRADE
                </button>
              </div>

              <div className="space-y-1 text-center">
                {isOwned ? (
                  <>
                    <span className="block text-blue-400 font-mono text-sm">✓ You own this property</span>
                    {isUpgraded && (
                      <span className="block text-yellow-400 font-mono text-sm">★ Upgraded (8% income)</span>
                    )}
                  </>
                ) : (
                  <span className="block text-gray-500 font-mono text-sm">You don't own this yet</span>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}
