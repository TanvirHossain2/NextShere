/**
 * NextShere — Main Entry Point
 * Electron main process
 */

import { app, ipcMain, nativeTheme } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { createMainWindow, sendToRenderer, showWindow } from './window-manager.js'
import { createTray, updateTray } from './tray.js'
import { registerIpcHandlers } from './ipc-handlers.js'
import { serviceManager } from './services/service-manager.js'
import { getSettings, updateSettings } from './store.js'
import { setAutoLaunch } from './auto-launch.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// Set app name
app.setName('NextShere')

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    // If another instance is opened, focus the existing window
    showWindow()
  })
}

app.whenReady().then(async () => {
  // Register IPC handlers before creating window
  registerIpcHandlers()

  // Create main window
  const win = createMainWindow()

  // Create system tray
  createTray()

  // Start receiving mode if enabled in settings
  const settings = getSettings()
  if (settings.receiveMode) {
    try {
      await serviceManager.startAll()
    } catch (err) {
      console.error('Failed to start services:', err)
    }
  }

  // Handle auto-launch setting
  try {
    if (settings.autoLaunch) {
      await setAutoLaunch(true)
    }
  } catch (err) {
    console.error('Failed to set auto-launch:', err)
  }

  // Watch for system theme changes and notify renderer
  nativeTheme.on('updated', () => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('theme-changed', {
        isDark: nativeTheme.shouldUseDarkColors,
      })
    }
  })

  app.on('activate', () => {
    showWindow()
  })
})

// Keep app running in background (don't quit when all windows closed)
app.on('window-all-closed', (event) => {
  // On macOS apps typically stay in dock even when all windows are closed
  // On Windows/Linux, keep running in tray
  event.preventDefault?.()
})

// Graceful shutdown
app.on('before-quit', async () => {
  app.isQuiting = true
  await serviceManager.stopAll()
})

// Handle app quit
app.on('quit', () => {
  console.log('NextShere exiting...')
})
