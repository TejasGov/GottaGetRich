"use client"

import { useState } from "react"
import HUD from "./HUD"
import CityCanvas from "./CityCanvas"
import ThemeToggle from "./ThemeToggle"
import StockMarketModal from "./stock-market/StockMarketModal"
import type { PlayerData } from "@/lib/game-state"

interface CityPageProps {
  playerData: PlayerData
}

export default function CityPage({ playerData: initialPlayerData }: CityPageProps) {
  const [gameStarted, setGameStarted] = useState(false)
  const [playerData, setPlayerData] = useState<PlayerData>({
    ...initialPlayerData,
    holdings: initialPlayerData.holdings || [],
  })
  const [showInfo, setShowInfo] = useState(false)
  const [showStockMarket, setShowStockMarket] = useState(false)

  const handlePlayerDataUpdate = (updatedData: PlayerData) => {
    const dataWithHoldings = {
      ...updatedData,
      holdings: updatedData.holdings || [],
    }
    setPlayerData(dataWithHoldings)
    localStorage.setItem("pixel_city_player_data", JSON.stringify(dataWithHoldings))
  }

  if (gameStarted) {
    return (
      <div className="map-container relative w-screen h-screen overflow-hidden bg-slate-900">
        <HUD playerData={playerData} onPlayerDataUpdate={handlePlayerDataUpdate} />
        <ThemeToggle />
        <CityCanvas
          playerData={playerData}
          onPlayerDataUpdate={handlePlayerDataUpdate}
          onStockMarketOpen={() => setShowStockMarket(true)}
        />

        {showStockMarket && (
          <StockMarketModal
            playerData={playerData}
            onPlayerDataUpdate={handlePlayerDataUpdate}
            onClose={() => setShowStockMarket(false)}
          />
        )}
      </div>
    )
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/big-city.jpg')",
          filter: "blur(1px)",
        }}
      />

      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
        }}
      />

      <HUD playerData={playerData} />

      <div className="relative z-10 flex items-center justify-center h-full">
        <div className="bg-slate-900/80 backdrop-blur-sm p-8 rounded-lg border-4 border-slate-600 text-center">
          <button
            onClick={() => setShowInfo(true)}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold rounded-full border-2 border-blue-400 transition-colors"
            title="Game Rules"
          >
            i
          </button>

          <h1 className="text-4xl font-bold text-white font-mono mb-4">WELCOME TO THE CITY</h1>
          <p className="text-gray-300 font-mono text-lg">Your journey begins here, {playerData.username}!</p>
          <p className="text-green-400 font-mono text-xl mt-4">Starting Bonus: $60,000</p>

          <button
            onClick={() => setGameStarted(true)}
            className="mt-6 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-lg rounded border-2 border-blue-400 transition-colors shadow-lg hover:shadow-blue-500/50"
          >
            START THE GAME
          </button>
        </div>
      </div>

      {showInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative bg-slate-900/90 backdrop-blur-md p-8 rounded-lg border-4 border-amber-500 max-w-2xl max-h-[80vh] overflow-y-auto">
            <button
              onClick={() => setShowInfo(false)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-mono font-bold rounded border-2 border-red-400 transition-colors"
            >
              ✕
            </button>

            <h2 className="text-3xl font-bold text-amber-400 font-mono mb-6 text-center">GAME RULES</h2>

            <div className="text-gray-200 font-mono text-sm space-y-4 text-left">
              <div>
                <h3 className="text-xl font-bold text-blue-400 mb-2">📊 PORTFOLIO GROWTH</h3>
                <p>You grow your portfolio over cycles.</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-green-400 mb-2">💰 INCOME PER CYCLE</h3>
                <p>Each cycle you get your base pay + possible rent from properties + gains from stocks.</p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-emerald-400 mb-2">🏢 PROPERTY INCOME</h3>
                <p className="mb-2">
                  Each property you own generates{" "}
                  <span className="text-yellow-400 font-bold">4.5% of its value per cycle</span> as taxable income:
                </p>
                <ul className="list-disc list-inside ml-4 space-y-1 text-xs">
                  <li>Basic House ($120,000) → $5,400/cycle</li>
                  <li>Apartment ($500,000) → $22,500/cycle</li>
                  <li>Comet Coffee ($700,000) → $31,500/cycle</li>
                  <li>ADS Theatre ($820,000) → $36,900/cycle</li>
                  <li>CryMart ($1,000,000) → $45,000/cycle</li>
                  <li>HealMe ($1,000,000) → $45,000/cycle</li>
                  <li>F&U ($1,200,000) → $54,000/cycle</li>
                  <li>Hotel ($1,500,000) → $67,500/cycle</li>
                  <li>LoudArena ($1,900,000) → $85,500/cycle</li>
                  <li>Broke Builders ($2,000,000) → $90,000/cycle</li>
                  <li>BrainRot ($2,400,000) → $108,000/cycle</li>
                  <li>I.C.M. ($2,600,000) → $117,000/cycle</li>
                  <li>EdisonCars ($3,500,000) → $157,500/cycle</li>
                  <li>Big Bank ($4,500,000) → $202,500/cycle</li>
                  <li>closedAI ($5,000,000) → $225,000/cycle</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-yellow-400 mb-2">⭐ PROPERTY UPGRADES</h3>
                <p className="mb-2">
                  Like Monopoly, you can upgrade properties you own for{" "}
                  <span className="text-amber-400 font-bold">50% of the building price</span>:
                </p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>
                    Upgrade cost = <span className="text-green-400">1/2 of original purchase price</span>
                  </li>
                  <li>
                    Upgraded properties generate <span className="text-yellow-400 font-bold">8% income per cycle</span>{" "}
                    (instead of 4.5%)
                  </li>
                  <li>
                    Upgrade adds a <span className="text-amber-400">+3.5% bonus</span> to base income
                  </li>
                  <li>Example: Upgraded Hotel ($1.5M) → $120,000/cycle (instead of $67,500)</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-red-400 mb-2">📉 TAXES</h3>
                <p>Each cycle you pay tax based on your total capital gain IN THAT CYCLE:</p>
                <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                  <li>$5,000 - $7,500: 15% tax</li>
                  <li>$7,501 - $22,500: 21% tax</li>
                  <li>$22,501 - $50,000: 30% tax</li>
                  <li>$50,001 - $125,000: 37.5% tax</li>
                  <li>$125,001 - $500,000: 45% tax</li>
                  <li>Above $500,000: 30% tax (you're rich!)</li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-bold text-purple-400 mb-2">📈 INVESTMENT OPTIONS</h3>
                <p>
                  You can invest in stocks, buy properties, or safely keep your money in gold bonds to grow your
                  portfolio.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-yellow-400 mb-2">🎲 RANDOM EVENTS</h3>
                <p>
                  There will be some random events which might or might not happen with you which will impact your
                  capital wealth in different ways.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-cyan-400 mb-2">🏠 ROOM UPGRADES</h3>
                <p>
                  You start from a basic room since you are in heavy student debt, but as your net worth grows your room
                  upgrades:
                </p>
                <ul className="list-disc list-inside ml-4 mt-2 space-y-1">
                  <li>$0 - $25,000: Tier 1 Room (Basic) - Rent: $200/cycle</li>
                  <li>$25,001 - $50,000: Tier 2 Room - Rent: $500/cycle</li>
                  <li>$50,001 - $100,000: Tier 3 Room - Rent: $1,000/cycle</li>
                  <li>$100,001 - $500,000: Tier 4 Room - Rent: $2,000/cycle</li>
                  <li>$500,001 - $1,000,000: Tier 5 Room - Rent: $3,500/cycle</li>
                  <li>Net Worth &gt; $1,000,000: Tier 6 Room (Luxury) - Rent: $5,000/cycle</li>
                </ul>
              </div>

              <p className="text-center text-amber-400 font-bold text-lg mt-6">ALL THE BEST TYCOON!</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
