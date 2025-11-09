"use client"

import type { Holding, Stock } from "../../app/constants"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"

interface PortfolioProps {
  holdings: Holding[]
  stocks: Stock[]
  onBuy: (symbol: string) => void
  onSell: (symbol: string) => void
}

export default function Portfolio({ holdings, stocks, onBuy, onSell }: PortfolioProps) {
  if (holdings.length === 0) {
    return <div className="text-center text-lg text-gray-400">You don't own any stocks. Go buy some!</div>
  }

  return (
    <Table className="text-white">
      <TableHeader>
        <TableRow className="border-slate-700">
          <TableHead className="text-left text-white">Symbol</TableHead>
          <TableHead className="text-right text-white">Shares</TableHead>
          <TableHead className="text-right text-white">Avg. Cost</TableHead>
          <TableHead className="text-right text-white">Current Value</TableHead>
          <TableHead className="text-right text-white">P/L %</TableHead>
          <TableHead className="text-center text-white">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {holdings.map((holding) => {
          const stock = stocks.find((s) => s.symbol === holding.symbol)
          if (!stock) return null

          const value = stock.price * holding.shares
          const plPercent = ((stock.price - holding.avgCost) / holding.avgCost) * 100

          return (
            <TableRow key={holding.symbol} className="border-slate-800">
              <TableCell className="font-medium">{holding.symbol}</TableCell>
              <TableCell className="text-right font-bold text-white">{holding.shares}</TableCell>
              <TableCell className="text-right">${holding.avgCost.toFixed(2)}</TableCell>
              <TableCell className="text-right">${value.toFixed(2)}</TableCell>
              <TableCell className={`text-right font-bold ${plPercent >= 0 ? "text-green-500" : "text-red-500"}`}>
                {plPercent >= 0 ? "+" : ""}
                {plPercent.toFixed(2)}%
              </TableCell>
              <TableCell className="text-center">
                <div className="flex gap-2 justify-center">
                  <Button
                    onClick={() => onBuy(holding.symbol)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    BUY
                  </Button>
                  <Button
                    onClick={() => onSell(holding.symbol)}
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    SELL
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
