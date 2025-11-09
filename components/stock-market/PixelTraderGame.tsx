"use client"

import { useState } from "react"
import { INITIAL_STOCKS } from "../../app/constants"
import type { Stock, Holding, Rumor } from "../../app/constants"
import { getDailyRumors } from "../../app/utils/newsService"
import Window from "./Window"
import Portfolio from "./Portfolio"
import StockList from "./StockList"
import NewsFeed from "./NewsFeed"
import Room from "./Room"
import TradeModal from "./TradeModal"

interface PixelTraderGameProps {
  onClose: () => void
}

export default function PixelTraderGame({ onClose }: PixelTraderGameProps) {
  const [day, setDay] = useState(1)
  const [cash, setCash] = useState(100000)
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS)
  const [holdings, setHoldings] = useState<Holding[]>([])
  const [currentRumors, setCurrentRumors] = useState<Map<string, Rumor> | null>(null)
  const [boughtNews, setBoughtNews] = useState(false)
  const [isScam, setIsScam] = useState(false)
  const [tradeModal, setTradeModal] = useState<{ stock: Stock; mode: "buy" | "sell" } | null>(null)
  const [theme, setTheme] = useState<"light" | "dark">("light")

  // Calculate net worth
  const portfolioValue = holdings.reduce((sum, holding) => {
    const stock = stocks.find((s) => s.symbol === holding.symbol)
    return sum + (stock ? stock.price * holding.shares : 0)
  }, 0)
  const netWorth = cash + portfolioValue

  // Calculate news cost and success rate
  const newsCost = Math.floor(portfolioValue * 0.05) || 1000
  const successRate =
    netWorth <= 50000 ? 10 : netWorth <= 200000 ? 20 : netWorth <= 1000000 ? 35 : netWorth <= 10000000 ? 50 : 100

  const handleNextDay = () => {
    // Apply rumor impacts to stock prices
    if (currentRumors && !isScam) {
      const updatedStocks = stocks.map((stock) => {
        const rumor = currentRumors.get(stock.symbol)
        if (rumor) {
          const newPrice = stock.price * (1 + rumor.impact)
          return {
            ...stock,
            price: Math.max(1, newPrice),
            change: rumor.impact,
          }
        }
        return stock
      })
      setStocks(updatedStocks)
    }

    // Reset for new day
    setDay(day + 1)
    setBoughtNews(false)
    setCurrentRumors(null)
    setIsScam(false)
  }

  const handleBuyNews = () => {
    if (cash < newsCost) {
      alert("Not enough cash!")
      return
    }

    setCash(cash - newsCost)
    setBoughtNews(true)

    // Determine if scammed
    const roll = Math.random() * 100
    if (roll > successRate) {
      setIsScam(true)
      setCurrentRumors(new Map())
    } else {
      const rumors = getDailyRumors(stocks, day)
      setCurrentRumors(rumors)
    }
  }

  const handleBuy = (symbol: string) => {
    const stock = stocks.find((s) => s.symbol === symbol)
    if (stock) {
      setTradeModal({ stock, mode: "buy" })
    }
  }

  const handleSell = (symbol: string) => {
    const stock = stocks.find((s) => s.symbol === symbol)
    const holding = holdings.find((h) => h.symbol === symbol)
    if (stock && holding) {
      setTradeModal({ stock, mode: "sell" })
    }
  }

  const handleTradeConfirm = (shares: number) => {
    if (!tradeModal) return

    const { stock, mode } = tradeModal
    const total = shares * stock.price

    if (mode === "buy") {
      if (total > cash) return

      setCash(cash - total)
      const existingHolding = holdings.find((h) => h.symbol === stock.symbol)

      if (existingHolding) {
        const totalShares = existingHolding.shares + shares
        const newAvgCost = (existingHolding.avgCost * existingHolding.shares + total) / totalShares
        setHoldings(
          holdings.map((h) => (h.symbol === stock.symbol ? { ...h, shares: totalShares, avgCost: newAvgCost } : h)),
        )
      } else {
        setHoldings([...holdings, { symbol: stock.symbol, shares, avgCost: stock.price }])
      }
    } else {
      const holding = holdings.find((h) => h.symbol === stock.symbol)
      if (!holding || shares > holding.shares) return

      setCash(cash + total)
      if (shares === holding.shares) {
        setHoldings(holdings.filter((h) => h.symbol !== stock.symbol))
      } else {
        setHoldings(holdings.map((h) => (h.symbol === stock.symbol ? { ...h, shares: h.shares - shares } : h)))
      }
    }

    setTradeModal(null)
  }

  const handleAddCash = () => {
    setCash(cash + 10000)
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=VT323&display=swap');
      `}</style>

      {/* Header */}
      <div className="bg-[#000080]/90 backdrop-blur-md text-white p-2 flex items-center justify-between border-b-4 border-black/50">
        <div className="flex items-center gap-6 font-['VT323'] text-2xl">
          <div>Day: {day}</div>
          <div>Cash: ${cash.toLocaleString()}</div>
          <div>Net Worth: ${netWorth.toLocaleString()}</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleAddCash}
            className="px-4 py-2 bg-[#00ff00] text-black border-2 border-white font-['VT323'] text-xl hover:bg-[#00dd00]"
            style={{
              boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)",
            }}
          >
            + Cash
          </button>
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="px-4 py-2 bg-[#c0c0c0] border-2 border-white font-['VT323'] text-xl hover:bg-[#dfdfdf]"
            style={{
              boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)",
            }}
          >
            Theme
          </button>
          <button
            onClick={handleNextDay}
            className="px-6 py-2 bg-[#00ff00] text-black border-2 border-white font-['VT323'] text-2xl font-bold hover:bg-[#00dd00]"
            style={{
              boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)",
            }}
          >
            Next Day
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#ff0000] text-white border-2 border-white font-['VT323'] text-xl hover:bg-[#dd0000]"
            style={{
              boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.3), inset -2px -2px 0 rgba(0,0,0,0.5)",
            }}
          >
            X
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-2 gap-4 p-4 h-[calc(100vh-80px)]">
        {/* Portfolio */}
        <Window title="Portfolio" className="h-full">
          <Portfolio holdings={holdings} stocks={stocks} />
        </Window>

        {/* Market Stocks */}
        <Window title="Market Stocks" className="h-full">
          <StockList stocks={stocks} onBuy={handleBuy} onSell={handleSell} />
        </Window>

        {/* News Feed */}
        <Window title="News Feed" className="h-full">
          <NewsFeed
            rumors={boughtNews ? currentRumors : null}
            isScam={isScam}
            onBuyNews={handleBuyNews}
            newsCost={newsCost}
            successRate={successRate}
          />
        </Window>

        {/* My Room */}
        <Window title="My Room" className="h-full">
          <Room netWorth={netWorth} />
        </Window>
      </div>

      {/* Trade Modal */}
      {tradeModal && (
        <TradeModal
          stock={tradeModal.stock}
          mode={tradeModal.mode}
          cash={cash}
          maxShares={holdings.find((h) => h.symbol === tradeModal.stock.symbol)?.shares || 0}
          onConfirm={handleTradeConfirm}
          onCancel={() => setTradeModal(null)}
        />
      )}
    </div>
  )
}
