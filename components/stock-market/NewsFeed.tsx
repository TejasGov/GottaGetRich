"use client"

import type { Rumor } from "../../app/constants"
import { Button } from "@/components/ui/button"

interface NewsFeedProps {
  rumors: Map<string, Rumor> | null
  isScam: boolean
  onBuyNews: () => void
  newsCost: number
  successRate: number
}

export default function NewsFeed({ rumors, isScam, onBuyNews, newsCost, successRate }: NewsFeedProps) {
  const getSentimentColor = (sentiment: string) => {
    if (sentiment === "positive") return "text-green-400"
    if (sentiment === "negative") return "text-red-400"
    return "text-gray-300" // neutral
  }

  if (!rumors) {
    return (
      <div className="text-center p-8 bg-slate-800 rounded-lg">
        <div className="text-xl mb-4 border-2 border-slate-700 p-4 bg-yellow-900/30 text-yellow-300 rounded">
          TODAY'S RUMORS
        </div>
        <div className="text-lg text-gray-400 mb-2">Pay for insider info?</div>
        <div className="text-base text-gray-500 mb-4">
          ${newsCost.toLocaleString()} ({successRate}% Real)
        </div>
        <Button onClick={onBuyNews} className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold">
          TRUST
        </Button>
      </div>
    )
  }

  if (isScam) {
    return (
      <div className="text-center p-8 bg-slate-800 rounded-lg">
        <div className="text-xl mb-4 border-2 border-slate-700 p-4 bg-yellow-900/30 text-yellow-300 rounded">
          TODAY'S RUMORS
        </div>
        <div className="text-3xl text-red-500 font-bold animate-pulse p-8">YOU HAVE BEEN SCAMMED!</div>
        <div className="text-lg text-gray-400">Your intel was bogus. Better luck next time, rookie.</div>
      </div>
    )
  }

  return (
    <div className="p-4 bg-slate-800 rounded-lg">
      <div className="text-xl mb-4 border-2 border-slate-700 p-4 bg-yellow-900/30 text-yellow-300 rounded text-center">
        TODAY'S RUMORS
      </div>
      <div className="space-y-2">
        {Array.from(rumors.entries()).map(([symbol, rumor]) => (
          <div key={symbol} className="border-2 border-slate-700 p-2 bg-slate-700/50 rounded">
            <div className="text-lg font-bold text-amber-400">{symbol}</div>
            <div className={`text-sm ${getSentimentColor(rumor.sentiment)}`}>{rumor.headline}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
