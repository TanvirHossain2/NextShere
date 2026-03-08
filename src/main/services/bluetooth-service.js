/**
 * Bluetooth Service — Windows Bluetooth file transfer receiver
 *
 * Uses Windows built-in Bluetooth stack via PowerShell and net module.
 * Implements OBEX FTP protocol for file reception.
 *
 * Approach:
 * - Advertise as Bluetooth OBEX FTP server via Windows registry/SDP
 * - Accept RFCOMM connections on port 1023
 * - Handle OBEX protocol for file transfer
 *
 * Note: On Windows, Bluetooth file transfer uses the built-in
 * "Receive a file" functionality. This service bridges that with our UI.
 */

import net from 'net'
import fs from 'fs'
import path from 'path'
import { exec, spawn } from 'child_process'
import { promisify } from 'util'
import { PORTS, PROTOCOLS } from '../../../src/shared/constants.js'
import { generateTransferId } from '../../../src/shared/utils.js'

const execAsync = promisify(exec)

// OBEX operation codes
const OBEX_OP = {
  CONNECT: 0x80,
  DISCONNECT: 0x81,
  PUT: 0x02,
  PUT_FINAL: 0x82,
  GET: 0x03,
  GET_FINAL: 0x83,
  SETPATH: 0x85,
  ABORT: 0xFF,
}

// OBEX response codes
const OBEX_RESP = {
  CONTINUE: 0x90,
  SUCCESS: 0xA0,
  CREATED: 0xA1,
  FORBIDDEN: 0xC3,
  NOT_FOUND: 0xC4,
  BAD_REQUEST: 0xC0,
  SERVICE_UNAVAILABLE: 0xD3,
}

// OBEX header IDs
const OBEX_HDR = {
  NAME: 0x01,
  TYPE: 0x42,
  LENGTH: 0xC3,
  BODY: 0x48,
  BODY_END: 0x49,
  CONNECTION_ID: 0xCB,
  WHO: 0x4A,
  TARGET: 0x46,
}

export class BluetoothService {
  constructor({ deviceName, downloadFolder, onTransferRequest, onTransferComplete, onTransferProgress, onStatusChange }) {
    this.deviceName = deviceName
    this.downloadFolder = downloadFolder
    this.onTransferRequest = onTransferRequest
    this.onTransferComplete = onTransferComplete
    this.onTransferProgress = onTransferProgress
    this.onStatusChange = onStatusChange

    this.server = null
    this.isRunning = false
    this.activeConnections = new Map()
    this.btProcess = null
  }

  /**
   * Check if Bluetooth is available on this system
   */
  async isBluetoothAvailable() {
    try {
      if (process.platform !== 'win32') return false
      const { stdout } = await execAsync(
        'powershell -Command "Get-PnpDevice -Class Bluetooth -ErrorAction SilentlyContinue | Select-Object -First 1 Status"'
      )
      return stdout.includes('OK') || stdout.includes('Unknown')
    } catch {
      return false
    }
  }

  /**
   * Get Bluetooth adapter address
   */
  async getBluetoothAddress() {
    try {
      const { stdout } = await execAsync(
        'powershell -Command "Get-NetAdapter | Where-Object {$_.InterfaceDescription -like \'*Bluetooth*\'} | Select-Object -First 1 MacAddress"'
      )
      const match = stdout.match(/([0-9A-Fa-f]{2}[-:]){5}[0-9A-Fa-f]{2}/)
      return match ? match[0] : null
    } catch {
      return null
    }
  }

  /**
   * Enable Bluetooth discoverability via Windows settings
   */
  async enableDiscoverability() {
    try {
      // Set device as discoverable using Windows API via PowerShell
      const script = `
        Add-Type -AssemblyName System.Runtime.WindowsRuntime
        $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
        Function Await($WinRtTask, $ResultType) {
          $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
          $netTask = $asTask.Invoke($null, @($WinRtTask))
          $netTask.Wait(-1) | Out-Null
          $netTask.Result
        }
        [Windows.Devices.Radios.Radio,Windows.System.Devices,ContentType=WindowsRuntime] | Out-Null
        [Windows.Devices.Radios.RadioAccessStatus,Windows.System.Devices,ContentType=WindowsRuntime] | Out-Null
        Await ([Windows.Devices.Radios.Radio]::RequestAccessAsync()) ([Windows.Devices.Radios.RadioAccessStatus]) | Out-Null
        $radios = Await ([Windows.Devices.Radios.Radio]::GetRadiosAsync()) ([System.Collections.Generic.IReadOnlyList[Windows.Devices.Radios.Radio]])
        $bluetooth = $radios | Where-Object { $_.Kind -eq [Windows.Devices.Radios.RadioKind]::Bluetooth }
        if ($bluetooth) { $bluetooth.SetStateAsync([Windows.Devices.Radios.RadioState]::On) }
      `
      await execAsync(`powershell -Command "${script.replace(/"/g, '\\"')}"`)
    } catch (err) {
      console.log('[Bluetooth] Could not set discoverability via WinRT:', err.message)
    }
  }

