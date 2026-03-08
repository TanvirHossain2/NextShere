import React from 'react'
import { useApp } from '../../App.jsx'
import ProtocolCard from '../shared/ProtocolCard.jsx'
import TransferItem from '../shared/TransferItem.jsx'
import { PROTOCOLS } from '../../constants.js'

export default function Dashboard() {
  const { isDark, settings, protocols, transfers, setCurrentPage, PAGES } = useApp()
  const { isReceiving, loading, protocolStatus, startReceiving, stopReceiving, toggleProtocol } = protocols

  const recentTransfers = transfers.history.slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
          NextShere
        </h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          {settings?.deviceName} • মাল্টি-প্রোটোকল ফাইল শেয়ারিং
        </p>
      </div>

      {/* Main receive toggle */}
      <div
        className={`rounded-win-xl p-6 border relative overflow-hidden ${
          isDark
            ? 'bg-gradient-to-br from-[#0078D4]/20 to-[#005A9E]/10 border-[#0078D4]/30'
            : 'bg-gradient-to-br from-[#0078D4]/10 to-[#EBF4FF] border-[#0078D4]/20'
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-lg font-semibold mb-1 ${isDark ? 'text-white' : 'text-black'}`}>
              {isReceiving ? '📡 ফাইল গ্রহণ করছে...' : '⏸️ ফাইল গ্রহণ বন্ধ'}
            </div>
            <div className={`text-sm ${isDark ? 'text-white/60' : 'text-black/50'}`}>
              {isReceiving
                ? 'তিনটি প্রোটোকলে দৃশ্যমান — Bluetooth, Quick Share, AirDrop'
                : 'Start করুন যাতে অন্যরা আপনাকে খুঁজে পায়'
              }
            </div>
          </div>

          <button
            onClick={isReceiving ? stopReceiving : startReceiving}
            disabled={loading}
            className={`
              px-6 py-3 rounded-win-lg font-semibold text-sm transition-all shadow-lg
              ${loading ? 'opacity-50 cursor-not-allowed' : ''}
              ${isReceiving
                ? 'bg-red-500 hover:bg-red-600 text-white'
                : 'bg-[#0078D4] hover:bg-[#106EBE] text-white'
              }
            `}
          >
            {loading ? '...' : isReceiving ? 'বন্ধ করুন' : 'শুরু করুন'}
          </button>
        </div>

        {/* Active protocol indicators */}
        {isReceiving && (
          <div className="flex gap-2 mt-4">
            {[PROTOCOLS.BLUETOOTH, PROTOCOLS.QUICKSHARE, PROTOCOLS.AIRDROP].map(p => (
              <div
                key={p}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
                  protocolStatus[p] === 'active'
                    ? 'bg-green-500/20 text-green-400'
                    : isDark ? 'bg-white/10 text-white/30' : 'bg-black/5 text-black/30'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    protocolStatus[p] === 'active' ? 'bg-green-400 status-dot-active' : 'bg-current opacity-40'
                  }`}
                />
                {p === PROTOCOLS.BLUETOOTH ? 'BT' : p === PROTOCOLS.QUICKSHARE ? 'QS' : 'AD'}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Protocol cards */}
      <div>
        <h2 className={`text-sm font-medium mb-3 ${isDark ? 'text-white/60' : 'text-black/50'}`}>
          PROTOCOLS
        </h2>
        <div className="grid grid-cols-1 gap-3">
          {[PROTOCOLS.BLUETOOTH, PROTOCOLS.QUICKSHARE, PROTOCOLS.AIRDROP].map(protocol => (
            <ProtocolCard
              key={protocol}
              protocol={protocol}
              status={protocolStatus[protocol]}
              enabled={settings?.protocols?.[protocol] ?? true}
              onToggle={toggleProtocol}
            />
          ))}
        </div>
      </div>

      {/* Recent transfers */}
      {recentTransfers.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-sm font-medium ${isDark ? 'text-white/60' : 'text-black/50'}`}>
              সাম্প্রতিক
            </h2>
            <button
              onClick={() => setCurrentPage(PAGES.HISTORY)}
              className={`text-xs ${isDark ? 'text-[#0078D4] hover:text-blue-300' : 'text-[#0078D4] hover:text-blue-700'}`}
            >
              সব দেখুন →
            </button>
          </div>
          <div className="space-y-2">
            {recentTransfers.map((t, i) => (
              <TransferItem key={i} transfer={t} showActions={true} />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {recentTransfers.length === 0 && !isReceiving && (
        <div className={`text-center py-12 ${isDark ? 'text-white/25' : 'text-black/25'}`}>
          <div className="text-5xl mb-4">📡</div>
          <div className="text-sm">শুরু করুন — অন্য ডিভাইস থেকে ফাইল পাঠান</div>
        </div>
      )}
    </div>
  )
}
