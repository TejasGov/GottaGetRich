import type { PlayerData } from "./game-state"
import type { Stock, Holding } from "@/app/types"

export function getPropertyPrice(property: string): number {
  const prices: Record<string, number> = {
    "edison-cars": 3500000,
    "heal-me": 1000000,
    "loud-arena": 1900000,
    "comet-cafe": 700000,
    ADS: 820000,
    APTS: 500000,
    ICM: 2600000,
    "cry-mart": 1000000,
    "big-bank": 4500000,
    "broke-builders": 2000000,
    brainrot: 2400000,
    "closed-ai": 5000000,
    "f-and-u": 1200000,
    hotel: 1500000,
    SmallHouse1: 120000,
    SmallHouse2: 120000,
    SmallHouse3: 120000,
    SmallHouse4: 120000,
  }
  return prices[property] || 0
}

export function calculateProgressiveTax(grossIncome: number): number {
  let taxAmount = 0
  let remainingIncome = grossIncome

  if (remainingIncome > 5000) {
    remainingIncome -= 5000

    if (remainingIncome > 0) {
      const taxableInThisBracket = Math.min(remainingIncome, 2500)
      taxAmount += Math.floor(taxableInThisBracket * 0.15)
      remainingIncome -= taxableInThisBracket
    }

    if (remainingIncome > 0) {
      const taxableInThisBracket = Math.min(remainingIncome, 15000)
      taxAmount += Math.floor(taxableInThisBracket * 0.21)
      remainingIncome -= taxableInThisBracket
    }

    if (remainingIncome > 0) {
      const taxableInThisBracket = Math.min(remainingIncome, 27500)
      taxAmount += Math.floor(taxableInThisBracket * 0.3)
      remainingIncome -= taxableInThisBracket
    }

    if (remainingIncome > 0) {
      const taxableInThisBracket = Math.min(remainingIncome, 75000)
      taxAmount += Math.floor(taxableInThisBracket * 0.375)
      remainingIncome -= taxableInThisBracket
    }

    if (remainingIncome > 0) {
      const taxableInThisBracket = Math.min(remainingIncome, 375000)
      taxAmount += Math.floor(taxableInThisBracket * 0.45)
      remainingIncome -= taxableInThisBracket
    }

    if (remainingIncome > 0) {
      taxAmount += Math.floor(remainingIncome * 0.3)
    }
  }

  return taxAmount
}

export function calculateNetWorth(
  cash: number,
  ownedProperties: string[],
  holdings: Holding[],
  stocks: Stock[],
): number {
  const propertyValue = ownedProperties.reduce((sum, property) => sum + getPropertyPrice(property), 0)
  const stockHoldingsValue = holdings.reduce((sum, h) => {
    const stock = stocks.find((s) => s.symbol === h.symbol)
    return sum + (stock ? stock.price * h.shares : 0)
  }, 0)
  return cash + propertyValue + stockHoldingsValue
}

export function advanceCycle(playerData: PlayerData, stocks: Stock[]): PlayerData {
  const ownedProperties = playerData.ownedProperties || []
  const upgradedProperties = playerData.upgradedProperties || []
  const holdings = playerData.holdings || []

  let propertyIncome = 0
  ownedProperties.forEach((property: string) => {
    const propertyPrice = getPropertyPrice(property)
    const incomeRate = upgradedProperties.includes(property) ? 0.08 : 0.045
    propertyIncome += Math.floor(propertyPrice * incomeRate)
  })

  const grossIncome = playerData.baseSalary + propertyIncome
  const taxAmount = calculateProgressiveTax(grossIncome)
  const netIncome = grossIncome - taxAmount

  const newCash = playerData.cash + netIncome

  const newNetWorth = calculateNetWorth(newCash, ownedProperties, holdings, stocks)

  return {
    ...playerData,
    cycle: playerData.cycle + 1,
    cash: newCash,
    netWorth: newNetWorth,
  }
}
