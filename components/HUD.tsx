"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import type { PlayerData } from "@/lib/game-state"
import { formatCurrency } from "@/lib/utils"
import Portfolio from "./stock-market/Portfolio"
import StockList from "./stock-market/StockList"
import NewsFeed from "./stock-market/NewsFeed"
import Room from "./stock-market/Room"
import TradeModal from "./stock-market/TradeModal"
import { INITIAL_STOCKS } from "@/app/constants"
import type { Stock, Holding, Rumor } from "@/app/types"
import { getDailyRumors } from "@/app/utils/newsService"
import { calculateProgressiveTax, getPropertyPrice, advanceCycle } from "@/lib/game-logic"

interface HUDProps {
  playerData: PlayerData
  onPlayerDataUpdate?: (data: PlayerData) => void
  isStockMarketOpen?: boolean
  onStockMarketClose?: () => void
}

export default function HUD({
  playerData,
  onPlayerDataUpdate,
  isStockMarketOpen = false,
  onStockMarketClose,
}: HUDProps) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)
  const [incomeGain, setIncomeGain] = useState<number | null>(null)
  const [showIncomeGain, setShowIncomeGain] = useState(false)
  const [currentGrossIncome, setCurrentGrossIncome] = useState(0)
  const [currentTax, setCurrentTax] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)

  const [showCashModal, setShowCashModal] = useState(false)
  const [cashInput, setCashInput] = useState("")
  const [showRemoveCashModal, setShowRemoveCashModal] = useState(false)
  const [removeCashInput, setRemoveCashInput] = useState("")

  const [stockMarketDay, setStockMarketDay] = useState(1)
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [rumors, setRumors] = useState<Rumor[]>([])
  const [paidForNews, setPaidForNews] = useState(false)
  const [showTradeModal, setShowTradeModal] = useState(false)
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null)
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy")

  const handleBuyStock = (stock: Stock) => {
    setSelectedStock(stock)
    setTradeType("buy")
    setShowTradeModal(true)
  }

  const handleSellStock = (stock: Stock) => {
    setSelectedStock(stock)
    setTradeType("sell")
    setShowTradeModal(true)
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    const ownedProperties = playerData.ownedProperties || []
    const upgradedProperties = playerData.upgradedProperties || []
    let propertyIncome = 0

    ownedProperties.forEach((property: string) => {
      const propertyPrice = getPropertyPrice(property)
      const incomeRate = upgradedProperties.includes(property) ? 0.08 : 0.045
      propertyIncome += Math.floor(propertyPrice * incomeRate)
    })

    const grossIncome = playerData.baseSalary + propertyIncome
    const taxAmount = calculateProgressiveTax(grossIncome)

    setCurrentGrossIncome(grossIncome)
    setCurrentTax(taxAmount)
  }, [playerData])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isMenuOpen])

  const handleSaveGame = () => {
    const saveData = {
      at: Date.now(),
      playerData,
    }
    localStorage.setItem("citygame.save", JSON.stringify(saveData))
    alert("Game saved successfully!")
    setIsMenuOpen(false)
  }

  const handleAdvanceCycle = () => {
    const updatedData = advanceCycle(playerData, stocks)

    const netIncome = updatedData.cash - playerData.cash

    setIncomeGain(netIncome)
    setShowIncomeGain(true)

    setTimeout(() => {
      setShowIncomeGain(false)
    }, 3000)

    if (onPlayerDataUpdate) {
      onPlayerDataUpdate(updatedData)
    }

    setIsMenuOpen(false)
  }

  const handleEditAvatar = () => {
    router.push("/setup")
  }

  const handleResetGame = () => {
    setShowResetModal(true)
  }

  const confirmReset = () => {
    localStorage.removeItem("pixel_city_player_data")

    localStorage.removeItem("citygame.player")
    localStorage.removeItem("citygame.save")
    localStorage.removeItem("citygame.setup.v2")

    window.location.href = "/"
  }

  const handleAddCash = () => {
    setShowCashModal(true)
  }

  const confirmAddCash = () => {
    const amount = Number.parseInt(cashInput)
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid positive number")
      return
    }

    const updatedData = {
      ...playerData,
      cash: playerData.cash + amount,
      netWorth: playerData.netWorth + amount,
    }
    if (onPlayerDataUpdate) onPlayerDataUpdate(updatedData)

    setShowCashModal(false)
    setCashInput("")
  }

  const handleRemoveCash = () => {
    setShowRemoveCashModal(true)
  }

  const confirmRemoveCash = () => {
    const amount = Number.parseInt(removeCashInput)

    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid positive number")
      return
    }

    if (amount > playerData.cash) {
      alert("You don't have that much cash!")
      return
    }

    const updatedData = {
      ...playerData,
      cash: playerData.cash - amount,
      netWorth: playerData.netWorth - amount,
    }

    if (onPlayerDataUpdate) {
      onPlayerDataUpdate(updatedData)
    }

    setShowRemoveCashModal(false)
    setRemoveCashInput("")
  }

  const handleTrade = (quantity: number) => {
    if (!selectedStock) return

    if (tradeType === "buy") {
      const cost = selectedStock.price * quantity
      if (cost > playerData.cash) {
        alert("Not enough cash!")
        return
      }

      const newCash = playerData.cash - cost
      const ownedProperties = playerData.ownedProperties || []
      const propertyValue = ownedProperties.reduce((sum, property) => sum + getPropertyPrice(property), 0)

      const existingHolding = holdings.find((h) => h.symbol === selectedStock.symbol)
      let newHoldings: Holding[]
      if (existingHolding) {
        const newAvgCost =
          (existingHolding.avgCost * existingHolding.shares + cost) / (existingHolding.shares + quantity)
        newHoldings = holdings.map((h) =>
          h.symbol === selectedStock.symbol ? { ...h, shares: h.shares + quantity, avgCost: newAvgCost } : h,
        )
      } else {
        newHoldings = [...holdings, { symbol: selectedStock.symbol, shares: quantity, avgCost: selectedStock.price }]
      }

      const stockHoldingsValue = newHoldings.reduce((sum, h) => {
        const stock = stocks.find((s: any) => s.symbol === h.symbol)
        return sum + (stock ? stock.price * h.shares : 0)
      }, 0)

      const newNetWorth = newCash + propertyValue + stockHoldingsValue

      const updatedData = {
        ...playerData,
        cash: newCash,
        netWorth: newNetWorth,
      }
      if (onPlayerDataUpdate) onPlayerDataUpdate(updatedData)
      setHoldings(newHoldings)
    } else {
      const holding = holdings.find((h) => h.symbol === selectedStock.symbol)
      if (!holding || holding.shares < quantity) {
        alert("Not enough shares!")
        return
      }

      const proceeds = selectedStock.price * quantity
      const newCash = playerData.cash + proceeds
      const ownedProperties = playerData.ownedProperties || []
      const propertyValue = ownedProperties.reduce((sum, property) => sum + getPropertyPrice(property), 0)

      let newHoldings: Holding[]
      if (holding.shares === quantity) {
        newHoldings = holdings.filter((h) => h.symbol !== selectedStock.symbol)
      } else {
        newHoldings = holdings.map((h) =>
          h.symbol === selectedStock.symbol ? { ...h, shares: h.shares - quantity } : h,
        )
      }

      const stockHoldingsValue = newHoldings.reduce((sum, h) => {
        const stock = stocks.find((s: any) => s.symbol === h.symbol)
        return sum + (stock ? stock.price * h.shares : 0)
      }, 0)

      const newNetWorth = newCash + propertyValue + stockHoldingsValue

      const updatedData = {
        ...playerData,
        cash: newCash,
        netWorth: newNetWorth,
      }
      if (onPlayerDataUpdate) {
        onPlayerDataUpdate(updatedData)
      }

      setHoldings(newHoldings)
    }

    setShowTradeModal(false)
  }

  const handleBuyNews = () => {
    const newsCost = 1000
    if (playerData.cash < newsCost) {
      alert("Not enough cash!")
      return
    }

    const scamChance = playerData.netWorth < 200000 ? 0.8 : playerData.netWorth < 500000 ? 0.5 : 0.2
    const isScam = Math.random() < scamChance

    const updatedData = {
      ...playerData,
      cash: playerData.cash - newsCost,
    }
    if (onPlayerDataUpdate) onPlayerDataUpdate(updatedData)

    if (isScam) {
      setRumors([
        {
          symbol: "SCAM",
          message: "YOU HAVE BEEN SCAMMED!\n\nYour intel was bogus. Better luck next time, rookie.",
          impact: 0,
        },
      ])
    } else {
      const newRumors = getDailyRumors()
      setRumors(newRumors)
    }

    setPaidForNews(true)
  }

  const handleNextDay = () => {
    if (paidForNews) {
      const updatedStocks = stocks.map((stock) => {
        const rumor = rumors.find((r) => r.symbol === stock.symbol)
        if (rumor && rumor.symbol !== "SCAM") {
          const change = stock.price * rumor.impact
          return { ...stock, price: Math.max(1, Math.round(stock.price + change)) }
        }
        return stock
      })
      setStocks(updatedStocks)
    }

    setStockMarketDay(stockMarketDay + 1)
    setRumors([])
    setPaidForNews(false)
  }

  const stockMarketCash = playerData.cash
  const holdingsValue = holdings.reduce((sum, h) => {
    const stock = stocks.find((s) => s.symbol === h.symbol)
    return sum + (stock ? stock.price * h.shares : 0)
  }, 0)
  const stockMarketNetWorth = stockMarketCash + holdingsValue

  if (!mounted) return null

  if (isStockMarketOpen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
        <div className="w-full max-w-7xl h-[90vh] bg-background/95 backdrop-blur-md border-4 border-amber-400 rounded-lg shadow-2xl animate-in zoom-in duration-300 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b-2 border-border bg-blue-600/80 backdrop-blur-sm">
            <h1 className="text-2xl font-mono font-bold text-white">PIXEL TRADER 95</h1>
            <div className="flex items-center gap-4">
              <div className="font-mono text-white">
                <span className="text-sm">Day: {stockMarketDay}</span>
                <span className="ml-4">Cash: {formatCurrency(stockMarketCash)}</span>
                <span className="ml-4">Net Worth: {formatCurrency(stockMarketNetWorth)}</span>
              </div>
              <button
                onClick={handleAddCash}
                className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white font-mono font-bold text-sm rounded border-2 border-green-400 transition-colors"
              >
                ADD $
              </button>
              <button
                onClick={handleRemoveCash}
                className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-mono font-bold text-sm rounded border-2 border-red-400 transition-colors"
              >
                REMOVE $
              </button>
              <button
                onClick={handleNextDay}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-mono font-bold rounded border-2 border-green-400 transition-colors"
              >
                Next Day
              </button>
              <button
                onClick={onStockMarketClose}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-mono font-bold rounded border-2 border-red-400 transition-colors"
              >
                CLOSE
              </button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-2 gap-4 p-4 overflow-auto">
            <Portfolio stocks={stocks} holdings={holdings} />
            <StockList stocks={stocks} onBuy={handleBuyStock} onSell={handleSellStock} holdings={holdings} />
            <NewsFeed rumors={rumors} paidForNews={paidForNews} onBuyNews={handleBuyNews} />
            <Room netWorth={stockMarketNetWorth} />
          </div>

          {showTradeModal && selectedStock && (
            <TradeModal
              stock={selectedStock}
              type={tradeType}
              cash={stockMarketCash}
              holding={holdings.find((h) => h.symbol === selectedStock.symbol)}
              onTrade={handleTrade}
              onClose={() => setShowTradeModal(false)}
            />
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <div
        ref={menuRef}
        className="fixed top-4 left-4 z-50 bg-slate-900/90 backdrop-blur-sm border-4 border-slate-600 rounded-lg p-4 min-w-[250px] cursor-pointer hover:border-amber-400 transition-colors"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <div className="flex items-center gap-3 mb-4 pb-3 border-b-2 border-slate-600">
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-amber-400 flex-shrink-0">
            <img
              src={playerData.avatar || "/placeholder.svg"}
              alt={playerData.username}
              className="w-full h-full object-cover"
              draggable="false"
            />
          </div>
          <div>
            <p className="text-white font-mono font-bold text-lg">{playerData.username}</p>
            <p className="text-gray-400 font-mono text-xs">{playerData.career}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-mono text-sm">Cash:</span>
            <span className="text-green-400 font-mono font-bold text-lg">{formatCurrency(playerData.cash)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-mono text-sm">Net Worth:</span>
            <span className="text-yellow-400 font-mono font-bold text-lg">{formatCurrency(playerData.netWorth)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t-2 border-slate-700">
            <span className="text-gray-300 font-mono text-sm">Cycle:</span>
            <span className="text-blue-400 font-mono font-bold text-lg">{playerData.cycle}</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-gray-300 font-mono text-xs">Income:</span>
            <span className="text-green-400 font-mono font-bold text-sm">+{formatCurrency(currentGrossIncome)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-300 font-mono text-xs">Tax:</span>
            <span className="text-red-400 font-mono font-bold text-sm">-{formatCurrency(currentTax)}</span>
          </div>
        </div>

        {isMenuOpen && (
          <div
            className="absolute top-full left-0 mt-2 w-full bg-slate-800 border-4 border-amber-400 rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="w-full px-4 py-3 text-left font-mono text-sm text-white hover:bg-green-500 hover:text-black transition-colors font-bold"
              onClick={handleAdvanceCycle}
            >
              Advance to Next Cycle
            </button>
            <button
              className="w-full px-4 py-3 text-left font-mono text-sm text-white hover:bg-green-500 hover:text-black transition-colors border-t-2 border-slate-600 font-bold"
              onClick={handleAddCash}
            >
              Add Cash (Demo)
            </button>
            <button
              className="w-full px-4 py-3 text-left font-mono text-sm text-white hover:bg-red-500 hover:text-black transition-colors border-t-2 border-slate-600 font-bold"
              onClick={handleRemoveCash}
            >
              Remove Cash (Demo)
            </button>
            <button
              className="w-full px-4 py-3 text-left font-mono text-sm text-white hover:bg-amber-400 hover:text-black transition-colors border-t-2 border-slate-600"
              onClick={handleSaveGame}
            >
              Save Game
            </button>
            <button
              className="w-full px-4 py-3 text-left font-mono text-sm text-white hover:bg-amber-400 hover:text-black transition-colors border-t-2 border-slate-600"
              onClick={handleResetGame}
            >
              Reset
            </button>
            <button
              className="w-full px-4 py-3 text-left font-mono text-sm text-white hover:bg-amber-400 hover:text-black transition-colors border-t-2 border-slate-600"
              onClick={handleEditAvatar}
            >
              Edit Avatar
            </button>
          </div>
        )}
      </div>

      {showCashModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]"
          onClick={() => setShowCashModal(false)}
        >
          <div
            className="bg-slate-900 border-4 border-green-500 rounded-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-mono font-bold text-xl mb-4 uppercase text-center text-green-400">Add Cash (Demo)</h2>
            <p className="font-mono text-sm text-gray-300 mb-4 text-center">
              Enter the amount of cash you want to add:
            </p>
            <input
              type="number"
              value={cashInput}
              onChange={(e) => setCashInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  confirmAddCash()
                }
              }}
              placeholder="e.g., 50000"
              className="w-full px-4 py-3 bg-slate-800 border-2 border-slate-600 rounded text-white font-mono text-lg mb-6 focus:outline-none focus:border-green-400"
              autoFocus
            />
            <div className="flex gap-4">
              <button
                onClick={confirmAddCash}
                className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-700 text-white font-mono font-bold rounded border-2 border-green-400 transition-colors"
              >
                Add Cash
              </button>
              <button
                onClick={() => {
                  setShowCashModal(false)
                  setCashInput("")
                }}
                className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-mono font-bold rounded border-2 border-slate-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showRemoveCashModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]"
          onClick={() => setShowRemoveCashModal(false)}
        >
          <div
            className="bg-slate-900 border-4 border-red-500 rounded-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-mono font-bold text-xl mb-4 uppercase text-center text-red-400">Remove Cash (Demo)</h2>
            <p className="font-mono text-sm text-gray-300 mb-4 text-center">
              Enter the amount of cash you want to remove:
            </p>
            <input
              type="number"
              value={removeCashInput}
              onChange={(e) => setRemoveCashInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  confirmRemoveCash()
                }
              }}
              placeholder="e.g., 10000"
              className="w-full px-4 py-3 bg-slate-800 border-2 border-slate-600 rounded text-white font-mono text-lg mb-6 focus:outline-none focus:border-red-400"
              autoFocus
            />
            <div className="flex gap-4">
              <button
                onClick={confirmRemoveCash}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-mono font-bold rounded border-2 border-red-400 transition-colors"
              >
                Remove Cash
              </button>
              <button
                onClick={() => {
                  setShowRemoveCashModal(false)
                  setRemoveCashInput("")
                }}
                className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-mono font-bold rounded border-2 border-slate-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showResetModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100]"
          onClick={() => setShowResetModal(false)}
        >
          <div
            className="bg-slate-900 border-4 border-red-500 rounded-lg p-6 max-w-md w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-mono font-bold text-xl mb-4 uppercase text-center text-red-500">Warning!</h2>
            <p className="font-mono text-sm text-gray-300 mb-6 text-center leading-relaxed">
              This will delete all your game data including your profile and progress. This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button
                onClick={confirmReset}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-mono font-bold rounded border-2 border-red-400 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={() => setShowResetModal(false)}
                className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-mono font-bold rounded border-2 border-slate-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
