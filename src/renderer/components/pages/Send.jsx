import React, { useState, useRef } from 'react'
import { useApp } from '../../App.jsx'
import { formatFileSize } from '../../constants.js'

export default function Send() {
  const { isDark } = useApp()
  const [selectedFiles, setSelectedFiles] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  const handleFileDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    setSelectedFiles(prev => [...prev, ...files])
  }

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files)
    setSelectedFiles(prev => [...prev, ...files])
  }

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
          ফাইল পাঠান
        </h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          কাছের ডিভাইসে ফাইল পাঠান
        </p>
      </div>

      {/* Info banner */}
      <div className={`rounded-win-lg p-4 border ${isDark ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-yellow-50 border-yellow-200'}`}>
        <div className={`text-sm ${isDark ? 'text-yellow-300' : 'text-yellow-800'}`}>
          <strong>📌 টিপস:</strong> ফাইল পাঠাতে, আপনার Android ফোন থেকে Quick Share বা Bluetooth ব্যবহার করুন,
          অথবা iPhone থেকে AirDrop দিয়ে এই PC-তে পাঠান। সরাসরি PC থেকে পাঠাতে নিচের অপশন ব্যবহার করুন।
        </div>
      </div>

      {/* File drop zone */}
      <div>
        <h2 className={`text-sm font-medium mb-3 ${isDark ? 'text-white/60' : 'text-black/50'}`}>
          ফাইল বেছে নিন
        </h2>
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleFileDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            rounded-win-xl p-10 border-2 border-dashed cursor-pointer text-center transition-all
            ${isDragging
              ? 'border-[#0078D4] bg-[#0078D4]/10'
              : isDark
                ? 'border-white/15 hover:border-white/25 hover:bg-white/3'
                : 'border-black/15 hover:border-black/25 hover:bg-black/3'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="text-4xl mb-3">📂</div>
          <div className={`font-medium mb-1 ${isDark ? 'text-white/80' : 'text-black/70'}`}>
            ফাইল এখানে টেনে আনুন
          </div>
          <div className={`text-sm ${isDark ? 'text-white/40' : 'text-black/40'}`}>
            অথবা ক্লিক করে বেছে নিন
          </div>
        </div>
      </div>

      {/* Selected files */}
      {selectedFiles.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className={`text-sm font-medium ${isDark ? 'text-white/60' : 'text-black/50'}`}>
              নির্বাচিত ফাইল ({selectedFiles.length})
            </h2>
            <button
              onClick={() => setSelectedFiles([])}
              className={`text-xs ${isDark ? 'text-red-400 hover:text-red-300' : 'text-red-500 hover:text-red-700'}`}
            >
              সব সরান
            </button>
          </div>
          <div className="space-y-2">
            {selectedFiles.map((file, i) => (
              <div
                key={i}
                className={`flex items-center justify-between p-3 rounded-win border ${
                  isDark ? 'bg-white/5 border-white/8' : 'bg-white/80 border-black/8 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-xl shrink-0">📄</span>
                  <div className="min-w-0">
                    <div className={`text-sm truncate ${isDark ? 'text-white' : 'text-black'}`}>{file.name}</div>
                    <div className={`text-xs ${isDark ? 'text-white/40' : 'text-black/40'}`}>{formatFileSize(file.size)}</div>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(i)}
                  className={`ml-3 text-xs px-2 py-1 rounded transition-all shrink-0 ${
                    isDark ? 'text-white/40 hover:text-white hover:bg-white/10' : 'text-black/40 hover:text-black hover:bg-black/8'
                  }`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Send options */}
          <div className={`mt-4 p-4 rounded-win-lg border ${isDark ? 'bg-white/5 border-white/8' : 'bg-white border-black/8 shadow-sm'}`}>
            <div className={`text-sm font-medium mb-3 ${isDark ? 'text-white/70' : 'text-black/60'}`}>
              পাঠানোর পদ্ধতি বেছে নিন:
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Bluetooth', icon: '🔵', note: 'আশেপাশের ডিভাইস' },
                { label: 'Quick Share', icon: '⚡', note: 'Android ডিভাইস' },
                { label: 'AirDrop', icon: '📱', note: 'একই WiFi-তে iPhone' },
              ].map(method => (
                <button
                  key={method.label}
                  className={`p-3 rounded-win text-center border transition-all ${
                    isDark
                      ? 'border-white/10 hover:border-[#0078D4]/50 hover:bg-[#0078D4]/10'
                      : 'border-black/10 hover:border-[#0078D4]/40 hover:bg-blue-50'
                  }`}
                  onClick={() => alert(`${method.label} দিয়ে পাঠানো শীঘ্রই আসছে!`)}
                >
                  <div className="text-2xl mb-1">{method.icon}</div>
                  <div className={`text-xs font-medium ${isDark ? 'text-white/80' : 'text-black/70'}`}>{method.label}</div>
                  <div className={`text-[10px] ${isDark ? 'text-white/30' : 'text-black/30'}`}>{method.note}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {selectedFiles.length === 0 && (
        <div className={`text-center py-8 ${isDark ? 'text-white/20' : 'text-black/20'}`}>
          <div className="text-sm">উপরে ফাইল বেছে নিন অথবা অন্য ডিভাইস থেকে NextShere-এ ফাইল পাঠান</div>
        </div>
      )}
    </div>
  )
}
