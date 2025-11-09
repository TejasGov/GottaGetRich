"use client"

import { useState } from "react"
import type { Stock } from "../../app/constants"

interface TradeModalProps {
  stock: Stock
  mode: "buy" | "sell"
  cash: number
  maxShares: number
  onConfirm: (shares: number) => void
  onCancel: () => void
}

export default function TradeModal({ stock, mode, cash, maxShares, onConfirm, onCancel }: TradeModalProps) {
  const [shares, setShares] = useState(1)

  const total = shares * stock.price
  const canAfford = mode === "buy" ? total <= cash : shares <= maxShares

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50">
      <div
        className="bg-white/30 backdrop-blur-lg border-4 border-white/50 p-4 min-w-[400px]"
        style={{ boxShadow: "8px 8px 0 rgba(0,0,0,0.3)" }}
      >
        <div className="bg-[#000080]/90 backdrop-blur-md text-white px-2 py-1 mb-4">
          <span className="font-['VT323'] text-2xl">
            {mode === "buy" ? "BUY" : "SELL"} {stock.symbol}
          </span>
        </div>

        <div className="space-y-4 font-['VT323'] text-lg text-black">
          <div>Price: ${stock.price.toFixed(2)}</div>

          <div>
            <label className="block mb-2">Shares:</label>
            <input
              type="number"
              min="1"
              max={mode === "sell" ? maxShares : Math.floor(cash / stock.price)}
              value={shares}
              onChange={(e) => setShares(Math.max(1, Number.parseInt(e.target.value) || 1))}
              className="w-full p-2 border-2 border-black/50 font-['VT323'] text-xl bg-white/50 backdrop-blur-sm"
            />
          </div>

          <div>Total: ${total.toFixed(2)}</div>

          {!canAfford && (
            <div className="text-red-700 font-bold">
              {mode === "buy" ? "Insufficient funds!" : "Not enough shares!"}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={() => onConfirm(shares)}
              disabled={!canAfford}
              className="flex-1 px-4 py-2 bg-[#00ff00] border-2 border-black font-['VT323'] text-xl disabled:bg-gray-400 disabled:cursor-not-allowed"
              style={{
                boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)",
              }}
            >
              CONFIRM
            </button>
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-[#ff0000] text-white border-2 border-black font-['VT323'] text-xl"
              style={{
                boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)",
              }}
            >
              CANCEL
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
