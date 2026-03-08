/**
 * System Tray — always-on tray icon with context menu
 */

import { Tray, Menu, nativeImage, app } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { showWindow, hideWindow, getMainWindow } from './window-manager.js'
import { serviceManager } from './services/service-manager.js'
import { getSettings, updateSettings } from './store.js'
import { PROTOCOLS } from '../../src/shared/constants.js'
import { shell } from 'electron'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let tray = null

function getProtocolLabel(protocol, status) {
  const icons = {
    [PROTOCOLS.BLUETOOTH]: '🔵',
    [PROTOCOLS.QUICKSHARE]: '⚡',
    [PROTOCOLS.AIRDROP]: '📱',
  }
  const labels = {
    [PROTOCOLS.BLUETOOTH]: 'Bluetooth',
    [PROTOCOLS.QUICKSHARE]: 'Quick Share',
    [PROTOCOLS.AIRDROP]: 'AirDrop',
  }
  const statusIcon = status === 'active' ? '●' : '○'
  return `${icons[protocol]} ${labels[protocol]}  ${statusIcon}`
}

export function buildContextMenu() {
  const settings = getSettings()
  const protocolStatus = serviceManager.getProtocolStatus()
  const isReceiving = serviceManager.getReceivingStatus()

  return Menu.buildFromTemplate([
    {
      label: '📡 NextShere',
      enabled: false,
    },
    { type: 'separator' },
    {
      label: isReceiving ? '✅ Receiving (ON)' : '⬜ Receiving (OFF)',
      click: async () => {
        if (isReceiving) {
          updateSettings({ receiveMode: false })
          await serviceManager.stopAll()
        } else {
          updateSettings({ receiveMode: true })
          await serviceManager.startAll()
        }
        updateTray()
      },
    },
    { type: 'separator' },
    {
      label: getProtocolLabel(PROTOCOLS.BLUETOOTH, protocolStatus[PROTOCOLS.BLUETOOTH]),
      enabled: false,
    },
    {
      label: getProtocolLabel(PROTOCOLS.QUICKSHARE, protocolStatus[PROTOCOLS.QUICKSHARE]),
      enabled: false,
    },
    {
      label: getProtocolLabel(PROTOCOLS.AIRDROP, protocolStatus[PROTOCOLS.AIRDROP]),
      enabled: false,
    },
    { type: 'separator' },
    {
      label: '📂 Downloads ফোল্ডার খুলুন',
      click: () => {
        const folder = settings.downloadFolder
        if (folder) {
          shell.openPath(folder)
        }
      },
    },
    {
      label: '⚙️ Settings',
      click: () => {
        showWindow()
      },
    },
    { type: 'separator' },
    {
      label: '✕ বন্ধ করুন',
      click: () => {
        app.isQuiting = true
        app.quit()
      },
    },
  ])
}

export function createTray() {
  // Try to load the tray icon
  const iconPath = path.join(__dirname, '../../assets/tray-icon.png')
  let icon

  try {
    icon = nativeImage.createFromPath(iconPath)
    if (icon.isEmpty()) {
      // Create a simple fallback icon programmatically
      icon = createFallbackIcon()
    }
  } catch {
    icon = createFallbackIcon()
  }

  tray = new Tray(icon)
  tray.setToolTip('NextShere — Multi-Protocol File Sharing')
  tray.setContextMenu(buildContextMenu())

  // Single click shows/hides window
  tray.on('click', () => {
    const win = getMainWindow()
    if (win) {
      if (win.isVisible()) {
        win.hide()
      } else {
        showWindow()
      }
    }
  })

  return tray
}

export function updateTray() {
  if (tray) {
    tray.setContextMenu(buildContextMenu())
  }
}

export function setTrayReceiving(receiving) {
  if (!tray) return

  const iconPath = receiving
    ? path.join(__dirname, '../../assets/tray-icon-active.png')
    : path.join(__dirname, '../../assets/tray-icon.png')

  try {
    const icon = nativeImage.createFromPath(iconPath)
    if (!icon.isEmpty()) {
      tray.setImage(icon)
    }
  } catch {}

  tray.setToolTip(
    receiving
      ? 'NextShere — ফাইল গ্রহণ করছে...'
      : 'NextShere — Multi-Protocol File Sharing'
  )
}

function createFallbackIcon() {
  // 16x16 blue square as fallback
  const size = 16
  const buffer = Buffer.alloc(size * size * 4)
  for (let i = 0; i < size * size; i++) {
    buffer[i * 4] = 0       // R
    buffer[i * 4 + 1] = 120 // G
    buffer[i * 4 + 2] = 212 // B
    buffer[i * 4 + 3] = 255 // A
  }
  return nativeImage.createFromBuffer(buffer, { width: size, height: size })
}

export function getTray() {
  return tray
}
