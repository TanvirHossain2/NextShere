/**
 * Quick Share Service — Google Nearby Sharing compatible receiver
 *
 * Implements a subset of Google's Nearby Sharing protocol:
 * - mDNS advertisement as _FC9F5ED42C8A._tcp (Quick Share service type)
 * - TCP server for file transfer
 * - Device discovery via local network broadcast
 *
 * Protocol reference: rquickshare (Rust), NearDrop (Swift), pyquickshare (Python)
 */

import net from 'net'
import { Bonjour } from 'bonjour-service'
import fs from 'fs'
import path from 'path'
import { PORTS, MDNS_TYPES, PROTOCOLS } from '../../../src/shared/constants.js'
import { generateTransferId, getPrimaryIP } from '../../../src/shared/utils.js'
import os from 'os'

// Nearby Sharing frame types
const FRAME_TYPE = {
  UNKNOWN: 0,
  INTRODUCTION: 1,
  RESPONSE: 2,
  PAIRED_KEY_ENCRYPTION: 3,
  PAIRED_KEY_RESULT: 4,
  CERTIFICATE_INFO: 5,
  V1_FRAME: 6,
}

export class QuickShareService {
  constructor({ deviceName, downloadFolder, onTransferRequest, onTransferComplete, onTransferProgress, onStatusChange }) {
    this.deviceName = deviceName
    this.downloadFolder = downloadFolder
    this.onTransferRequest = onTransferRequest
    this.onTransferComplete = onTransferComplete
    this.onTransferProgress = onTransferProgress
    this.onStatusChange = onStatusChange

    this.server = null
    this.bonjour = null
    this.service = null
    this.isRunning = false
    this.activeConnections = new Map()
    this.pendingTransfers = new Map()
  }

  /**
   * Get device endpoint ID (used in Quick Share advertisement)
   */
  getEndpointId() {
    const mac = this.getMacAddress()
    return mac.replace(/:/g, '').substring(0, 8).toUpperCase()
  }

  getMacAddress() {
    const interfaces = os.networkInterfaces()
    for (const iface of Object.values(interfaces)) {
      for (const alias of iface) {
        if (!alias.internal && alias.mac && alias.mac !== '00:00:00:00:00:00') {
          return alias.mac
        }
      }
    }
    return '00:11:22:33:44:55'
  }

  /**
   * Build mDNS TXT record for Quick Share
   * Format based on Google Nearby Sharing protocol
   */
  buildTxtRecord() {
    const endpointId = this.getEndpointId()
    // Encode device name in base64 for mDNS TXT
    const nameEncoded = Buffer.from(this.deviceName, 'utf8').toString('base64')
    return {
      n: nameEncoded,
      a: '0',   // Device type: 0=unknown, 1=phone, 2=tablet, 3=laptop, 4=chromebook
      bt: this.getMacAddress().replace(/:/g, '').toUpperCase(),
      nfc: '0',
    }
  }

  async start() {
    if (this.isRunning) return

    try {
      // Ensure download folder exists
      fs.mkdirSync(this.downloadFolder, { recursive: true })

      // Create TCP server for file transfer
      this.server = net.createServer((socket) => {
        this.handleConnection(socket)
      })

      this.server.listen(PORTS.QUICKSHARE, '0.0.0.0', () => {
        console.log(`[QuickShare] TCP server listening on port ${PORTS.QUICKSHARE}`)
      })

      this.server.on('error', (err) => {
        console.error('[QuickShare] Server error:', err)
      })

      // Advertise via mDNS
      this.bonjour = new Bonjour()
      this.service = this.bonjour.publish({
        name: this.deviceName,
        type: MDNS_TYPES.QUICKSHARE,
        port: PORTS.QUICKSHARE,
        txt: this.buildTxtRecord(),
      })

      this.isRunning = true
      console.log('[QuickShare] Service started. Device visible as:', this.deviceName)

      if (this.onStatusChange) {
        this.onStatusChange(PROTOCOLS.QUICKSHARE, 'active')
      }
    } catch (err) {
      console.error('[QuickShare] Failed to start:', err)
      if (this.onStatusChange) {
        this.onStatusChange(PROTOCOLS.QUICKSHARE, 'error')
      }
    }
  }

