"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import dynamic from "next/dynamic"

const UserSetup = dynamic(() => import("@/components/UserSetup"), { ssr: false })
const ThemeToggle = dynamic(() => import("@/components/ThemeToggle"), { ssr: false })

export default function SetupPage() {
  const router = useRouter()
  const [hasProfile, setHasProfile] = useState(false)

  useEffect(() => {
    const profileData = localStorage.getItem("citygame.player")
    if (profileData) {
      try {
        const profile = JSON.parse(profileData)
        if (profile.name && profile.avatarUrl) {
          setHasProfile(true)
        }
      } catch {
        setHasProfile(false)
      }
    }
  }, [])

  return (
    <>
      <ThemeToggle />
      <div className="map-container min-h-[100dvh] flex flex-col items-center justify-center p-4">
        {hasProfile && (
          <button onClick={() => router.push("/")} className="retro-btn retro-btn-primary mb-8">
            BACK TO CITY
          </button>
        )}
        <UserSetup />
      </div>
    </>
  )
}
