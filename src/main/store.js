import Store from 'electron-store'
import { DEFAULT_SETTINGS, APP_NAME } from '../../src/shared/constants.js'
import { generateDeviceName, getDefaultDownloadPath } from '../../src/shared/utils.js'
import os from 'os'
import path from 'path'

const store = new Store({
  name: 'nextshere-settings',
  defaults: {
    ...DEFAULT_SETTINGS,
    deviceName: generateDeviceName(),
    downloadFolder: getDefaultDownloadPath(),
    transferHistory: [],
  },
})

export function getSettings() {
  return {
    deviceName: store.get('deviceName'),
    downloadFolder: store.get('downloadFolder'),
    autoLaunch: store.get('autoLaunch'),
    autoAccept: store.get('autoAccept'),
    theme: store.get('theme'),
    protocols: store.get('protocols'),
    receiveMode: store.get('receiveMode'),
    showNotifications: store.get('showNotifications'),
    soundOnReceive: store.get('soundOnReceive'),
  }
}

export function updateSettings(newSettings) {
  for (const [key, value] of Object.entries(newSettings)) {
    store.set(key, value)
  }
  return getSettings()
}

export function getTransferHistory() {
  return store.get('transferHistory', [])
}

export function addTransferToHistory(transfer) {
  const history = store.get('transferHistory', [])
  history.unshift({
    ...transfer,
    timestamp: new Date().toISOString(),
  })
  // Keep last 200 entries
  if (history.length > 200) history.splice(200)
  store.set('transferHistory', history)
}

export function clearTransferHistory() {
  store.set('transferHistory', [])
}

export function getSetting(key) {
  return store.get(key)
}

export function setSetting(key, value) {
  store.set(key, value)
}

export default store
