"use client"

import { ROOM_TIERS } from "../../app/constants"

interface RoomProps {
  netWorth: number
}

export default function Room({ netWorth }: RoomProps) {
  const currentTier = [...ROOM_TIERS].reverse().find((tier) => netWorth >= tier.threshold) || ROOM_TIERS[0]

  return (
    <div className="text-center p-4 bg-slate-800 rounded-lg">
      <div className="text-xl mb-4 text-white">{currentTier.name}</div>
      <div className="flex justify-center">
        <img
          src={currentTier.image || "/placeholder.svg"}
          alt={currentTier.name}
          className="max-w-md max-h-96 w-auto h-auto border-2 border-black rounded object-contain"
        />
      </div>
    </div>
  )
}
