"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"

interface Career {
  title: string
  salary: number
}

const careers: Career[] = [
  { title: "FullStack Dev", salary: 5000 },
  { title: "Prod Manager", salary: 6000 },
  { title: "DevOps Engineer", salary: 6500 },
  { title: "AI/ML SWE", salary: 7250 },
  { title: "Quant Analyst", salary: 8000 },
]

interface CareerWheelProps {
  onCareerSelected: (career: string, salary: number) => void
}

export default function CareerWheel({ onCareerSelected }: CareerWheelProps) {
  const [loading, setLoading] = useState(false)
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null)
  const [dots, setDots] = useState("")

  useEffect(() => {
    if (!loading) return

    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."))
    }, 500)

    return () => clearInterval(interval)
  }, [loading])

  const determineCareer = () => {
    setLoading(true)

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * careers.length)
      const selected = careers[randomIndex]
      setSelectedCareer(selected)
      setLoading(false)
      onCareerSelected(selected.title, selected.salary)
    }, 3000)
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

      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 gap-12">
        <h1 className="text-3xl md:text-5xl font-bold text-white drop-shadow-2xl text-center font-mono tracking-wider">
          CAREER DESTINY
        </h1>

        <div className="text-center space-y-8 min-h-[300px] flex flex-col items-center justify-center">
          {!loading && !selectedCareer && (
            <Button onClick={determineCareer} className="retro-btn retro-btn-primary text-xl px-16 py-8 font-mono">
              REVEAL MY CAREER
            </Button>
          )}

          {loading && (
            <div className="space-y-6 font-mono">
              <p className="text-2xl md:text-4xl text-white font-bold">Your career is</p>
              <div className="text-3xl md:text-5xl text-yellow-400 font-bold min-h-[60px] flex items-center justify-center">
                Loading{dots}
              </div>
            </div>
          )}

          {selectedCareer && (
            <div className="space-y-6 animate-fade-in font-mono">
              <p className="text-2xl md:text-4xl text-white font-bold">Your career is</p>
              <div className="space-y-4 bg-slate-800/50 border-4 border-yellow-400 rounded-lg px-12 py-8">
                <h2 className="text-3xl md:text-5xl font-bold text-yellow-400">{selectedCareer.title}</h2>
                <p className="text-xl md:text-2xl text-white">
                  You will earn <span className="text-green-400 font-bold">${selectedCareer.salary}</span> per cycle
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
