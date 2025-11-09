"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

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

interface AvatarPickerProps {
  onComplete: (username: string, avatarUrl: string) => void
}

export default function AvatarPicker({ onComplete }: AvatarPickerProps) {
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

  const [username, setUsername] = useState("")
  const [avatarState, setAvatarState] = useState<AvatarState>(defaultAvatarState)
  const [openSection, setOpenSection] = useState<string | null>(null)
  const [modalType, setModalType] = useState<"accessory" | "clothing" | "top" | "mouth" | null>(null)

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

  const handleSubmit = () => {
    if (!username.trim()) {
      alert("Please enter your name!")
      return
    }

    const avatarUrl = buildAvatarUrl()
    onComplete(username.trim(), avatarUrl)
  }

  const toggleSection = (section: string) => {
    setOpenSection(openSection === section ? null : section)
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Grain texture overlay */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
        }}
      />

      <div className="relative z-10 flex items-center justify-center h-full px-6 py-8">
        <div className="w-full max-w-6xl">
          <h1
            className="text-3xl md:text-5xl font-mono font-bold text-center mb-8 uppercase tracking-wider"
            style={{
              textShadow:
                "2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 4px 4px 8px rgba(0,0,0,0.8)",
              color: "#60a5fa",
            }}
          >
            CREATE YOUR AVATAR
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Avatar Preview */}
            <div className="flex flex-col items-center gap-4">
              <div
                className="p-4 bg-slate-800/80 backdrop-blur-sm rounded-lg"
                style={{
                  border: "4px solid #fbbf24",
                  boxShadow: "0 0 0 4px #000, 0 8px 16px rgba(0,0,0,0.5)",
                }}
              >
                <img
                  src={buildAvatarUrl() || "/placeholder.svg"}
                  alt="Avatar Preview"
                  style={{ width: 280, height: 280 }}
                />
              </div>

              <Button onClick={handleRandomize} className="retro-btn retro-btn-secondary font-mono">
                RANDOMIZE
              </Button>
            </div>

            {/* Customization Controls */}
            <div className="flex flex-col gap-4 overflow-y-auto" style={{ maxHeight: "70vh" }}>
              {/* Name Input */}
              <div className="bg-slate-800/80 backdrop-blur-sm p-4 rounded-lg border-2 border-slate-600">
                <label className="block font-mono font-bold text-sm mb-2 uppercase text-yellow-400">Name:</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 bg-slate-700 border-2 border-slate-500 text-white font-mono rounded"
                  placeholder="Enter your name"
                  maxLength={20}
                />
              </div>

              {/* Accessories */}
              <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border-2 border-slate-600 overflow-hidden">
                <button
                  onClick={() => toggleSection("accessories")}
                  className="w-full text-left flex items-center justify-between px-4 py-3 bg-slate-700 hover:bg-slate-600 font-mono font-bold text-yellow-400"
                >
                  <span>ACCESSORIES</span>
                  <span>{openSection === "accessories" ? "▼" : "▶"}</span>
                </button>
                {openSection === "accessories" && (
                  <div className="p-4 bg-slate-900/50 flex flex-col gap-3">
                    <Button
                      onClick={() => setModalType("accessory")}
                      className="retro-btn retro-btn-secondary w-full font-mono text-sm"
                    >
                      Choose: {avatarState.accessory}
                    </Button>
                    <div>
                      <label className="block font-mono text-xs mb-2 text-gray-300">Accessories Color:</label>
                      <input
                        type="color"
                        value={avatarState.accessoriesColor}
                        onChange={(e) => setAvatarState({ ...avatarState, accessoriesColor: e.target.value })}
                        className="w-full h-12 cursor-pointer border-2 border-amber-400 rounded"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Clothing */}
              <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border-2 border-slate-600 overflow-hidden">
                <button
                  onClick={() => toggleSection("clothing")}
                  className="w-full text-left flex items-center justify-between px-4 py-3 bg-slate-700 hover:bg-slate-600 font-mono font-bold text-yellow-400"
                >
                  <span>CLOTHING</span>
                  <span>{openSection === "clothing" ? "▼" : "▶"}</span>
                </button>
                {openSection === "clothing" && (
                  <div className="p-4 bg-slate-900/50 flex flex-col gap-3">
                    <Button
                      onClick={() => setModalType("clothing")}
                      className="retro-btn retro-btn-secondary w-full font-mono text-sm"
                    >
                      Type: {avatarState.clothing}
                    </Button>
                    <div>
                      <label className="block font-mono text-xs mb-2 text-gray-300">Clothes Color:</label>
                      <input
                        type="color"
                        value={avatarState.clothesColor}
                        onChange={(e) => setAvatarState({ ...avatarState, clothesColor: e.target.value })}
                        className="w-full h-12 cursor-pointer border-2 border-amber-400 rounded"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Hair */}
              <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border-2 border-slate-600 overflow-hidden">
                <button
                  onClick={() => toggleSection("hair")}
                  className="w-full text-left flex items-center justify-between px-4 py-3 bg-slate-700 hover:bg-slate-600 font-mono font-bold text-yellow-400"
                >
                  <span>HAIR</span>
                  <span>{openSection === "hair" ? "▼" : "▶"}</span>
                </button>
                {openSection === "hair" && (
                  <div className="p-4 bg-slate-900/50 flex flex-col gap-3">
                    <Button
                      onClick={() => setModalType("top")}
                      className="retro-btn retro-btn-secondary w-full font-mono text-sm"
                    >
                      Style: {avatarState.top}
                    </Button>
                    <div>
                      <label className="block font-mono text-xs mb-2 text-gray-300">Hair Color:</label>
                      <input
                        type="color"
                        value={avatarState.hairColor}
                        onChange={(e) => setAvatarState({ ...avatarState, hairColor: e.target.value })}
                        className="w-full h-12 cursor-pointer border-2 border-amber-400 rounded"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Skin */}
              <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border-2 border-slate-600 overflow-hidden">
                <button
                  onClick={() => toggleSection("skin")}
                  className="w-full text-left flex items-center justify-between px-4 py-3 bg-slate-700 hover:bg-slate-600 font-mono font-bold text-yellow-400"
                >
                  <span>SKIN</span>
                  <span>{openSection === "skin" ? "▼" : "▶"}</span>
                </button>
                {openSection === "skin" && (
                  <div className="p-4 bg-slate-900/50">
                    <label className="block font-mono text-xs mb-2 text-gray-300">Skin Color:</label>
                    <input
                      type="color"
                      value={avatarState.skinColor}
                      onChange={(e) => setAvatarState({ ...avatarState, skinColor: e.target.value })}
                      className="w-full h-12 cursor-pointer border-2 border-amber-400 rounded"
                    />
                  </div>
                )}
              </div>

              {/* Mouth */}
              <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border-2 border-slate-600 overflow-hidden">
                <button
                  onClick={() => toggleSection("mouth")}
                  className="w-full text-left flex items-center justify-between px-4 py-3 bg-slate-700 hover:bg-slate-600 font-mono font-bold text-yellow-400"
                >
                  <span>MOUTH</span>
                  <span>{openSection === "mouth" ? "▼" : "▶"}</span>
                </button>
                {openSection === "mouth" && (
                  <div className="p-4 bg-slate-900/50">
                    <Button
                      onClick={() => setModalType("mouth")}
                      className="retro-btn retro-btn-secondary w-full font-mono text-sm"
                    >
                      Expression: {avatarState.mouth}
                    </Button>
                  </div>
                )}
              </div>

              {/* Background */}
              <div className="bg-slate-800/80 backdrop-blur-sm rounded-lg border-2 border-slate-600 overflow-hidden">
                <button
                  onClick={() => toggleSection("background")}
                  className="w-full text-left flex items-center justify-between px-4 py-3 bg-slate-700 hover:bg-slate-600 font-mono font-bold text-yellow-400"
                >
                  <span>BACKGROUND</span>
                  <span>{openSection === "background" ? "▼" : "▶"}</span>
                </button>
                {openSection === "background" && (
                  <div className="p-4 bg-slate-900/50">
                    <label className="block font-mono text-xs mb-2 text-gray-300">Background Color:</label>
                    <input
                      type="color"
                      value={avatarState.backgroundColor}
                      onChange={(e) => setAvatarState({ ...avatarState, backgroundColor: e.target.value })}
                      className="w-full h-12 cursor-pointer border-2 border-amber-400 rounded"
                    />
                  </div>
                )}
              </div>

              {/* Start Game Button */}
              <Button onClick={handleSubmit} className="retro-btn retro-btn-primary w-full text-lg py-6 font-mono">
                START YOUR JOURNEY
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Selection Modals */}
      {modalType && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-[10000] p-4"
          onClick={() => setModalType(null)}
        >
          <div
            className="bg-slate-800 p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto rounded-lg"
            style={{
              border: "4px solid #fbbf24",
              boxShadow: "0 0 0 4px #000, 0 8px 24px rgba(0,0,0,0.8)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-mono font-bold text-xl mb-4 uppercase text-center text-yellow-400">
              SELECT{" "}
              {modalType === "accessory"
                ? "ACCESSORY"
                : modalType === "clothing"
                  ? "CLOTHING"
                  : modalType === "top"
                    ? "HAIR STYLE"
                    : "MOUTH"}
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
                    className={`${
                      avatarState.accessory === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } retro-btn text-xs font-mono`}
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
                    className={`${
                      avatarState.clothing === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } retro-btn text-xs font-mono`}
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
                    className={`${
                      avatarState.top === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } retro-btn text-xs font-mono`}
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
                    className={`${
                      avatarState.mouth === item ? "retro-btn-primary" : "retro-btn-secondary"
                    } retro-btn text-xs font-mono`}
                  >
                    {item}
                  </button>
                ))}
            </div>
            <Button onClick={() => setModalType(null)} className="retro-btn retro-btn-danger w-full mt-4 font-mono">
              CLOSE
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
