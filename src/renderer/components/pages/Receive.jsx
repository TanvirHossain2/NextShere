import React from 'react'
import { useApp } from '../../App.jsx'
import ProgressBar from '../shared/ProgressBar.jsx'
import { PROTOCOLS, PROTOCOL_INFO, formatFileSize } from '../../constants.js'

function IncomingRequest({ request, onAccept, onReject, isDark }) {
  const protocolInfo = PROTOCOL_INFO[request.protocol]
  const files = request.files || []
  const totalSize = files.reduce((sum, f) => sum + (f.size || 0), 0)

  return (
    <div
      className={`rounded-win-xl p-5 border-2 transition-all animate-slide-up ${
        isDark
          ? 'bg-[#0078D4]/10 border-[#0078D4]/40'
          : 'bg-[#0078D4]/5 border-[#0078D4]/30 shadow-md'
      }`}
    >
      {/* Protocol badge */}
      <div className="flex items-center gap-2 mb-4">
        <span
          className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
          style={{ backgroundColor: protocolInfo?.color || '#0078D4' }}
        >
          {protocolInfo?.label || request.protocol}
        </span>
        <span className={`text-xs ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          ফাইল আসছে
        </span>
      </div>

      {/* Sender info */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
            isDark ? 'bg-white/10' : 'bg-black/8'
          }`}
        >
          {(request.deviceName || '?')[0].toUpperCase()}
        </div>
        <div>
          <div className={`font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
            {request.deviceName || 'অজানা ডিভাইস'}
          </div>
          <div className={`text-sm ${isDark ? 'text-white/50' : 'text-black/50'}`}>
            {files.length === 1
              ? files[0].name
              : `${files.length}টি ফাইল`
            }
            {totalSize > 0 && ` • ${formatFileSize(totalSize)}`}
          </div>
        </div>
      </div>

      {/* File list (if multiple) */}
      {files.length > 1 && (
        <div className={`rounded-win p-3 mb-4 ${isDark ? 'bg-white/5' : 'bg-black/5'}`}>
          {files.slice(0, 4).map((f, i) => (
            <div key={i} className={`flex items-center justify-between py-1 text-xs ${isDark ? 'text-white/70' : 'text-black/60'}`}>
              <span className="truncate flex-1">{f.name}</span>
              {f.size > 0 && <span className="ml-2 shrink-0 opacity-60">{formatFileSize(f.size)}</span>}
            </div>
          ))}
          {files.length > 4 && (
            <div className={`text-xs opacity-40 pt-1 ${isDark ? 'text-white' : 'text-black'}`}>
              +{files.length - 4} আরও ফাইল
            </div>
          )}
        </div>
      )}

      {/* Accept/Reject buttons */}
      <div className="flex gap-3">
        <button
          onClick={() => onAccept(request)}
          className="flex-1 py-2.5 rounded-win bg-[#107C10] hover:bg-green-700 text-white text-sm font-medium transition-all"
        >
          ✓ গ্রহণ করুন
        </button>
        <button
          onClick={() => onReject(request)}
          className={`flex-1 py-2.5 rounded-win text-sm font-medium transition-all ${
            isDark
              ? 'bg-white/10 hover:bg-red-900/50 text-white/80 hover:text-white'
              : 'bg-black/8 hover:bg-red-100 text-black/70 hover:text-red-700'
          }`}
        >
          ✕ প্রত্যাখ্যান
        </button>
      </div>
    </div>
  )
}

function ActiveTransfer({ transfer, isDark }) {
  const protocolInfo = PROTOCOL_INFO[transfer.protocol]

  return (
    <div
      className={`rounded-win-lg p-4 border transition-all ${
        isDark ? 'bg-white/5 border-white/8' : 'bg-white/80 border-black/8 shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className={`font-medium text-sm ${isDark ? 'text-white' : 'text-black'}`}>
            {transfer.files?.[0]?.name || 'ফাইল পাচ্ছি...'}
          </div>
          <div className={`text-xs ${isDark ? 'text-white/40' : 'text-black/40'}`}>
            {transfer.deviceName} • {protocolInfo?.label}
          </div>
        </div>
        <span className={`text-xs px-2 py-1 rounded-full ${isDark ? 'bg-[#0078D4]/20 text-[#0078D4]' : 'bg-blue-50 text-[#0078D4]'}`}>
          {transfer.progress || 0}%
        </span>
      </div>
      <ProgressBar progress={transfer.progress || 0} animated={true} />
    </div>
  )
}

export default function Receive() {
  const { isDark, protocols, transfers } = useApp()
  const { isReceiving, loading, startReceiving, stopReceiving } = protocols
  const { incomingRequests, activeTransfers, acceptTransfer, rejectTransfer } = transfers

  const handleAccept = (request) => {
    acceptTransfer({ transferId: request.transferId, protocol: request.protocol })
  }

  const handleReject = (request) => {
    rejectTransfer({ transferId: request.transferId, protocol: request.protocol })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
          ফাইল গ্রহণ
        </h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          Bluetooth, Quick Share এবং AirDrop দিয়ে ফাইল নিন
        </p>
      </div>

      {/* Receiving status */}
      <div
        className={`flex items-center justify-between p-4 rounded-win-lg border ${
          isReceiving
            ? isDark
              ? 'bg-green-500/10 border-green-500/30'
              : 'bg-green-50 border-green-200'
            : isDark
              ? 'bg-white/5 border-white/8'
              : 'bg-white border-black/8 shadow-sm'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${isReceiving ? 'bg-green-400 status-dot-active' : isDark ? 'bg-white/20' : 'bg-black/20'}`} />
          <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-black'}`}>
            {isReceiving ? 'গ্রহণ চালু আছে' : 'গ্রহণ বন্ধ'}
          </span>
        </div>
        <button
          onClick={isReceiving ? stopReceiving : startReceiving}
          disabled={loading}
          className={`px-4 py-1.5 rounded-win text-xs font-medium transition-all ${
            loading ? 'opacity-50' : ''
          } ${
            isReceiving
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-[#0078D4] hover:bg-[#106EBE] text-white'
          }`}
        >
          {loading ? '...' : isReceiving ? 'বন্ধ করুন' : 'শুরু করুন'}
        </button>
      </div>

      {/* Incoming requests */}
      {incomingRequests.length > 0 && (
        <div>
          <h2 className={`text-sm font-medium mb-3 ${isDark ? 'text-white/60' : 'text-black/50'}`}>
            আসছে ({incomingRequests.length})
          </h2>
          <div className="space-y-3">
            {incomingRequests.map(req => (
              <IncomingRequest
                key={req.transferId}
                request={req}
                onAccept={handleAccept}
                onReject={handleReject}
                isDark={isDark}
              />
            ))}
          </div>
        </div>
      )}

      {/* Active transfers */}
      {activeTransfers.length > 0 && (
        <div>
          <h2 className={`text-sm font-medium mb-3 ${isDark ? 'text-white/60' : 'text-black/50'}`}>
            চলছে ({activeTransfers.length})
          </h2>
          <div className="space-y-3">
            {activeTransfers.map(t => (
              <ActiveTransfer key={t.transferId} transfer={t} isDark={isDark} />
            ))}
          </div>
        </div>
      )}

      {/* Waiting state */}
      {isReceiving && incomingRequests.length === 0 && activeTransfers.length === 0 && (
        <div className={`text-center py-16 ${isDark ? 'text-white/25' : 'text-black/25'}`}>
          <div className="text-6xl mb-4 animate-pulse-slow">📡</div>
          <div className="text-base font-medium mb-2">অপেক্ষা করছে...</div>
          <div className="text-sm opacity-70">
            অন্য ডিভাইস থেকে Bluetooth, Quick Share বা AirDrop দিয়ে ফাইল পাঠান
          </div>
        </div>
      )}

      {/* Not receiving state */}
      {!isReceiving && incomingRequests.length === 0 && (
        <div className={`text-center py-16 ${isDark ? 'text-white/20' : 'text-black/20'}`}>
          <div className="text-6xl mb-4">⏸️</div>
          <div className="text-sm">গ্রহণ শুরু করুন যাতে অন্যরা ফাইল পাঠাতে পারে</div>
        </div>
      )}
    </div>
  )
}
