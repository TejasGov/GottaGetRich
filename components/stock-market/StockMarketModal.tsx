"use client"

import { useState } from "react"
import { INITIAL_STOCKS } from "../../app/constants"
import type { Stock, Rumor } from "../../app/constants"
import { getDailyRumors } from "../../app/utils/newsService"
import type { PlayerData } from "@/lib/game-state"
import { advanceCycle } from "@/lib/game-logic"

import Portfolio from "./Portfolio"
import StockList from "./StockList"
import NewsFeed from "./NewsFeed"
import Room from "./Room"
import TradeDialog from "./TradeDialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency } from "@/lib/utils"

interface StockMarketModalProps {
  playerData: PlayerData
  onPlayerDataUpdate: (data: PlayerData) => void
  onClose: () => void
}

export default function StockMarketModal({ playerData, onPlayerDataUpdate, onClose }: StockMarketModalProps) {
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS)
  const [currentRumors, setCurrentRumors] = useState<Map<string, Rumor> | null>(null)
  const [boughtNews, setBoughtNews] = useState(false)
  const [isScam, setIsScam] = useState(false)
  const [tradeModal, setTradeModal] = useState<{
    stock: Stock
    mode: "buy" | "sell"
  } | null>(null)

  const { cash, holdings = [], netWorth, cycle } = playerData

  const portfolioValue = holdings.reduce((sum, holding) => {
    const stock = stocks.find((s) => s.symbol === holding.symbol)
    return sum + (stock ? stock.price * holding.shares : 0)
  }, 0)
  const newsCost = Math.floor(portfolioValue * 0.05) || 1000
  const successRate =
    netWorth <= 50000 ? 10 : netWorth <= 200000 ? 20 : netWorth <= 1000000 ? 35 : netWorth <= 10000000 ? 50 : 100

  const handleNextDay = () => {
    let updatedStocks = stocks
    if (currentRumors && !isScam) {
      updatedStocks = stocks.map((stock) => {
        const rumor = currentRumors.get(stock.symbol)
        if (rumor) {
          const newPrice = stock.price * (1 + rumor.impact)
          return {
            ...stock,
            price: Math.max(1, newPrice),
            change: rumor.impact,
          }
        }
        const randomChange = (Math.random() - 0.49) * 0.05
        return {
          ...stock,
          price: Math.max(1, stock.price * (1 + randomChange)),
          change: randomChange,
        }
      })
    } else {
      updatedStocks = stocks.map((stock) => {
        const randomChange = (Math.random() - 0.49) * 0.05
        return {
          ...stock,
          price: Math.max(1, stock.price * (1 + randomChange)),
          change: randomChange,
        }
      })
    }
    setStocks(updatedStocks)

    const updatedPlayerData = advanceCycle(playerData, updatedStocks)

    onPlayerDataUpdate(updatedPlayerData)

    setBoughtNews(false)
    setCurrentRumors(null)
    setIsScam(false)
  }

  const handleBuyNews = () => {
    if (cash < newsCost) {
      alert("Not enough cash!")
      return
    }

    const roll = Math.random() * 100
    let rumors = null
    if (roll > successRate) {
      setIsScam(true)
      rumors = new Map()
    } else {
      setIsScam(false)
      rumors = getDailyRumors(stocks, cycle)
    }

    setCurrentRumors(rumors)
    setBoughtNews(true)
    onPlayerDataUpdate({ ...playerData, cash: cash - newsCost, netWorth: netWorth - newsCost })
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
    let newHoldings = [...holdings]
    let newCash = cash

    if (mode === "buy") {
      if (total > cash) return

      newCash = cash - total
      const existingHolding = holdings.find((h) => h.symbol === stock.symbol)

      if (existingHolding) {
        const totalShares = existingHolding.shares + shares
        const newAvgCost = (existingHolding.avgCost * existingHolding.shares + total) / totalShares
        newHoldings = holdings.map((h) =>
          h.symbol === stock.symbol ? { ...h, shares: totalShares, avgCost: newAvgCost } : h,
        )
      } else {
        newHoldings.push({
          symbol: stock.symbol,
          shares,
          avgCost: stock.price,
        })
      }
    } else {
      const holding = holdings.find((h) => h.symbol === stock.symbol)
      if (!holding || shares > holding.shares) return

      newCash = cash + total
      if (shares === holding.shares) {
        newHoldings = holdings.filter((h) => h.symbol !== stock.symbol)
      } else {
        newHoldings = holdings.map((h) => (h.symbol === stock.symbol ? { ...h, shares: h.shares - shares } : h))
      }
    }

    onPlayerDataUpdate({
      ...playerData,
      cash: newCash,
      holdings: newHoldings,
    })

    setTradeModal(null)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm font-mono">
      <div className="relative bg-slate-900/90 backdrop-blur-md p-6 rounded-lg border-4 border-amber-500 w-full max-w-6xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-4 pb-4 border-b-2 border-slate-700">
          <div className="flex items-center gap-6 text-white">
            <h2 className="text-3xl font-bold text-amber-400">Stock Market</h2>
            <div>
              <span className="text-gray-400">Cycle:</span> {cycle}
            </div>
            <div>
              <span className="text-gray-400">Cash:</span> {formatCurrency(cash)}
            </div>
            <div>
              <span className="text-gray-400">Net Worth:</span> {formatCurrency(netWorth)}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleNextDay} className="bg-green-600 hover:bg-green-700 text-white font-bold">
              Next Cycle
            </Button>
            <Button onClick={onClose} variant="ghost" className="text-gray-400 hover:bg-slate-700 hover:text-white">
              ✕
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <Tabs defaultValue="market" className="w-full text-white">
            <TabsList className="grid w-full grid-cols-4 bg-slate-800">
              <TabsTrigger value="market">Market</TabsTrigger>
              <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
              <TabsTrigger value="news">News</TabsTrigger>
              <TabsTrigger value="room">My Room</TabsTrigger>
            </TabsList>
            <TabsContent value="market" className="mt-4">
              <StockList stocks={stocks} onBuy={handleBuy} />
            </TabsContent>
            <TabsContent value="portfolio" className="mt-4">
              <Portfolio holdings={holdings} stocks={stocks} onBuy={handleBuy} onSell={handleSell} />
            </TabsContent>
            <TabsContent value="news" className="mt-4">
              <NewsFeed
                rumors={boughtNews ? currentRumors : null}
                isScam={isScam}
                onBuyNews={handleBuyNews}
                newsCost={newsCost}
                successRate={successRate}
              />
            </TabsContent>
            <TabsContent value="room" className="mt-4">
              <Room netWorth={netWorth} />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {tradeModal && (
        <TradeDialog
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
