export interface Stock {
  symbol: string
  name: string
  price: number
  basePrice: number
  change: number
}

export interface Holding {
  symbol: string
  shares: number
  avgCost: number
}

export interface Rumor {
  headline: string
  sentiment: "positive" | "negative" | "neutral"
  impact: number
}

export interface RoomTier {
  name: string
  threshold: number
  image: string
}

export const INITIAL_STOCKS: Stock[] = [
  { symbol: "F&U", name: "F&U", price: 40.0, basePrice: 40.0, change: 0 },
  { symbol: "BBNK", name: "BigBank", price: 120.0, basePrice: 120.0, change: 0 },
  { symbol: "BROT", name: "BrainRot", price: 50.0, basePrice: 50.0, change: 0 },
  { symbol: "PURR", name: "PurrCoin", price: 15.0, basePrice: 15.0, change: 0 },
  { symbol: "BBLD", name: "BrokeBuilders", price: 25.0, basePrice: 25.0, change: 0 },
  { symbol: "CCFE", name: "CometCafe", price: 18.0, basePrice: 18.0, change: 0 },
  { symbol: "TAPT", name: "TallAPT", price: 90.0, basePrice: 90.0, change: 0 },
  { symbol: "CRYM", name: "CryMart", price: 60.0, basePrice: 60.0, change: 0 },
  { symbol: "ICM", name: "ICM", price: 140.0, basePrice: 140.0, change: 0 },
  { symbol: "CLAI", name: "ClosedAI", price: 200.0, basePrice: 200.0, change: 0 },
  { symbol: "HLTH", name: "HealthChumps", price: 75.0, basePrice: 75.0, change: 0 },
  { symbol: "LOUD", name: "LoudArena", price: 55.0, basePrice: 55.0, change: 0 },
  { symbol: "EDSN", name: "EdisonCars", price: 130.0, basePrice: 130.0, change: 0 },
  { symbol: "ADSC", name: "ADSCinema", price: 45.0, basePrice: 45.0, change: 0 },
  { symbol: "BSTAY", name: "BoujeeStay Hotel", price: 110.0, basePrice: 110.0, change: 0 },
]

export const ROOM_TIERS: RoomTier[] = [
  { name: "Derelict Room", threshold: 0, image: "/rooms/tier-1.png" },
  { name: "Run-Down Room", threshold: 100000, image: "/rooms/tier-2.png" },
  { name: "Basic Room", threshold: 500000, image: "/rooms/tier-3.png" },
  { name: "Starter Apartment", threshold: 2000000, image: "/rooms/tier-4.png" },
  { name: "Modern Luxury", threshold: 7500000, image: "/rooms/tier-5.png" },
  { name: "Penthouse Suite", threshold: 25000000, image: "/rooms/tier-6.png" },
]
