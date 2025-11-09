import type { Holding } from "@/app/constants"

export interface PlayerData {
  username: string
  avatar: string
  career: string
  baseSalary: number
  cash: number
  netWorth: number
  hasCompletedIntro: boolean
  cycle: number
  ownedProperties: string[]
  upgradedProperties: string[]
  holdings: Holding[]
}

const STORAGE_KEY = "pixel_city_player_data"

export function getPlayerData(): PlayerData | null {
  if (typeof window === "undefined") return null

  const data = localStorage.getItem(STORAGE_KEY)
  if (!data) return null

  try {
    return JSON.parse(data)
  } catch {
    return null
  }
}

export function savePlayerData(data: PlayerData): void {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function initializePlayer(career: string, salary: number, username: string, avatar: string): PlayerData {
  const playerData: PlayerData = {
    username,
    avatar,
    career,
    baseSalary: salary,
    cash: 60000,
    netWorth: 60000,
    hasCompletedIntro: true,
    cycle: 0,
    ownedProperties: [],
    upgradedProperties: [],
    holdings: [],
  }

  savePlayerData(playerData)
  return playerData
}

export function updatePlayerData(updates: Partial<PlayerData>): void {
  const current = getPlayerData()
  if (!current) return

  const updated = { ...current, ...updates }
  savePlayerData(updated)
}

export function isFirstTimePlayer(): boolean {
  return getPlayerData() === null
}
