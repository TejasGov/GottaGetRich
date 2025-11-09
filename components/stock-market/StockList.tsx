"use client"

import type { Stock } from "../../app/constants"
import { Button } from "@/components/ui/button"

interface StockListProps {
  stocks: Stock[]
  onBuy: (symbol: string) => void
}

export default function StockList({ stocks, onBuy }: StockListProps) {
  return (
    <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
      {stocks.map((stock) => (
        <div key={stock.symbol} className="border-2 border-slate-700 p-3 bg-slate-800 rounded-lg">
          <div className="flex items-center justify-between gap-2">
            <div className="flex-1">
              <div className="text-xl font-bold">{stock.symbol}</div>
              <div className="text-sm text-gray-400">{stock.name}</div>
            </div>
            <div className="text-right">
              <div className="text-xl">${stock.price.toFixed(2)}</div>
              <div className={`text-sm font-bold ${stock.change >= 0 ? "text-green-500" : "text-red-500"}`}>
                {stock.change >= 0 ? "+" : ""}
                {(stock.change * 100).toFixed(2)}%
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => onBuy(stock.symbol)}
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                BUY
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
