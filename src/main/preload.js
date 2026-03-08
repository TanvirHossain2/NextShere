/**
 * Preload script — exposes safe IPC API to renderer
 * Runs in sandboxed context between main and renderer
 */

import { contextBridge, ipcRenderer } from 'electron'
import { IPC, IPC_EVENTS } from '../../src/shared/constants.js'

// Expose a safe API to the renderer process
contextBridge.exposeInMainWorld('electron', {
  // Invoke (request-response)
  invoke: (channel, ...args) => {
    const windowControls = ['minimize-window', 'maximize-window', 'hide-window', 'theme-changed']
    const allowed = [...Object.values(IPC), ...windowControls]
    if (allowed.includes(channel)) {
      return ipcRenderer.invoke(channel, ...args)
    }
    return Promise.reject(new Error(`Channel not allowed: ${channel}`))
  },

  // Listen for events from main
  on: (channel, callback) => {
    const allowed = Object.values(IPC_EVENTS)
    if (allowed.includes(channel)) {
      const handler = (_, data) => callback(data)
      ipcRenderer.on(channel, handler)
      return () => ipcRenderer.removeListener(channel, handler)
    }
  },

  // Remove listener
  removeAllListeners: (channel) => {
    ipcRenderer.removeAllListeners(channel)
  },

  // Platform info
  platform: process.platform,
  version: process.env.npm_package_version || '1.0.0',
})
