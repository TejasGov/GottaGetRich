"use client"

import type React from "react"

import { useState } from "react"
import type { Stock } from "../../app/constants"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface TradeDialogProps {
  stock: Stock
  mode: "buy" | "sell"
  cash: number
  maxShares: number
  onConfirm: (shares: number) => void
  onCancel: () => void
}

export default function TradeDialog({ stock, mode, cash, maxShares, onConfirm, onCancel }: TradeDialogProps) {
  const [shares, setShares] = useState(1)
  const total = shares * stock.price

  const maxAffordable = Math.floor(cash / stock.price)
  const maxPossible = mode === "sell" ? maxShares : maxAffordable

  const canAfford = mode === "buy" ? total <= cash : shares <= maxShares
  const sharesError = shares > maxPossible

  const handleSharesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let num = Number.parseInt(e.target.value) || 0
    if (num < 0) num = 0
    setShares(num)
  }

  const handleSetMax = () => {
    setShares(maxPossible)
  }

  return (
    <Dialog open={true} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-[425px] bg-slate-900/90 backdrop-blur-md border-amber-500 text-gray-200 font-mono">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-amber-400 uppercase">
            {mode === "buy" ? "Buy" : "Sell"} {stock.symbol}
          </DialogTitle>
          <DialogDescription className="text-gray-400">Current Price: ${stock.price.toFixed(2)}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="shares" className="text-right">
              Shares
            </Label>
            <Input
              id="shares"
              type="number"
              value={shares}
              onChange={handleSharesChange}
              min="0"
              max={maxPossible}
              className="col-span-3 bg-slate-800 border-slate-600 text-white"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <div />
            <div className="col-span-3 flex justify-between items-center text-sm">
              <span className="text-gray-400">
                {mode === "buy" ? `Can afford: ${maxAffordable}` : `You own: ${maxShares}`}
              </span>
              <Button variant="link" size="sm" className="p-0 h-auto text-amber-400" onClick={handleSetMax}>
                Set Max
              </Button>
            </div>
          </div>
          <div className="text-center text-lg space-y-2">
            <p>
              Total: <span className="font-bold text-white">${total.toFixed(2)}</span>
            </p>
            {sharesError && (
              <p className="text-red-500 text-sm">{mode === "buy" ? "Insufficient funds!" : "Not enough shares!"}</p>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onCancel} className="text-gray-400 hover:bg-slate-700 hover:text-white">
            Cancel
          </Button>
          <Button
            onClick={() => onConfirm(shares)}
            disabled={!canAfford || sharesError || shares <= 0}
            className="bg-amber-500 text-black hover:bg-amber-600 disabled:bg-gray-600 disabled:text-gray-400"
          >
            Confirm {mode}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
