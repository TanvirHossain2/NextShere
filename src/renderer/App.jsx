import React, { useState, useEffect, createContext, useContext } from 'react'
import { IPC } from './constants.js'
import { useTheme } from './hooks/useTheme.js'
import { useTransfers } from './hooks/useTransfers.js'
import { useProtocols } from './hooks/useProtocols.js'
import TitleBar from './components/layout/TitleBar.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import Dashboard from './components/pages/Dashboard.jsx'
import Receive from './components/pages/Receive.jsx'
import Send from './components/pages/Send.jsx'
import History from './components/pages/History.jsx'
import Settings from './components/pages/Settings.jsx'

// App context
export const AppContext = createContext(null)

export function useApp() {
  return useContext(AppContext)
}

const PAGES = {
  DASHBOARD: 'dashboard',
  RECEIVE: 'receive',
  SEND: 'send',
  HISTORY: 'history',
  SETTINGS: 'settings',
}

export default function App() {
  const [settings, setSettings] = useState(null)
  const [currentPage, setCurrentPage] = useState(PAGES.DASHBOARD)

  const isDark = useTheme(settings?.theme)
  const transfers = useTransfers()
  const protocols = useProtocols()

  // Load settings on mount
  useEffect(() => {
    window.electron?.invoke(IPC.GET_SETTINGS).then(s => {
      setSettings(s)
    }).catch(() => {
      // Fallback defaults for development without Electron
      setSettings({
        deviceName: 'My PC',
        theme: 'auto',
        downloadFolder: 'Downloads/NextShere',
        autoLaunch: true,
        protocols: { bluetooth: true, quickshare: true, airdrop: true },
        receiveMode: true,
      })
    })
  }, [])

  const updateSettings = async (newSettings) => {
    const updated = await window.electron?.invoke(IPC.UPDATE_SETTINGS, newSettings)
    if (updated) setSettings(updated)
  }

  // Auto-navigate to receive page when there's an incoming transfer
  useEffect(() => {
    if (transfers.incomingRequests.length > 0 && currentPage === PAGES.DASHBOARD) {
      setCurrentPage(PAGES.RECEIVE)
    }
  }, [transfers.incomingRequests.length])

  const renderPage = () => {
    switch (currentPage) {
      case PAGES.DASHBOARD: return <Dashboard />
      case PAGES.RECEIVE: return <Receive />
      case PAGES.SEND: return <Send />
      case PAGES.HISTORY: return <History />
      case PAGES.SETTINGS: return <Settings />
      default: return <Dashboard />
    }
  }

  const contextValue = {
    settings,
    updateSettings,
    transfers,
    protocols,
    currentPage,
    setCurrentPage,
    PAGES,
    isDark,
  }

  if (!settings) {
    return (
      <div className={`${isDark ? 'dark' : ''} h-full bg-win-bg flex items-center justify-center`}>
        <div className="text-white/40 text-sm">Loading...</div>
      </div>
    )
  }

  return (
    <AppContext.Provider value={contextValue}>
      <div className={`${isDark ? 'dark' : ''} h-full flex flex-col select-none`}>
        <div className={`h-full flex flex-col ${isDark ? 'bg-[#1C1C1C] text-white' : 'bg-[#F3F3F3] text-[#1A1A1A]'}`}>
          {/* Custom title bar */}
          <TitleBar />

          {/* Main layout */}
          <div className="flex flex-1 overflow-hidden">
            {/* Sidebar navigation */}
            <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />

            {/* Page content */}
            <main className="flex-1 overflow-y-auto p-6">
              <div className="max-w-3xl mx-auto animate-fade-in">
                {renderPage()}
              </div>
            </main>
          </div>
        </div>
      </div>
    </AppContext.Provider>
  )
}
