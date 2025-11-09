"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

const ACCESSORIES = ["none", "eyepatch", "kurt", "prescription01", "prescription02", "round", "sunglasses", "wayfarers"]

const MOUTH = [
  "concerned",
  "default",
  "disbelief",
  "eating",
  "grimace",
  "sad",
  "screamOpen",
  "serious",
  "smile",
  "tongue",
  "twinkle",
  "vomit",
]

const CLOTHING = [
  "blazerAndShirt",
  "blazerAndSweater",
  "collarAndSweater",
  "graphicShirt",
  "hoodie",
  "overall",
  "shirtCrewNeck",
  "shirtScoopNeck",
  "shirtVNeck",
]

const TOPS = [
  "bigHair",
  "bob",
  "bun",
  "curly",
  "curvy",
  "dreads",
  "dreads01",
  "dreads02",
  "frida",
  "frizzle",
  "fro",
  "froBand",
  "hat",
  "hijab",
  "longButNotTooLong",
  "miaWallace",
  "shaggy",
  "shaggyMullet",
  "shavedSides",
  "shortCurly",
  "shortFlat",
  "shortRound",
  "shortWaved",
  "sides",
  "straight01",
  "straight02",
  "straightAndStrand",
  "theCaesar",
  "theCaesarAndSidePart",
  "turban",
  "winterHat1",
  "winterHat02",
  "winterHat03",
  "winterHat04",
]

interface AvatarState {
  seed: string
  accessory: string
  accessoriesColor: string
  clothing: string
  top: string
  clothesColor: string
  hairColor: string
  skinColor: string
  backgroundColor: string
  mouth: string
}

