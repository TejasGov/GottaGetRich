"use client"

import { useState, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { motion, AnimatePresence } from "framer-motion"

type IntroStage = "typing" | "sigh" | "ready-text" | "ready-button" | "city" | "motto" | "complete"

interface IntroSequenceProps {
  onComplete: () => void
}

export default function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [stage, setStage] = useState<IntroStage>("typing")
  const [currentLine, setCurrentLine] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  const emojis = useMemo(() => {
    const emojiList = []
    const circles = [120, 160, 200]
    const emojisPerCircle = [8, 12, 16]
    const emojiTypes = ["💰", "💸", "💵", "💴", "💶", "💷", "🤑", "💎"]

    circles.forEach((radius, circleIndex) => {
      const count = emojisPerCircle[circleIndex]
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * 2 * Math.PI
        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius

        emojiList.push({
          id: `emoji-${circleIndex}-${i}`,
          finalX: x,
          finalY: y,
          delay: circleIndex * 0.01 + i * 0.002,
          emoji: emojiTypes[i % emojiTypes.length],
          scale: 1 - circleIndex * 0.15,
        })
      }
    })

    return emojiList
  }, [])

  // Split text into lines with 3 words each
  const lines = [
    "Hello, welcome to",
    "a peaceful world,",
    "savor the moment",
    "while it lasts",
    "as now you",
    "tread upon a",
    "perilous journey.",
  ]

  useEffect(() => {
    if (stage === "typing") {
      if (currentLine < lines.length) {
        const timer = setTimeout(() => {
          setCurrentLine(currentLine + 1)
        }, 600) // Show each line every 600ms
        return () => clearTimeout(timer)
      } else {
        // Text completed, move to sigh after a pause
        const timer = setTimeout(() => {
          setStage("sigh")
        }, 1000)
        return () => clearTimeout(timer)
      }
    }
  }, [stage, currentLine, lines.length])

  useEffect(() => {
    if (stage === "sigh") {
      const timer = setTimeout(() => {
        setStage("ready-text")
      }, 2000) // 2 second pause after sigh
      return () => clearTimeout(timer)
    }
  }, [stage])

  useEffect(() => {
    if (stage === "ready-text") {
      const timer = setTimeout(() => {
        setStage("ready-button")
      }, 1200) // Show "Are you ready?" for 1.2 seconds
      return () => clearTimeout(timer)
    }
  }, [stage])

  useEffect(() => {
    if (stage === "city") {
      // Brief pause on city image before showing motto
      const timer = setTimeout(() => {
        setStage("motto")
      }, 1000)
      return () => clearTimeout(timer)
    }

    if (stage === "motto") {
      // Show motto for a few seconds then complete
      const timer = setTimeout(() => {
        setStage("complete")
        onComplete()
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [stage, onComplete])

  const handleYesClick = () => {
    setStage("city")
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Background Images with blur and grain */}
      <div
        className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
        style={{
          backgroundImage:
            stage === "typing" || stage === "sigh" || stage === "ready-text" || stage === "ready-button"
              ? "url('/lakeside.jpg')"
              : "url('/big-city.jpg')",
          filter: "blur(2px)",
        }}
      />

      {/* Grain texture overlay */}
      <div
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundRepeat: "repeat",
          mixBlendMode: "overlay",
        }}
      />

      <div className="relative z-10 flex flex-col items-center justify-start h-full px-6 pt-[25vh]">
        {stage === "typing" && (
          <div className="max-w-4xl">
            <div className="text-xl md:text-2xl lg:text-3xl font-pixel text-white pixel-text-stroke leading-relaxed space-y-2">
              {lines.slice(0, currentLine).map((line, index) => (
                <p key={index} className="animate-fade-in">
                  {line}
                </p>
              ))}
              {currentLine < lines.length && <span className="animate-pulse">|</span>}
            </div>
          </div>
        )}

        {stage === "sigh" && (
          <div className="max-w-4xl animate-fade-in">
            <div className="text-xl md:text-2xl lg:text-3xl font-pixel text-white pixel-text-stroke leading-relaxed space-y-2 mb-8">
              {lines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </div>
            <p className="text-2xl md:text-3xl font-pixel text-white pixel-text-stroke text-center">(Sigh....)</p>
          </div>
        )}

        {(stage === "ready-text" || stage === "ready-button") && (
          <div className="fixed inset-0 flex flex-col items-center justify-center space-y-8 z-20">
            {stage === "ready-text" && (
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-pixel text-white pixel-text-stroke animate-fade-in">
                Are you ready?
              </h2>
            )}

            <div
              className="relative inline-flex items-center justify-center"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <motion.div
                className="absolute inset-0 rounded-lg opacity-0"
                animate={
                  isHovered
                    ? {
                        opacity: [0, 0.8, 0],
                        scale: [1, 1.2, 1],
                        boxShadow: [
                          "0 0 0px rgba(59, 130, 246, 0)",
                          "0 0 40px rgba(59, 130, 246, 0.8)",
                          "0 0 0px rgba(59, 130, 246, 0)",
                        ],
                      }
                    : {}
                }
                transition={{
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              />

              <AnimatePresence>
                {isHovered && (
                  <motion.div
                    className="absolute pointer-events-none left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                    animate={{
                      rotate: -360,
                    }}
                    transition={{
                      duration: 20,
                      repeat: Number.POSITIVE_INFINITY,
                      ease: "linear",
                    }}
                  >
                    {emojis.map((emoji) => (
                      <motion.div
                        key={emoji.id}
                        className="absolute pointer-events-none text-3xl -translate-x-1/2 -translate-y-1/2"
                        initial={{
                          x: 0,
                          y: 0,
                          opacity: 0,
                          scale: 0,
                        }}
                        animate={{
                          x: emoji.finalX,
                          y: emoji.finalY,
                          opacity: [1, 0.6, 1],
                          scale: emoji.scale,
                        }}
                        exit={{
                          opacity: 0,
                          scale: 0,
                          transition: { duration: 0.2 },
                        }}
                        transition={{
                          duration: 0.6,
                          delay: emoji.delay,
                          ease: "easeOut",
                          opacity: {
                            duration: 2,
                            repeat: Number.POSITIVE_INFINITY,
                            ease: "easeInOut",
                          },
                        }}
                        style={{
                          filter: "drop-shadow(0 0 8px rgba(255, 215, 0, 0.6))",
                        }}
                      >
                        {emoji.emoji}
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                onClick={handleYesClick}
                className="retro-btn retro-btn-primary text-xl md:text-2xl px-12 py-6 font-pixel relative z-10"
              >
                YES
              </Button>
            </div>
          </div>
        )}

        {/* Motto stage */}
        {stage === "motto" && (
          <div className="absolute inset-0 flex items-center justify-center">
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-black text-white drop-shadow-2xl tracking-wider animate-fade-in">
              I GOTTA GET RICH
            </h1>
          </div>
        )}
      </div>
    </div>
  )
}