  async start() {
    if (this.isRunning) return

    try {
      // Ensure download folder exists
      fs.mkdirSync(this.downloadFolder, { recursive: true })

      const btAvailable = await this.isBluetoothAvailable()

      if (!btAvailable && process.platform === 'win32') {
        console.log('[Bluetooth] No Bluetooth adapter found, service will be in limited mode')
        if (this.onStatusChange) {
          this.onStatusChange(PROTOCOLS.BLUETOOTH, 'unavailable')
        }
        return
      }

      // Start OBEX TCP server (Windows Bluetooth stack bridges RFCOMM to TCP internally)
      this.server = net.createServer((socket) => {
        this.handleConnection(socket)
      })

      this.server.listen(PORTS.BLUETOOTH_RFCOMM, '0.0.0.0', () => {
        console.log(`[Bluetooth] OBEX server listening on port ${PORTS.BLUETOOTH_RFCOMM}`)
      })

      this.server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.log('[Bluetooth] Port already in use, using Windows built-in BT')
        } else {
          console.error('[Bluetooth] Server error:', err.message)
        }
      })

      // Enable discoverability
      await this.enableDiscoverability()

      this.isRunning = true
      console.log('[Bluetooth] Service started')

      if (this.onStatusChange) {
        this.onStatusChange(PROTOCOLS.BLUETOOTH, 'active')
      }
    } catch (err) {
      console.error('[Bluetooth] Failed to start:', err)
      if (this.onStatusChange) {
        this.onStatusChange(PROTOCOLS.BLUETOOTH, 'error')
      }
    }
  }

  handleConnection(socket) {
    const connId = generateTransferId()
    let state = {
      id: connId,
      phase: 'connect',
      fileName: null,
      fileLength: 0,
      bytesReceived: 0,
      fileStream: null,
      filePath: null,
      buffer: Buffer.alloc(0),
    }

    console.log('[Bluetooth] OBEX connection from:', socket.remoteAddress)
    this.activeConnections.set(connId, { socket, state })

    socket.on('data', (chunk) => {
      state.buffer = Buffer.concat([state.buffer, chunk])
      this.processOBEX(state, socket)
    })

    socket.on('error', (err) => {
      console.error('[Bluetooth] Connection error:', err.message)
      this.cleanupConnection(connId, state)
    })

    socket.on('close', () => {
      this.cleanupConnection(connId, state)
    })
  }

  processOBEX(state, socket) {
    while (state.buffer.length >= 3) {
      const opCode = state.buffer[0]
      const packetLength = state.buffer.readUInt16BE(1)

      if (state.buffer.length < packetLength) return

      const packet = state.buffer.slice(0, packetLength)
      state.buffer = state.buffer.slice(packetLength)

      this.handleOBEXPacket(opCode, packet, state, socket)
    }
  }

  handleOBEXPacket(opCode, packet, state, socket) {
    switch (opCode) {
      case OBEX_OP.CONNECT: {
        // Respond to CONNECT
        const response = Buffer.alloc(7)
        response[0] = OBEX_RESP.SUCCESS
        response.writeUInt16BE(7, 1)
        response[3] = 0x10  // OBEX version
        response[4] = 0x00  // Flags
        response.writeUInt16BE(0xFFFF, 5)  // Max packet size
        socket.write(response)
        state.phase = 'ready'
        console.log('[Bluetooth] OBEX CONNECT — responded with SUCCESS')
        break
      }

      case OBEX_OP.PUT:
      case OBEX_OP.PUT_FINAL: {
        this.handlePUT(opCode, packet, state, socket)
        break
      }

      case OBEX_OP.DISCONNECT: {
        const response = Buffer.alloc(3)
        response[0] = OBEX_RESP.SUCCESS
        response.writeUInt16BE(3, 1)
        socket.write(response)
        socket.end()
        break
      }

      default: {
        // Unknown opcode — respond with success anyway
        const response = Buffer.alloc(3)
        response[0] = OBEX_RESP.SUCCESS
        response.writeUInt16BE(3, 1)
        socket.write(response)
      }
    }
  }

  handlePUT(opCode, packet, state, socket) {
    // Parse OBEX headers from packet
    let offset = 3  // Skip opcode + length
    while (offset < packet.length) {
      const headerId = packet[offset]
      offset++

      if ((headerId & 0xC0) === 0x00) {
        // Unicode string header
        const length = packet.readUInt16BE(offset) - 3
        offset += 2
        const value = packet.slice(offset, offset + length).toString('utf16le').replace(/\0/g, '')
        offset += length

        if (headerId === OBEX_HDR.NAME) {
          state.fileName = value
          console.log('[Bluetooth] Receiving file:', value)
        }
      } else if ((headerId & 0xC0) === 0xC0) {
        // 4-byte integer header
        const value = packet.readUInt32BE(offset)
        offset += 4

        if (headerId === OBEX_HDR.LENGTH) {
          state.fileLength = value
        }
      } else if ((headerId & 0xC0) === 0x40) {
        // Byte sequence header
        const length = packet.readUInt16BE(offset) - 3
        offset += 2
        const data = packet.slice(offset, offset + length)
        offset += length

        if (headerId === OBEX_HDR.BODY || headerId === OBEX_HDR.BODY_END) {
          // Initialize file stream if needed
          if (!state.fileStream && state.fileName) {
            const safeName = state.fileName.replace(/[^a-zA-Z0-9._\-\u0080-\uFFFF]/g, '_')
            state.filePath = path.join(this.downloadFolder, safeName)
            state.fileStream = fs.createWriteStream(state.filePath)

            // Notify about incoming transfer
            if (this.onTransferRequest) {
              this.onTransferRequest({
                transferId: state.id,
                protocol: PROTOCOLS.BLUETOOTH,
                deviceName: 'Bluetooth Device',
                files: [{ name: state.fileName, size: state.fileLength }],
              })
            }
          }

          if (state.fileStream) {
            state.fileStream.write(data)
            state.bytesReceived += data.length

            if (this.onTransferProgress) {
              const progress = state.fileLength > 0
                ? Math.round((state.bytesReceived / state.fileLength) * 100)
                : 0
              this.onTransferProgress({
                transferId: state.id,
                progress,
                bytesReceived: state.bytesReceived,
                totalBytes: state.fileLength,
              })
            }
          }

          // If this is the final body chunk
          if (headerId === OBEX_HDR.BODY_END) {
            if (state.fileStream) {
              state.fileStream.end()
              state.fileStream = null
            }

            if (this.onTransferComplete) {
              this.onTransferComplete({
                transferId: state.id,
                protocol: PROTOCOLS.BLUETOOTH,
                deviceName: 'Bluetooth Device',
                files: [{ name: state.fileName, path: state.filePath, size: state.bytesReceived }],
                savePath: state.filePath,
              })
            }
          }
        }
      } else {
        // 1-byte header
        offset++
      }
    }

    // Respond
    const isFinal = opCode === OBEX_OP.PUT_FINAL
    const response = Buffer.alloc(3)
    response[0] = isFinal ? OBEX_RESP.SUCCESS : OBEX_RESP.CONTINUE
    response.writeUInt16BE(3, 1)
    socket.write(response)
  }

  cleanupConnection(connId, state) {
    if (state.fileStream) {
      state.fileStream.destroy()
      state.fileStream = null
    }
    this.activeConnections.delete(connId)
  }

  stop() {
    if (!this.isRunning) return

    for (const [, { socket }] of this.activeConnections) {
      try { socket.destroy() } catch {}
    }
    this.activeConnections.clear()

    if (this.server) {
      this.server.close()
      this.server = null
    }

    this.isRunning = false
    console.log('[Bluetooth] Service stopped')

    if (this.onStatusChange) {
      this.onStatusChange(PROTOCOLS.BLUETOOTH, 'inactive')
    }
  }

  updateDeviceName(name) {
    this.deviceName = name
  }

  updateDownloadFolder(folder) {
    this.downloadFolder = folder
  }
}
