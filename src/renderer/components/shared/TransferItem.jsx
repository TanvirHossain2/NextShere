import React from 'react'
import { useApp } from '../../App.jsx'
import { IPC, PROTOCOLS, formatFileSize, formatDateTime, getFileIconType } from '../../constants.js'

const FileIcons = {
  image: '🖼️',
  video: '🎬',
  audio: '🎵',
  document: '📄',
  archive: '📦',
  code: '💻',
  apk: '📱',
  file: '📁',
}

const ProtocolBadge = {
  [PROTOCOLS.BLUETOOTH]: { label: 'Bluetooth', color: '#0078D4' },
  [PROTOCOLS.QUICKSHARE]: { label: 'Quick Share', color: '#4CAF50' },
  [PROTOCOLS.AIRDROP]: { label: 'AirDrop', color: '#FF9500' },
}

const StatusColors = {
  completed: '#22C55E',
  failed: '#EF4444',
  cancelled: '#6B7280',
}

export default function TransferItem({ transfer, showActions = false }) {
  const { isDark } = useApp()

  const files = transfer.files || []
  const mainFile = files[0]
  const protocol = transfer.protocol
  const protocolBadge = ProtocolBadge[protocol] || { label: protocol, color: '#666' }
  const iconType = mainFile ? getFileIconType(mainFile.name) : 'file'
  const statusColor = StatusColors[transfer.status] || '#6B7280'

  const openFile = async () => {
    if (mainFile?.path) {
      await window.electron?.invoke(IPC.OPEN_FILE, { filePath: mainFile.path })
    }
  }

  const openFolder = async () => {
    if (mainFile?.path) {
      const folder = mainFile.path.substring(0, mainFile.path.lastIndexOf('\\') || mainFile.path.lastIndexOf('/'))
      await window.electron?.invoke(IPC.OPEN_FOLDER, { folderPath: folder })
    }
  }

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-win border transition-all ${
        isDark
          ? 'bg-white/3 border-white/6 hover:bg-white/6'
          : 'bg-white/60 border-black/6 hover:bg-white shadow-sm'
      }`}
    >
      {/* File icon */}
      <div className="text-2xl w-9 text-center shrink-0">
        {FileIcons[iconType] || FileIcons.file}
      </div>

      {/* File info */}
      <div className="flex-1 min-w-0">
        <div className={`text-sm font-medium truncate ${isDark ? 'text-white' : 'text-black'}`}>
          {files.length === 1
            ? (mainFile?.name || 'Unknown file')
            : `${files.length}টি ফাইল`
          }
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          {mainFile?.size > 0 && (
            <span className={`text-xs ${isDark ? 'text-white/40' : 'text-black/40'}`}>
              {formatFileSize(mainFile.size)}
            </span>
          )}
          {transfer.deviceName && (
            <span className={`text-xs ${isDark ? 'text-white/40' : 'text-black/40'}`}>
              • {transfer.deviceName}
            </span>
          )}
          {transfer.timestamp && (
            <span className={`text-xs ${isDark ? 'text-white/30' : 'text-black/30'}`}>
              • {formatDateTime(transfer.timestamp)}
            </span>
          )}
        </div>
      </div>

      {/* Right side: protocol badge + status + actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Protocol badge */}
        <span
          className="px-1.5 py-0.5 rounded text-[9px] font-medium text-white"
          style={{ backgroundColor: protocolBadge.color }}
        >
          {protocolBadge.label}
        </span>

        {/* Status dot */}
        {transfer.status && (
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: statusColor }}
            title={transfer.status}
          />
        )}

        {/* Actions */}
        {showActions && transfer.status === 'completed' && (
          <div className="flex gap-1">
            <button
              onClick={openFile}
              className={`text-xs px-2 py-1 rounded transition-all ${
                isDark
                  ? 'text-white/60 hover:text-white hover:bg-white/10'
                  : 'text-black/50 hover:text-black hover:bg-black/8'
              }`}
              title="ফাইল খুলুন"
            >
              খুলুন
            </button>
            <button
              onClick={openFolder}
              className={`text-xs px-2 py-1 rounded transition-all ${
                isDark
                  ? 'text-white/60 hover:text-white hover:bg-white/10'
                  : 'text-black/50 hover:text-black hover:bg-black/8'
              }`}
              title="ফোল্ডার খুলুন"
            >
              ফোল্ডার
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
