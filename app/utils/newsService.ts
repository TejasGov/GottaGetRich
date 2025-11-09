import type { Rumor, Stock } from "../constants"
import newsData from "../data/news.json"

export function getDailyRumors(stocks: Stock[], day: number): Map<string, Rumor> {
  // Use day as seed for consistent randomness
  let seed = day * 999

  // Shuffle news using seeded random
  const shuffled = [...newsData].sort(() => {
    const x = Math.sin(seed++) * 10000
    return x - Math.floor(x) - 0.5
  })

  // Select 3 random stocks
  const selectedStocks = [...stocks]
    .sort(() => {
      const x = Math.sin(seed++) * 10000
      return x - Math.floor(x) - 0.5
    })
    .slice(0, 3)

  const rumors = new Map<string, Rumor>()

  // Assign a rumor to each selected stock
  selectedStocks.forEach((stock, index) => {
    if (shuffled[index]) {
      rumors.set(stock.symbol, shuffled[index] as Rumor)
    }
  })

  return rumors
}
