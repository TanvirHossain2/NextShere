import React, { useState } from 'react'
import { useApp } from '../../App.jsx'
import TransferItem from '../shared/TransferItem.jsx'
import { PROTOCOLS } from '../../constants.js'

export default function History() {
  const { isDark, transfers } = useApp()
  const { history, clearHistory } = transfers
  const [filter, setFilter] = useState('all')

  const filteredHistory = history.filter(t => {
    if (filter === 'all') return true
    return t.protocol === filter
  })

  const handleClearHistory = async () => {
    if (window.confirm && !window.confirm('ইতিহাস মুছে ফেলবেন?')) return
    await clearHistory()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
            ট্রান্সফার ইতিহাস
          </h1>
          <p className={`text-sm mt-1 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
            সব প্রাপ্ত ফাইলের তালিকা
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleClearHistory}
            className={`text-sm px-3 py-1.5 rounded-win transition-all ${
              isDark
                ? 'text-red-400 hover:text-white hover:bg-red-900/50'
                : 'text-red-500 hover:bg-red-50'
            }`}
          >
            সব মুছুন
          </button>
        )}
      </div>

      {/* Filter tabs */}
      {history.length > 0 && (
        <div className={`flex gap-1 p-1 rounded-win ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
          {[
            { id: 'all', label: 'সব' },
            { id: PROTOCOLS.BLUETOOTH, label: 'Bluetooth' },
            { id: PROTOCOLS.QUICKSHARE, label: 'Quick Share' },
            { id: PROTOCOLS.AIRDROP, label: 'AirDrop' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex-1 py-1.5 rounded text-xs font-medium transition-all ${
                filter === tab.id
                  ? 'bg-[#0078D4] text-white shadow'
                  : isDark
                    ? 'text-white/50 hover:text-white'
                    : 'text-black/50 hover:text-black'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* History list */}
      {filteredHistory.length > 0 ? (
        <div className="space-y-2">
          {filteredHistory.map((transfer, i) => (
            <TransferItem key={i} transfer={transfer} showActions={true} />
          ))}
        </div>
      ) : (
        <div className={`text-center py-20 ${isDark ? 'text-white/20' : 'text-black/20'}`}>
          <div className="text-5xl mb-4">🕐</div>
          <div className="text-sm">
            {filter === 'all' ? 'এখনো কোনো ফাইল পাওয়া হয়নি' : `${filter} থেকে কোনো ফাইল নেই`}
          </div>
        </div>
      )}
    </div>
  )
}
