"use client"

import { useState, useEffect } from "react"
import IntroSequence from "@/components/IntroSequence"
import CareerWheel from "@/components/CareerWheel"
import AvatarPicker from "@/components/AvatarPicker"
import CityPage from "@/components/CityPage"
import { getPlayerData, initializePlayer, type PlayerData } from "@/lib/game-state"

type GameStage = "loading" | "intro" | "wheel" | "avatar" | "city"

export default function GamePage() {
  const [gameStage, setGameStage] = useState<GameStage>("loading")
  const [playerData, setPlayerData] = useState<PlayerData | null>(null)
  const [selectedCareer, setSelectedCareer] = useState<{ career: string; salary: number } | null>(null)

  useEffect(() => {
    const existingPlayer = getPlayerData()
    if (existingPlayer) {
      setPlayerData(existingPlayer)
      setGameStage("city")
    } else {
      setGameStage("intro")
    }
  }, [])

  const handleIntroComplete = () => {
    setGameStage("wheel")
  }

  const handleCareerSelected = (career: string, salary: number) => {
    setSelectedCareer({ career, salary })
    setTimeout(() => {
      setGameStage("avatar")
    }, 3000)
  }

  const handleAvatarComplete = (username: string, avatarUrl: string) => {
    if (!selectedCareer) return

    const newPlayer = initializePlayer(selectedCareer.career, selectedCareer.salary, username, avatarUrl)
    setPlayerData(newPlayer)
    setGameStage("city")
  }

  if (gameStage === "loading") {
    return (
      <div className="w-screen h-screen bg-slate-900 flex items-center justify-center">
        <p className="text-white font-mono text-xl">Loading...</p>
      </div>
    )
  }

  if (gameStage === "intro") {
    return <IntroSequence onComplete={handleIntroComplete} />
  }

  if (gameStage === "wheel") {
    return <CareerWheel onCareerSelected={handleCareerSelected} />
  }

  if (gameStage === "avatar") {
    return <AvatarPicker onComplete={handleAvatarComplete} />
  }

  if (gameStage === "city" && playerData) {
    return <CityPage playerData={playerData} />
  }

  return null
}
