"use client"

import type React from "react"

interface WindowProps {
  title: string
  onClose?: () => void
  children: React.ReactNode
  className?: string
}

export default function Window({ title, onClose, children, className = "" }: WindowProps) {
  return (
    <div className={`flex flex-col ${className}`}>
      {/* Title Bar */}
      <div className="flex items-center justify-between bg-[#000080]/90 backdrop-blur-md text-white px-2 py-1 border-2 border-white/30">
        <span className="font-['VT323'] text-xl">{title}</span>
        {onClose && (
          <button
            onClick={onClose}
            className="w-6 h-6 bg-gray-400/80 backdrop-blur-sm text-black font-['VT323'] text-xl leading-none border-2 border-white/50 hover:bg-gray-300/80 flex items-center justify-center"
            style={{ boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.5), inset -2px -2px 0 rgba(0,0,0,0.5)" }}
          >
            X
          </button>
        )}
      </div>
      {/* Window Content */}
      <div
        className="bg-white/20 backdrop-blur-md border-2 border-white/30 p-2 flex-1 overflow-auto"
        style={{ boxShadow: "inset 2px 2px 0 rgba(255,255,255,0.3), inset -2px -2px 0 rgba(0,0,0,0.3)" }}
      >
        {children}
      </div>
    </div>
  )
}
