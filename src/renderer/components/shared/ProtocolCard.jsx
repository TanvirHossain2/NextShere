import React from 'react'
import { useApp } from '../../App.jsx'
import { PROTOCOL_INFO } from '../../constants.js'

const ProtocolIcons = {
  bluetooth: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M11 3L16 8L11 13M11 13L16 18M11 13L6 18M11 13L6 8M11 3V19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  quickshare: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M11 4L17 11L11 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5 4L11 11L5 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  airdrop: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <circle cx="11" cy="11" r="3" fill="currentColor" opacity="0.9"/>
      <path d="M4 11C4 7.134 7.134 4 11 4C14.866 4 18 7.134 18 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7"/>
      <path d="M1 11C1 5.477 5.477 1 11 1C16.523 1 21 5.477 21 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.4"/>
    </svg>
  ),
}

const statusConfig = {
  active: { label: 'চালু', color: '#22C55E', pulse: true },
  inactive: { label: 'বন্ধ', color: '#6B7280', pulse: false },
  error: { label: 'ত্রুটি', color: '#EF4444', pulse: false },
  unavailable: { label: 'নেই', color: '#F59E0B', pulse: false },
}

export default function ProtocolCard({ protocol, status, enabled, onToggle }) {
  const { isDark } = useApp()
  const info = PROTOCOL_INFO[protocol]
  const statusInfo = statusConfig[status] || statusConfig.inactive
  const icon = ProtocolIcons[info.icon]

  return (
    <div
      className={`rounded-win-lg p-4 border transition-all ${
        isDark
          ? 'bg-white/5 border-white/8 hover:bg-white/8'
          : 'bg-white/80 border-black/8 hover:bg-white shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        {/* Protocol icon + name */}
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-win flex items-center justify-center"
            style={{ backgroundColor: `${info.color}20`, color: info.color }}
          >
            {icon}
          </div>
          <div>
            <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-black'}`}>
              {info.label}
            </div>
            <div className={`text-xs ${isDark ? 'text-white/40' : 'text-black/40'}`}>
              {info.description}
            </div>
          </div>
        </div>

        {/* Toggle */}
        <button
          onClick={() => onToggle?.(protocol, !enabled)}
          className={`
            relative w-10 h-5.5 rounded-full transition-all
            ${enabled
              ? 'bg-[#0078D4]'
              : isDark ? 'bg-white/15' : 'bg-black/15'
            }
          `}
          style={{ minWidth: '40px', height: '22px' }}
        >
          <span
            className={`
              absolute top-0.5 w-4.5 h-4.5 bg-white rounded-full shadow transition-all
              ${enabled ? 'left-[calc(100%-20px)]' : 'left-0.5'}
            `}
            style={{ width: '18px', height: '18px', top: '2px' }}
          />
        </button>
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-2">
        <span
          className={`w-2 h-2 rounded-full flex-shrink-0 ${statusInfo.pulse ? 'status-dot-active' : ''}`}
          style={{ backgroundColor: statusInfo.color }}
        />
        <span className={`text-xs ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          {statusInfo.label}
          {status === 'active' && ' • দৃশ্যমান'}
        </span>
      </div>
    </div>
  )
}
