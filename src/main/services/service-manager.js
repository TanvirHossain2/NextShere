/**
 * Service Manager — coordinates all 3 protocol services
 */

import { AirDropService } from './airdrop-service.js'
import { QuickShareService } from './quickshare-service.js'
import { BluetoothService } from './bluetooth-service.js'
import { PROTOCOLS } from '../../../src/shared/constants.js'
import { getSettings } from '../store.js'
import { sendToRenderer } from '../window-manager.js'
import { IPC_EVENTS } from '../../../src/shared/constants.js'
import { notifyFileReceived, notifyTransferRequest } from '../notification.js'
import { addTransferToHistory } from '../store.js'

class ServiceManager {
  constructor() {
    this.services = {}
    this.protocolStatus = {
      [PROTOCOLS.BLUETOOTH]: 'inactive',
      [PROTOCOLS.QUICKSHARE]: 'inactive',
      [PROTOCOLS.AIRDROP]: 'inactive',
    }
    this.isReceiving = false
  }

  /**
   * Shared callbacks for all services
   */
  getServiceCallbacks() {
    return {
      onTransferRequest: (data) => {
        console.log('[ServiceManager] Transfer request:', data)
        sendToRenderer(IPC_EVENTS.TRANSFER_REQUEST, data)
        notifyTransferRequest(data)
      },

      onTransferComplete: (data) => {
        console.log('[ServiceManager] Transfer complete:', data)
        sendToRenderer(IPC_EVENTS.TRANSFER_COMPLETE, data)

        const settings = getSettings()
        if (settings.showNotifications) {
          notifyFileReceived(data)
        }

        // Save to history
        addTransferToHistory({
          ...data,
          direction: 'received',
          status: 'completed',
        })
      },

      onTransferProgress: (data) => {
        sendToRenderer(IPC_EVENTS.TRANSFER_PROGRESS, data)
      },

      onStatusChange: (protocol, status) => {
        this.protocolStatus[protocol] = status
        sendToRenderer(IPC_EVENTS.PROTOCOL_STATUS, { protocol, status })
      },
    }
  }

  /**
   * Initialize all services with current settings
   */
  initServices() {
    const settings = getSettings()
    const callbacks = this.getServiceCallbacks()

    const config = {
      deviceName: settings.deviceName,
      downloadFolder: settings.downloadFolder,
      ...callbacks,
    }

    this.services[PROTOCOLS.AIRDROP] = new AirDropService(config)
    this.services[PROTOCOLS.QUICKSHARE] = new QuickShareService(config)
    this.services[PROTOCOLS.BLUETOOTH] = new BluetoothService(config)
  }

  /**
   * Start all enabled protocol services
   */
  async startAll() {
    this.initServices()
    const settings = getSettings()

    const promises = []

    if (settings.protocols[PROTOCOLS.AIRDROP]) {
      promises.push(this.services[PROTOCOLS.AIRDROP].start())
    }

    if (settings.protocols[PROTOCOLS.QUICKSHARE]) {
      promises.push(this.services[PROTOCOLS.QUICKSHARE].start())
    }

    if (settings.protocols[PROTOCOLS.BLUETOOTH]) {
      promises.push(this.services[PROTOCOLS.BLUETOOTH].start())
    }

    await Promise.allSettled(promises)
    this.isReceiving = true
    sendToRenderer(IPC_EVENTS.RECEIVING_MODE_CHANGED, { active: true })
    console.log('[ServiceManager] All services started')
  }

  /**
   * Stop all services
   */
  async stopAll() {
    const promises = Object.values(this.services).map(service => {
      try { service.stop() } catch {}
    })

    this.isReceiving = false
    sendToRenderer(IPC_EVENTS.RECEIVING_MODE_CHANGED, { active: false })
    console.log('[ServiceManager] All services stopped')
  }

  /**
   * Toggle a specific protocol
   */
  async toggleProtocol(protocol, enabled) {
    const service = this.services[protocol]
    if (!service) return

    if (enabled) {
      await service.start()
    } else {
      service.stop()
    }
  }

  /**
   * Update device name across all services
   */
  updateDeviceName(name) {
    for (const service of Object.values(this.services)) {
      service.updateDeviceName(name)
    }
  }

  /**
   * Update download folder across all services
   */
  updateDownloadFolder(folder) {
    for (const service of Object.values(this.services)) {
      service.updateDownloadFolder(folder)
    }
  }

  /**
   * Accept an incoming transfer
   */
  acceptTransfer(transferId, protocol) {
    const service = this.services[protocol]
    if (service && service.acceptTransfer) {
      return service.acceptTransfer(transferId)
    }
    return false
  }

  /**
   * Reject an incoming transfer
   */
  rejectTransfer(transferId, protocol) {
    const service = this.services[protocol]
    if (service && service.rejectTransfer) {
      return service.rejectTransfer(transferId)
    }
    return false
  }

  getProtocolStatus() {
    return { ...this.protocolStatus }
  }

  getReceivingStatus() {
    return this.isReceiving
  }
}

export const serviceManager = new ServiceManager()
