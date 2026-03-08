import React from 'react'
import { useApp } from '../../App.jsx'

export default function ProgressBar({ progress = 0, color = '#0078D4', animated = true, label }) {
  const { isDark } = useApp()

  return (
    <div className="w-full">
      {label && (
        <div className={`flex justify-between text-xs mb-1 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          <span>{label}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      )}
      <div
        className={`w-full h-1.5 rounded-full overflow-hidden ${
          isDark ? 'bg-white/10' : 'bg-black/10'
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 relative overflow-hidden ${animated && progress < 100 ? 'shimmer' : ''}`}
          style={{
            width: `${Math.min(100, Math.max(0, progress))}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  )
}
