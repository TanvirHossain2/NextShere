import React, { useState } from 'react'
import { useApp } from '../../App.jsx'
import { IPC, PROTOCOLS, PROTOCOL_INFO, APP_VERSION } from '../../constants.js'

function SettingRow({ label, description, children, isDark }) {
  return (
    <div className={`flex items-center justify-between py-4 border-b last:border-b-0 ${isDark ? 'border-white/8' : 'border-black/8'}`}>
      <div className="flex-1 mr-4">
        <div className={`text-sm font-medium ${isDark ? 'text-white' : 'text-black'}`}>{label}</div>
        {description && (
          <div className={`text-xs mt-0.5 ${isDark ? 'text-white/40' : 'text-black/40'}`}>{description}</div>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function Toggle({ enabled, onChange, isDark }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`relative rounded-full transition-all`}
      style={{ width: '44px', height: '24px', backgroundColor: enabled ? '#0078D4' : (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)') }}
    >
      <span
        className="absolute top-0.5 bg-white rounded-full shadow transition-all"
        style={{
          width: '20px',
          height: '20px',
          left: enabled ? '22px' : '2px',
        }}
      />
    </button>
  )
}

export default function Settings() {
  const { isDark, settings, updateSettings } = useApp()
  const [deviceName, setDeviceName] = useState(settings?.deviceName || '')
  const [saved, setSaved] = useState(false)

  const saveDeviceName = async () => {
    if (deviceName.trim()) {
      await updateSettings({ deviceName: deviceName.trim() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const handleSelectFolder = async () => {
    const result = await window.electron?.invoke(IPC.SELECT_FOLDER)
    if (!result?.cancelled && result?.path) {
      await updateSettings({ downloadFolder: result.path })
    }
  }

  const toggleAutoLaunch = async (enabled) => {
    await window.electron?.invoke(IPC.SET_AUTO_LAUNCH, { enabled })
    await updateSettings({ autoLaunch: enabled })
  }

  const toggleProtocol = async (protocol, enabled) => {
    const protocols = { ...settings.protocols, [protocol]: enabled }
    await updateSettings({ protocols })
    await window.electron?.invoke(IPC.TOGGLE_PROTOCOL, { protocol, enabled })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className={`text-2xl font-semibold ${isDark ? 'text-white' : 'text-black'}`}>
          সেটিংস
        </h1>
        <p className={`text-sm mt-1 ${isDark ? 'text-white/50' : 'text-black/50'}`}>
          অ্যাপ কনফিগার করুন
        </p>
      </div>

      {/* Device section */}
      <div className={`rounded-win-xl border p-5 ${isDark ? 'bg-white/5 border-white/8' : 'bg-white border-black/8 shadow-sm'}`}>
        <h2 className={`text-xs font-semibold uppercase tracking-wider mb-4 ${isDark ? 'text-white/40' : 'text-black/40'}`}>
          ডিভাইস
        </h2>

        <SettingRow
          label="ডিভাইসের নাম"
          description="অন্যরা এই নামে আপনাকে দেখবে"
          isDark={isDark}
        >
          <div className="flex gap-2">
            <input
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveDeviceName()}
              className={`w-36 px-3 py-1.5 rounded-win text-sm outline-none border transition-all ${
                isDark
                  ? 'bg-white/8 border-white/12 text-white placeholder-white/30 focus:border-[#0078D4]/70'
                  : 'bg-white border-black/15 text-black focus:border-[#0078D4]/70'
              }`}
            />
            <button
              onClick={saveDeviceName}
              className={`px-3 py-1.5 rounded-win text-xs font-medium transition-all ${
                saved
                  ? 'bg-green-500 text-white'
                  : 'bg-[#0078D4] hover:bg-[#106EBE] text-white'
              }`}
            >
              {saved ? '✓' : 'সেভ'}
            </button>
          </div>
        </SettingRow>

        <SettingRow
          label="ডাউনলোড ফোল্ডার"
          description={settings?.downloadFolder || 'সেট করা হয়নি'}
          isDark={isDark}
        >
          <button
            onClick={handleSelectFolder}
            className={`px-3 py-1.5 rounded-win text-xs font-medium transition-all ${
              isDark
                ? 'bg-white/10 hover:bg-white/15 text-white/70'
                : 'bg-black/8 hover:bg-black/12 text-black/60'
            }`}
          >
            বদলান
          </button>
        </SettingRow>
      </div>

      {/* System section */}
      <div className={`rounded-win-xl border p-5 ${isDark ? 'bg-white/5 border-white/8' : 'bg-white border-black/8 shadow-sm'}`}>
        <h2 className={`text-xs font-semibold uppercase tracking-wider mb-4 ${isDark ? 'text-white/40' : 'text-black/40'}`}>
          সিস্টেম
        </h2>

        <SettingRow
          label="Windows শুরুতে চালু হোক"
          description="লগইন করার সময় NextShere চালু হবে"
          isDark={isDark}
        >
          <Toggle
            enabled={settings?.autoLaunch ?? true}
            onChange={toggleAutoLaunch}
            isDark={isDark}
          />
        </SettingRow>

        <SettingRow
          label="নোটিফিকেশন"
          description="ফাইল পাওয়ার সময় Windows নোটিফিকেশন"
          isDark={isDark}
        >
          <Toggle
            enabled={settings?.showNotifications ?? true}
            onChange={(v) => updateSettings({ showNotifications: v })}
            isDark={isDark}
          />
        </SettingRow>

        <SettingRow
          label="Theme"
          description="উইন্ডোজ সিস্টেম থিম অনুসরণ করুন"
          isDark={isDark}
        >
          <select
            value={settings?.theme || 'auto'}
            onChange={(e) => updateSettings({ theme: e.target.value })}
            className={`px-2 py-1.5 rounded-win text-xs outline-none border transition-all ${
              isDark
                ? 'bg-white/8 border-white/12 text-white'
                : 'bg-white border-black/15 text-black'
            }`}
          >
            <option value="auto">Auto (System)</option>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </SettingRow>
      </div>

      {/* Protocols section */}
      <div className={`rounded-win-xl border p-5 ${isDark ? 'bg-white/5 border-white/8' : 'bg-white border-black/8 shadow-sm'}`}>
        <h2 className={`text-xs font-semibold uppercase tracking-wider mb-4 ${isDark ? 'text-white/40' : 'text-black/40'}`}>
          প্রোটোকল
        </h2>

        {[PROTOCOLS.BLUETOOTH, PROTOCOLS.QUICKSHARE, PROTOCOLS.AIRDROP].map(protocol => {
          const info = PROTOCOL_INFO[protocol]
          return (
            <SettingRow
              key={protocol}
              label={info.label}
              description={info.description}
              isDark={isDark}
            >
              <Toggle
                enabled={settings?.protocols?.[protocol] ?? true}
                onChange={(v) => toggleProtocol(protocol, v)}
                isDark={isDark}
              />
            </SettingRow>
          )
        })}
      </div>

      {/* About section */}
      <div className={`rounded-win-xl border p-5 ${isDark ? 'bg-white/5 border-white/8' : 'bg-white border-black/8 shadow-sm'}`}>
        <h2 className={`text-xs font-semibold uppercase tracking-wider mb-4 ${isDark ? 'text-white/40' : 'text-black/40'}`}>
          সম্পর্কে
        </h2>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#0078D4] rounded-win-lg flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L18 8H14V16H10V8H6L12 2Z" fill="white"/>
              <path d="M4 18H20V22H4V18Z" fill="white"/>
            </svg>
          </div>
          <div>
            <div className={`font-semibold ${isDark ? 'text-white' : 'text-black'}`}>NextShere</div>
            <div className={`text-xs ${isDark ? 'text-white/40' : 'text-black/40'}`}>
              Version {APP_VERSION} • মাল্টি-প্রোটোকল ফাইল শেয়ারিং
            </div>
            <div className={`text-xs mt-1 ${isDark ? 'text-white/30' : 'text-black/30'}`}>
              Bluetooth • Quick Share • AirDrop
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
