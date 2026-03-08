/**
 * IPC Handlers — Main process event handlers for renderer requests
 */

import { ipcMain, shell, dialog, BrowserWindow } from 'electron'
import { IPC } from '../../src/shared/constants.js'
import {
  getSettings,
  updateSettings,
  getTransferHistory,
  clearTransferHistory,
  setSetting,
} from './store.js'
import { serviceManager } from './services/service-manager.js'
import { setAutoLaunch, isAutoLaunchEnabled } from './auto-launch.js'
import { showWindow } from './window-manager.js'
import path from 'path'
import fs from 'fs'

export function registerIpcHandlers() {

  // Get all settings
  ipcMain.handle(IPC.GET_SETTINGS, () => {
    return getSettings()
  })

  // Update settings
  ipcMain.handle(IPC.UPDATE_SETTINGS, async (_, newSettings) => {
    const updated = updateSettings(newSettings)

    // Apply side effects
    if (newSettings.deviceName) {
      serviceManager.updateDeviceName(newSettings.deviceName)
    }
    if (newSettings.downloadFolder) {
      serviceManager.updateDownloadFolder(newSettings.downloadFolder)
      // Ensure folder exists
      fs.mkdirSync(newSettings.downloadFolder, { recursive: true })
    }

    return updated
  })

  // Toggle a specific protocol on/off
  ipcMain.handle(IPC.TOGGLE_PROTOCOL, async (_, { protocol, enabled }) => {
    const settings = getSettings()
    const protocols = { ...settings.protocols, [protocol]: enabled }
    updateSettings({ protocols })
    await serviceManager.toggleProtocol(protocol, enabled)
    return { success: true }
  })

  // Start receiving mode (all protocols)
  ipcMain.handle(IPC.START_RECEIVING, async () => {
    updateSettings({ receiveMode: true })
    await serviceManager.startAll()
    return { success: true }
  })

  // Stop receiving mode
  ipcMain.handle(IPC.STOP_RECEIVING, async () => {
    updateSettings({ receiveMode: false })
    await serviceManager.stopAll()
    return { success: true }
  })

  // Accept an incoming transfer
  ipcMain.handle(IPC.ACCEPT_TRANSFER, async (_, { transferId, protocol }) => {
    const result = serviceManager.acceptTransfer(transferId, protocol)
    return { success: result }
  })

  // Reject an incoming transfer
  ipcMain.handle(IPC.REJECT_TRANSFER, async (_, { transferId, protocol }) => {
    const result = serviceManager.rejectTransfer(transferId, protocol)
    return { success: result }
  })

  // Get transfer history
  ipcMain.handle(IPC.GET_TRANSFER_HISTORY, () => {
    return getTransferHistory()
  })

  // Clear transfer history
  ipcMain.handle(IPC.CLEAR_HISTORY, () => {
    clearTransferHistory()
    return { success: true }
  })

  // Open a file with default app
  ipcMain.handle(IPC.OPEN_FILE, async (_, { filePath }) => {
    if (fs.existsSync(filePath)) {
      await shell.openPath(filePath)
      return { success: true }
    }
    return { success: false, error: 'File not found' }
  })

  // Open folder in Explorer
  ipcMain.handle(IPC.OPEN_FOLDER, async (_, { folderPath }) => {
    if (fs.existsSync(folderPath)) {
      shell.showItemInFolder(folderPath)
      return { success: true }
    }
    return { success: false, error: 'Folder not found' }
  })

  // Open folder picker dialog
  ipcMain.handle(IPC.SELECT_FOLDER, async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: 'ডাউনলোড ফোল্ডার বেছে নিন',
    })
    if (result.canceled || !result.filePaths.length) {
      return { cancelled: true }
    }
    return { cancelled: false, path: result.filePaths[0] }
  })

  // Get current protocol status
  ipcMain.handle(IPC.GET_PROTOCOL_STATUS, () => {
    return {
      status: serviceManager.getProtocolStatus(),
      receiving: serviceManager.getReceivingStatus(),
    }
  })

  // Get device info
  ipcMain.handle(IPC.GET_DEVICE_INFO, () => {
    const settings = getSettings()
    return {
      deviceName: settings.deviceName,
      downloadFolder: settings.downloadFolder,
    }
  })

  // Set auto-launch
  ipcMain.handle(IPC.SET_AUTO_LAUNCH, async (_, { enabled }) => {
    const result = await setAutoLaunch(enabled)
    setSetting('autoLaunch', enabled)
    return { success: result }
  })

  // Get auto-launch status
  ipcMain.handle(IPC.GET_AUTO_LAUNCH, async () => {
    return { enabled: await isAutoLaunchEnabled() }
  })

  // Window controls (for custom title bar)
  ipcMain.handle('minimize-window', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize()
  })

  ipcMain.handle('maximize-window', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win?.isMaximized()) {
      win.unmaximize()
    } else {
      win?.maximize()
    }
  })

  ipcMain.handle('hide-window', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.hide()
  })
}