export default function UserSetup() {
  const router = useRouter()
  const [name, setName] = useState("")

  const defaultAvatarState: AvatarState = {
    seed: Math.random().toString(36).substring(7),
    accessory: "sunglasses",
    accessoriesColor: "#262e33",
    clothing: "graphicShirt",
    top: "shortRound",
    clothesColor: "#65c9ff",
    hairColor: "#2c1b18",
    skinColor: "#edb98a",
    backgroundColor: "#65c9ff",
    mouth: "smile",
  }

  const [avatarState, setAvatarState] = useState<AvatarState>(defaultAvatarState)
  const [openSection, setOpenSection] = useState<string | null>(null)
  const [modalType, setModalType] = useState<"accessory" | "clothing" | "top" | "mouth" | null>(null)

  useEffect(() => {
    const pixelCityData = localStorage.getItem("pixel_city_player_data")
    if (pixelCityData) {
      try {
        const parsed = JSON.parse(pixelCityData)
        if (parsed.username) setName(parsed.username)

        // Try to extract avatar state from the avatar URL
        if (parsed.avatar) {
          const avatarUrl = new URL(parsed.avatar)
          const params = avatarUrl.searchParams

          const loadedState: AvatarState = {
            seed: params.get("seed") || defaultAvatarState.seed,
            accessory: params.get("accessories") || defaultAvatarState.accessory,
            accessoriesColor:
              "#" + (params.get("accessoriesColor") || defaultAvatarState.accessoriesColor.replace("#", "")),
            clothing: params.get("clothing") || defaultAvatarState.clothing,
            top: params.get("top") || defaultAvatarState.top,
            clothesColor: "#" + (params.get("clothesColor") || defaultAvatarState.clothesColor.replace("#", "")),
            hairColor: "#" + (params.get("hairColor") || defaultAvatarState.hairColor.replace("#", "")),
            skinColor: "#" + (params.get("skinColor") || defaultAvatarState.skinColor.replace("#", "")),
            backgroundColor:
              "#" + (params.get("backgroundColor") || defaultAvatarState.backgroundColor.replace("#", "")),
            mouth: params.get("mouth") || defaultAvatarState.mouth,
          }

          setAvatarState(loadedState)
          console.log("[v0] Loaded avatar state from pixel_city_player_data", loadedState)
          return
        }
      } catch (error) {
        console.error("[v0] Failed to load from pixel_city_player_data:", error)
      }
    }

    // Fallback to citygame.player if pixel_city_player_data doesn't exist
    const existingProfile = localStorage.getItem("citygame.player")
    if (existingProfile) {
      try {
        const parsed = JSON.parse(existingProfile)
        if (parsed.name) setName(parsed.name)
        if (parsed.state) setAvatarState({ ...defaultAvatarState, ...parsed.state })
        return
      } catch (error) {
        console.error("Failed to load profile:", error)
      }
    }

    // Fallback to draft if no profile exists
    const draft = localStorage.getItem("citygame.setup.v2")
    if (draft) {
      try {
        const parsed = JSON.parse(draft)
        if (parsed.name) setName(parsed.name)
        if (parsed.state) setAvatarState({ ...defaultAvatarState, ...parsed.state })
      } catch (error) {
        console.error("Failed to load draft:", error)
      }
    }
  }, [])

  useEffect(() => {
    // Save draft to localStorage
    localStorage.setItem(
      "citygame.setup.v2",
      JSON.stringify({
        name,
        state: avatarState,
      }),
    )
  }, [name, avatarState])

  const buildAvatarUrl = () => {
    const params = new URLSearchParams({
      seed: avatarState.seed,
      style: "circle",
      clothing: avatarState.clothing || "graphicShirt",
      clothesColor: (avatarState.clothesColor || "#65c9ff").replace("#", ""),
      top: avatarState.top || "shortRound",
      hairColor: (avatarState.hairColor || "#2c1b18").replace("#", ""),
      skinColor: (avatarState.skinColor || "#edb98a").replace("#", ""),
      accessories: avatarState.accessory || "sunglasses",
      accessoriesProbability: avatarState.accessory === "none" ? "0" : "100",
      accessoriesColor: (avatarState.accessoriesColor || "#262e33").replace("#", ""),
      backgroundColor: (avatarState.backgroundColor || "#65c9ff").replace("#", ""),
      mouth: avatarState.mouth || "smile",
    })

    return `https://api.dicebear.com/9.x/avataaars/svg?${params.toString()}`
  }

  const handleRandomize = () => {
    setAvatarState((prev) => ({
      ...prev,
      seed: Math.random().toString(36).substring(7),
    }))
  }

  const handleStartGame = () => {
    if (!name.trim()) {
      alert("Please enter your name!")
      return
    }

    const avatarUrl = buildAvatarUrl()

    const profile = {
      v: 1,
      name: name.trim(),
      avatarUrl,
      state: avatarState,
    }
    localStorage.setItem("citygame.player", JSON.stringify(profile))

    // Also update pixel_city_player_data with new avatar
    const pixelCityData = localStorage.getItem("pixel_city_player_data")
    if (pixelCityData) {
      try {
        const parsed = JSON.parse(pixelCityData)
        parsed.username = name.trim()
        parsed.avatar = avatarUrl
        localStorage.setItem("pixel_city_player_data", JSON.stringify(parsed))
        console.log("[v0] Updated avatar in pixel_city_player_data")
      } catch (error) {
        console.error("[v0] Failed to update pixel_city_player_data:", error)
      }
    }

    localStorage.removeItem("citygame.setup.v2")
    router.push("/city")
  }

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section)
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      <h1
        className="text-5xl font-mono font-bold text-center mb-8 uppercase tracking-wider"
        style={{
          textShadow: "3px 3px 0 rgba(0,0,0,0.5)",
          color: "#60a5fa",
        }}
      >
        Create Your Avatar
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Avatar Preview */}
        <div className="flex flex-col items-center gap-4">
          <div
            className="retro-panel p-4"
            style={{
              border: "4px solid #fbbf24",
              boxShadow: "0 0 0 4px #000, 0 8px 16px rgba(0,0,0,0.5), inset 0 0 20px rgba(251, 191, 36, 0.1)",
            }}
          >
            <img
              src={buildAvatarUrl() || "/placeholder.svg"}
              alt="Avatar Preview"
              className="pixelated"
              style={{ width: 280, height: 280 }}
            />
          </div>

          <button onClick={handleRandomize} className="retro-btn retro-btn-secondary">
            Random
          </button>
        </div>

        {/* Customization Controls */}
        <div className="flex flex-col gap-4 retro-scrollbar" style={{ maxHeight: "80vh", overflowY: "auto" }}>
          {/* Name Input */}
          <div className="retro-panel p-4">
            <label className="block font-mono font-bold text-sm mb-2 uppercase" style={{ color: "#fbbf24" }}>
              Name:
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="retro-input w-full"
              placeholder="Enter your name"
              maxLength={20}
            />
          </div>

          {/* Accessories */}
          <div className="retro-panel">
            <button
              onClick={() => toggleSection("accessories")}
              className="retro-accordion-header w-full text-left flex items-center justify-between"
              data-state={openSection === "accessories" ? "open" : "closed"}
            >
              <span>Accessories</span>
              <span>{openSection === "accessories" ? "▼" : "▶"}</span>
            </button>
            {openSection === "accessories" && (
              <div className="p-4 bg-black/50 flex flex-col gap-3">
                <button onClick={() => setModalType("accessory")} className="retro-btn retro-btn-secondary w-full">
                  Choose: {avatarState.accessory}
                </button>
                <div>
                  <label className="block font-mono text-xs mb-2 text-gray-300">Accessories Color:</label>
                  <input
                    type="color"
                    value={avatarState.accessoriesColor}
                    onChange={(e) => setAvatarState({ ...avatarState, accessoriesColor: e.target.value })}
                    className="w-full h-12 cursor-pointer border-2 border-amber-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Clothing */}
          <div className="retro-panel">
            <button
              onClick={() => toggleSection("clothing")}
              className="retro-accordion-header w-full text-left flex items-center justify-between"
              data-state={openSection === "clothing" ? "open" : "closed"}
            >
              <span>Clothing</span>
              <span>{openSection === "clothing" ? "▼" : "▶"}</span>
            </button>
            {openSection === "clothing" && (
              <div className="p-4 bg-black/50 flex flex-col gap-3">
                <button onClick={() => setModalType("clothing")} className="retro-btn retro-btn-secondary w-full">
                  Clothing Type: {avatarState.clothing}
                </button>
                <div>
                  <label className="block font-mono text-xs mb-2 text-gray-300">Clothes Color:</label>
                  <input
                    type="color"
                    value={avatarState.clothesColor}
                    onChange={(e) => setAvatarState({ ...avatarState, clothesColor: e.target.value })}
                    className="w-full h-12 cursor-pointer border-2 border-amber-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Hair */}
          <div className="retro-panel">
            <button
              onClick={() => toggleSection("hair")}
              className="retro-accordion-header w-full text-left flex items-center justify-between"
              data-state={openSection === "hair" ? "open" : "closed"}
            >
              <span>Hair</span>
              <span>{openSection === "hair" ? "▼" : "▶"}</span>
            </button>
            {openSection === "hair" && (
              <div className="p-4 bg-black/50 flex flex-col gap-3">
                <button onClick={() => setModalType("top")} className="retro-btn retro-btn-secondary w-full">
                  Hair Type: {avatarState.top}
                </button>
                <div>
                  <label className="block font-mono text-xs mb-2 text-gray-300">Hair Color:</label>
                  <input
                    type="color"
                    value={avatarState.hairColor}
                    onChange={(e) => setAvatarState({ ...avatarState, hairColor: e.target.value })}
                    className="w-full h-12 cursor-pointer border-2 border-amber-400"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Skin */}
          <div className="retro-panel">
            <button
              onClick={() => toggleSection("skin")}
              className="retro-accordion-header w-full text-left flex items-center justify-between"
              data-state={openSection === "skin" ? "open" : "closed"}
            >
              <span>Skin</span>
              <span>{openSection === "skin" ? "▼" : "▶"}</span>
            </button>
            {openSection === "skin" && (
              <div className="p-4 bg-black/50">
                <label className="block font-mono text-xs mb-2 text-gray-300">Skin Color:</label>
                <input
                  type="color"
                  value={avatarState.skinColor}
                  onChange={(e) => setAvatarState({ ...avatarState, skinColor: e.target.value })}
                  className="w-full h-12 cursor-pointer border-2 border-amber-400"
                />
              </div>
            )}
          </div>

          {/* Mouth */}
          <div className="retro-panel">
            <button
              onClick={() => toggleSection("mouth")}
              className="retro-accordion-header w-full text-left flex items-center justify-between"
              data-state={openSection === "mouth" ? "open" : "closed"}
            >
              <span>Mouth</span>
              <span>{openSection === "mouth" ? "▼" : "▶"}</span>
            </button>
            {openSection === "mouth" && (
              <div className="p-4 bg-black/50">
                <button onClick={() => setModalType("mouth")} className="retro-btn retro-btn-secondary w-full">
                  Mouth Type: {avatarState.mouth}
                </button>
              </div>
            )}
          </div>

          {/* Background */}
          <div className="retro-panel">
            <button
              onClick={() => toggleSection("background")}
              className="retro-accordion-header w-full text-left flex items-center justify-between"
              data-state={openSection === "background" ? "open" : "closed"}
            >
              <span>Background</span>
              <span>{openSection === "background" ? "▼" : "▶"}</span>
            </button>
            {openSection === "background" && (
              <div className="p-4 bg-black/50">
                <label className="block font-mono text-xs mb-2 text-gray-300">Background Color:</label>
                <input
                  type="color"
                  value={avatarState.backgroundColor}
                  onChange={(e) => setAvatarState({ ...avatarState, backgroundColor: e.target.value })}
                  className="w-full h-12 cursor-pointer border-2 border-amber-400"
                />
              </div>
            )}
          </div>

          {/* Start Game Button */}
          <button onClick={handleStartGame} className="retro-btn retro-btn-primary w-full text-lg py-4">
            Start Game
          </button>
        </div>
      </div>

      {/* Selection Modals */}
      {modalType && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[10000] p-4"
          onClick={() => setModalType(null)}
        >
          <div
            className="retro-panel p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto retro-scrollbar"
            style={{
              border: "4px solid #fbbf24",
              boxShadow: "0 0 0 4px #000, 0 8px 24px rgba(0,0,0,0.8)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-mono font-bold text-xl mb-4 uppercase text-center" style={{ color: "#fbbf24" }}>
              Select{" "}
              {modalType === "accessory"
                ? "Accessory"
                : modalType === "clothing"
                  ? "Clothing"
                  : modalType === "top"
                    ? "Hair Style"
                    : "Background"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {modalType === "accessory" &&
                ACCESSORIES.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setAvatarState({ ...avatarState, accessory: item })
                      setModalType(null)
                    }}
                    className={`retro-btn ${
                      avatarState.accessory === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } text-xs`}
                  >
                    {item}
                  </button>
                ))}
              {modalType === "clothing" &&
                CLOTHING.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setAvatarState({ ...avatarState, clothing: item })
                      setModalType(null)
                    }}
                    className={`retro-btn ${
                      avatarState.clothing === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } text-xs`}
                  >
                    {item}
                  </button>
                ))}
              {modalType === "top" &&
                TOPS.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setAvatarState({ ...avatarState, top: item })
                      setModalType(null)
                    }}
                    className={`retro-btn ${
                      avatarState.top === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } text-xs`}
                  >
                    {item}
                  </button>
                ))}
              {modalType === "mouth" &&
                MOUTH.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setAvatarState({ ...avatarState, mouth: item })
                      setModalType(null)
                    }}
                    className={`retro-btn ${
                      avatarState.mouth === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } text-xs`}
                  >
                    {item}
                  </button>
                ))}
            </div>
            <button onClick={() => setModalType(null)} className="retro-btn retro-btn-danger w-full mt-4">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
