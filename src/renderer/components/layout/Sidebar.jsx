import React from 'react'
import { useApp } from '../../App.jsx'

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1" y="1" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.9"/>
        <rect x="10" y="1" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.6"/>
        <rect x="1" y="10" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.6"/>
        <rect x="10" y="10" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.9"/>
      </svg>
    ),
  },
  {
    id: 'receive',
    label: 'Receive',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M9 2V12M9 12L5 8M9 12L13 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 15H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
    badge: 'incomingRequests',
  },
  {
    id: 'send',
    label: 'Send',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M9 16V6M9 6L5 10M9 6L13 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 3H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    id: 'history',
    label: 'History',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M9 5V9L12 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M9 1.5V3M9 15V16.5M1.5 9H3M15 9H16.5M3.17 3.17L4.23 4.23M13.77 13.77L14.83 14.83M3.17 14.83L4.23 13.77M13.77 4.23L14.83 3.17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
]

export default function Sidebar({ currentPage, onNavigate }) {
  const { isDark, transfers } = useApp()

  return (
    <aside
      className={`w-16 flex flex-col items-center py-2 gap-1 shrink-0 border-r ${
        isDark ? 'bg-[#1C1C1C] border-white/8' : 'bg-[#F0F0F0] border-black/8'
      }`}
    >
      {NAV_ITEMS.map(item => {
        const isActive = currentPage === item.id
        const badgeCount = item.badge === 'incomingRequests'
          ? transfers.incomingRequests.length
          : 0

        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            title={item.label}
            className={`
              relative w-12 h-12 flex flex-col items-center justify-center gap-1 rounded-win transition-all
              ${isActive
                ? 'bg-[#0078D4] text-white shadow-lg'
                : isDark
                  ? 'text-white/50 hover:text-white hover:bg-white/8'
                  : 'text-black/40 hover:text-black/80 hover:bg-black/5'
              }
            `}
          >
            {item.icon}
            <span className="text-[8px] font-medium leading-none opacity-80">
              {item.label}
            </span>

            {/* Badge for incoming transfers */}
            {badgeCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center font-bold animate-pulse">
                {badgeCount}
              </span>
            )}
          </button>
        )
      })}
    </aside>
  )
}
