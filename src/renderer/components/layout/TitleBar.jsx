import React from 'react'
import { useApp } from '../../App.jsx'

export default function TitleBar() {
  const { isDark, transfers } = useApp()
  const hasIncoming = transfers.incomingRequests.length > 0

  const handleMinimize = () => window.electron?.invoke('minimize-window')
  const handleMaximize = () => window.electron?.invoke('maximize-window')
  const handleClose = () => window.electron?.invoke('hide-window')

  return (
    <div
      className={`drag-region h-10 flex items-center justify-between px-4 shrink-0 border-b ${
        isDark ? 'border-white/8 bg-[#1C1C1C]' : 'border-black/8 bg-[#F3F3F3]'
      }`}
    >
      {/* Left: App icon + name */}
      <div className="flex items-center gap-2 no-drag">
        <div className="w-5 h-5 rounded bg-[#0078D4] flex items-center justify-center">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M6 1L9 4H7V8H5V4H3L6 1Z" fill="white"/>
            <path d="M2 9H10V11H2V9Z" fill="white"/>
          </svg>
        </div>
        <span className={`text-xs font-medium ${isDark ? 'text-white/80' : 'text-black/70'}`}>
          NextShere
        </span>
        {hasIncoming && (
          <span className="ml-1 px-1.5 py-0.5 bg-[#0078D4] text-white text-[10px] rounded-full font-medium animate-pulse">
            {transfers.incomingRequests.length}
          </span>
        )}
      </div>

      {/* Right: Window controls */}
      <div className="flex items-center no-drag">
        <button
          onClick={handleMinimize}
          className={`w-10 h-10 flex items-center justify-center hover:bg-black/10 transition-colors ${isDark ? 'hover:bg-white/10' : ''}`}
          title="Minimize"
        >
          <svg width="10" height="1" viewBox="0 0 10 1" fill="currentColor">
            <rect width="10" height="1" />
          </svg>
        </button>
        <button
          onClick={handleMaximize}
          className={`w-10 h-10 flex items-center justify-center hover:bg-black/10 transition-colors ${isDark ? 'hover:bg-white/10' : ''}`}
          title="Maximize"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="0.5" y="0.5" width="9" height="9" />
          </svg>
        </button>
        <button
          onClick={handleClose}
          className="w-10 h-10 flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
          title="Minimize to tray"
        >
          <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
            <path d="M0 0L10 10M10 0L0 10" stroke="currentColor" strokeWidth="1.2" />
          </svg>
        </button>
      </div>
    </div>
  )
}