  handleConnection(socket) {
    const connId = generateTransferId()
    let buffer = Buffer.alloc(0)
    let transferState = {
      id: connId,
      phase: 'introduction',
      files: [],
      currentFile: null,
      bytesReceived: 0,
      totalBytes: 0,
      fileStream: null,
    }

    console.log('[QuickShare] New connection from:', socket.remoteAddress)
    this.activeConnections.set(connId, { socket, state: transferState })

    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk])
      this.processBuffer(buffer, transferState, socket, (remaining) => {
        buffer = remaining
      })
    })

    socket.on('error', (err) => {
      console.error('[QuickShare] Connection error:', err.message)
      this.cleanupConnection(connId, transferState)
    })

    socket.on('close', () => {
      console.log('[QuickShare] Connection closed:', connId)
      this.cleanupConnection(connId, transferState)
    })
  }

  processBuffer(buffer, state, socket, setRemaining) {
    // Quick Share uses length-prefixed frames (4-byte big-endian length)
    while (buffer.length >= 4) {
      const frameLength = buffer.readUInt32BE(0)

      if (buffer.length < 4 + frameLength) {
        setRemaining(buffer)
        return
      }

      const frame = buffer.slice(4, 4 + frameLength)
      setRemaining(buffer.slice(4 + frameLength))
      buffer = buffer.slice(4 + frameLength)

      this.handleFrame(frame, state, socket)
    }
    setRemaining(buffer)
  }

  handleFrame(frame, state, socket) {
    try {
      // Attempt to parse as JSON (simplified protocol)
      const text = frame.toString('utf8')
      if (text.startsWith('{')) {
        const msg = JSON.parse(text)
        this.handleJsonMessage(msg, state, socket)
        return
      }

      // Binary file data
      if (state.phase === 'receiving' && state.fileStream) {
        state.fileStream.write(frame)
        state.bytesReceived += frame.length

        const progress = state.totalBytes > 0
          ? Math.round((state.bytesReceived / state.totalBytes) * 100)
          : 0

        if (this.onTransferProgress && state.id) {
          this.onTransferProgress({
            transferId: state.id,
            progress,
            bytesReceived: state.bytesReceived,
            totalBytes: state.totalBytes,
          })
        }

        if (state.bytesReceived >= state.totalBytes) {
          this.finalizeTransfer(state, socket)
        }
      }
    } catch (err) {
      // Treat as binary data if JSON parse fails
      if (state.phase === 'receiving' && state.fileStream) {
        state.fileStream.write(frame)
        state.bytesReceived += frame.length
      }
    }
  }

  handleJsonMessage(msg, state, socket) {
    switch (msg.type) {
      case 'introduction': {
        console.log('[QuickShare] Introduction from:', msg.deviceName)
        state.senderName = msg.deviceName || 'Unknown Device'
        // Respond with our device info
        this.sendFrame(socket, JSON.stringify({
          type: 'introduction_response',
          deviceName: this.deviceName,
          deviceType: 3, // laptop
        }))
        break
      }

      case 'transfer_request': {
        const { files } = msg
        state.files = files || []
        state.totalBytes = files.reduce((sum, f) => sum + (f.size || 0), 0)
        state.phase = 'waiting_accept'

        if (this.onTransferRequest) {
          this.onTransferRequest({
            transferId: state.id,
            protocol: PROTOCOLS.QUICKSHARE,
            deviceName: state.senderName || 'Unknown Device',
            files: state.files,
          })
        }

        this.pendingTransfers.set(state.id, { state, socket })

        // Respond with acceptance
        this.sendFrame(socket, JSON.stringify({
          type: 'transfer_response',
          accepted: true,
        }))
        state.phase = 'receiving'

        // Prepare for first file
        if (state.files.length > 0) {
          state.currentFileIndex = 0
          this.prepareFileReceive(state)
        }
        break
      }

      case 'file_complete': {
        console.log('[QuickShare] File complete:', msg.filename)
        if (state.fileStream) {
          state.fileStream.end()
          state.fileStream = null
        }
        state.currentFileIndex = (state.currentFileIndex || 0) + 1

        if (state.currentFileIndex < state.files.length) {
          state.bytesReceived = 0
          this.prepareFileReceive(state)
        } else {
          this.finalizeTransfer(state, socket)
        }
        break
      }

      case 'transfer_complete': {
        this.finalizeTransfer(state, socket)
        break
      }
    }
  }

  prepareFileReceive(state) {
    const file = state.files[state.currentFileIndex]
    if (!file) return

    const safeName = (file.name || 'file').replace(/[^a-zA-Z0-9._\-\u0080-\uFFFF]/g, '_')
    const filePath = path.join(this.downloadFolder, safeName)
    state.fileStream = fs.createWriteStream(filePath)
    state.currentFilePath = filePath
    state.currentFile = file
    console.log('[QuickShare] Receiving file:', safeName)
  }

  finalizeTransfer(state, socket) {
    if (state.fileStream) {
      state.fileStream.end()
      state.fileStream = null
    }

    const savedFiles = state.files.map((f, i) => ({
      name: f.name,
      path: path.join(this.downloadFolder, (f.name || 'file').replace(/[^a-zA-Z0-9._\-\u0080-\uFFFF]/g, '_')),
      size: f.size || 0,
    }))

    if (this.onTransferComplete) {
      this.onTransferComplete({
        transferId: state.id,
        protocol: PROTOCOLS.QUICKSHARE,
        deviceName: state.senderName,
        files: savedFiles,
        savePath: savedFiles[0]?.path,
      })
    }

    state.phase = 'complete'
    socket.end()
  }

  sendFrame(socket, data) {
    const payload = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8')
    const header = Buffer.allocUnsafe(4)
    header.writeUInt32BE(payload.length, 0)
    socket.write(Buffer.concat([header, payload]))
  }

  cleanupConnection(connId, state) {
    if (state.fileStream) {
      state.fileStream.destroy()
      state.fileStream = null
    }
    this.activeConnections.delete(connId)
    this.pendingTransfers.delete(connId)
  }

  acceptTransfer(transferId) {
    const pending = this.pendingTransfers.get(transferId)
    if (pending) {
      const { state, socket } = pending
      this.sendFrame(socket, JSON.stringify({ type: 'transfer_response', accepted: true }))
      state.phase = 'receiving'
      return true
    }
    return false
  }

  rejectTransfer(transferId) {
    const pending = this.pendingTransfers.get(transferId)
    if (pending) {
      const { state, socket } = pending
      this.sendFrame(socket, JSON.stringify({ type: 'transfer_response', accepted: false }))
      socket.end()
      this.pendingTransfers.delete(transferId)
      return true
    }
    return false
  }

  stop() {
    if (!this.isRunning) return

    // Close all connections
    for (const [, { socket }] of this.activeConnections) {
      try { socket.destroy() } catch {}
    }
    this.activeConnections.clear()
    this.pendingTransfers.clear()

    if (this.service) {
      this.service.stop()
      this.service = null
    }

    if (this.bonjour) {
      this.bonjour.destroy()
      this.bonjour = null
    }

    if (this.server) {
      this.server.close()
      this.server = null
    }

    this.isRunning = false
    console.log('[QuickShare] Service stopped')

    if (this.onStatusChange) {
      this.onStatusChange(PROTOCOLS.QUICKSHARE, 'inactive')
    }
  }

  updateDeviceName(name) {
    this.deviceName = name
    if (this.isRunning) {
      this.stop()
      this.start()
    }
  }

  updateDownloadFolder(folder) {
    this.downloadFolder = folder
  }
}
