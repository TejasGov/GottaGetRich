"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { flushSync } from "react-dom"

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark")
  const [mounted, setMounted] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMounted(true)
    const savedTheme = localStorage.getItem("citygame.theme")

    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme)
      document.body.classList.remove("light-theme", "dark-theme")
      document.body.classList.add(`${savedTheme}-theme`)
    } else {
      document.body.classList.remove("light-theme", "dark-theme")
      document.body.classList.add("dark-theme")
    }
  }, [])

  const toggleTheme = useCallback(async () => {
    if (!buttonRef.current) return

    const newTheme = theme === "dark" ? "light" : "dark"

    // Check if View Transition API is supported
    if (!document.startViewTransition) {
      // Fallback for browsers that don't support View Transitions
      setTheme(newTheme)
      localStorage.setItem("citygame.theme", newTheme)
      document.body.classList.remove("light-theme", "dark-theme")
      document.body.classList.add(`${newTheme}-theme`)
      return
    }

    // Wait for the DOM update to complete within the View Transition
    await document.startViewTransition(() => {
      flushSync(() => {
        setTheme(newTheme)
        localStorage.setItem("citygame.theme", newTheme)
        document.body.classList.remove("light-theme", "dark-theme")
        document.body.classList.add(`${newTheme}-theme`)
      })
    }).ready

    // Calculate coordinates for circular spread animation
    const { top, left, width, height } = buttonRef.current.getBoundingClientRect()
    const x = left + width / 2
    const y = top + height / 2
    const maxRadius = Math.hypot(Math.max(left, window.innerWidth - left), Math.max(top, window.innerHeight - top))

    // Apply circular spread animation
    document.documentElement.animate(
      {
        clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxRadius}px at ${x}px ${y}px)`],
      },
      {
        duration: 400,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      },
    )
  }, [theme])

  if (!mounted) return null

  return (
    <>
      <div className="theme-toggle">
        <button ref={buttonRef} onClick={toggleTheme} className="retro-btn retro-btn-secondary text-xs">
          {theme === "dark" ? "🌙 DARK" : "☀️ LIGHT"}
        </button>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            ::view-transition-old(root),
            ::view-transition-new(root) {
              animation: none;
              mix-blend-mode: normal;
            }
          `,
        }}
      />
    </>
  )
}
