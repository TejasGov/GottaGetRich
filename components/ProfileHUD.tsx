"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"

interface Profile {
  v: number
  name: string
  avatarUrl: string
  state: any
}

export default function ProfileHUD() {
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const loadProfile = () => {
      const profileData = localStorage.getItem("citygame.player")
      if (profileData) {
        try {
          const parsed = JSON.parse(profileData)
          setProfile(parsed)
        } catch (error) {
          console.error("[v0] Failed to load profile:", error)
        }
      }
    }

    loadProfile()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isMenuOpen])

  const handleSaveGame = () => {
    const saveData = {
      at: Date.now(),
    }
    localStorage.setItem("citygame.save", JSON.stringify(saveData))
    alert("Game saved successfully!")
    setIsMenuOpen(false)
  }

  const handleEditProfile = () => {
    router.push("/setup")
  }

  const handleResetGame = () => {
    setShowResetModal(true)
  }

  const confirmReset = () => {
    localStorage.removeItem("citygame.player")
    localStorage.removeItem("citygame.save")
    localStorage.removeItem("citygame.setup.v2")
    router.push("/setup")
  }

  if (!profile) return null

  return (
    <>
      <div className="profile-hud" ref={menuRef}>
        <button className="profile-btn" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Profile menu">
          <img src={profile.avatarUrl || "/placeholder.svg"} alt={profile.name} className="profile-avatar pixelated" />
          <span className="profile-name max-md:hidden">{profile.name}</span>
          <span className="profile-name md:hidden">{profile.name.substring(0, 8)}</span>
        </button>

        {isMenuOpen && (
          <div className="profile-menu">
            <button className="profile-menu-item" onClick={handleSaveGame}>
              Save Game
            </button>
            <button className="profile-menu-item" onClick={handleEditProfile}>
              Edit Profile
            </button>
            <button className="profile-menu-item danger" onClick={handleResetGame}>
              Reset Game
            </button>
          </div>
        )}
      </div>

      {/* Reset Confirmation Modal */}
      {showResetModal && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[10001]"
          onClick={() => setShowResetModal(false)}
        >
          <div
            className="retro-panel p-6 max-w-md w-full mx-4"
            style={{
              border: "4px solid #f87171",
              boxShadow: "0 0 0 4px #000, 0 8px 24px rgba(0,0,0,0.8)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-mono font-bold text-xl mb-4 uppercase text-center" style={{ color: "#f87171" }}>
              Warning!
            </h2>
            <p className="font-mono text-sm text-gray-300 mb-6 text-center leading-relaxed">
              This will delete all your game data including your profile and progress. This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <button onClick={confirmReset} className="retro-btn retro-btn-danger flex-1">
                Reset
              </button>
              <button onClick={() => setShowResetModal(false)} className="retro-btn retro-btn-secondary flex-1">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
