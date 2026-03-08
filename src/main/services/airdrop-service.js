/**
 * AirDrop Service — WiFi-based AirDrop receiver
 *
 * Works when iPhone/Mac and Windows PC are on the same WiFi network.
 * Advertises via mDNS as _airdrop._tcp and serves an HTTPS server
 * that implements the AirDrop protocol endpoints.
 *
 * Endpoints:
 *  POST /_airdrop/Discover  — Device discovery
 *  POST /_airdrop/Ask       — Transfer request
 *  POST /_airdrop/Upload    — File upload
 */

import https from 'https'
import express from 'express'
import multer from 'multer'
import forge from 'node-forge'
import { Bonjour } from 'bonjour-service'
import fs from 'fs'
import path from 'path'
import { PORTS, MDNS_TYPES, PROTOCOLS } from '../../../src/shared/constants.js'
import { generateTransferId, getPrimaryIP } from '../../../src/shared/utils.js'

export class AirDropService {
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
    this.pendingTransfers = new Map()
  }

  /**
   * Generate a self-signed SSL certificate for HTTPS
   */
  generateCertificate() {
    const keys = forge.pki.rsa.generateKeyPair(2048)
    const cert = forge.pki.createCertificate()

    cert.publicKey = keys.publicKey
    cert.serialNumber = '01'
    cert.validity.notBefore = new Date()
    cert.validity.notAfter = new Date()
    cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 10)

    const attrs = [
      { name: 'commonName', value: this.deviceName },
      { name: 'organizationName', value: 'NextShere' },
    ]
    cert.setSubject(attrs)
    cert.setIssuer(attrs)
    cert.sign(keys.privateKey, forge.md.sha256.create())

    return {
      key: forge.pki.privateKeyToPem(keys.privateKey),
      cert: forge.pki.certificateToPem(cert),
    }
  }

  async start() {
    if (this.isRunning) return

    try {
      // Ensure download folder exists
      fs.mkdirSync(this.downloadFolder, { recursive: true })

      const { key, cert } = this.generateCertificate()
      const app = express()

      // Configure multer for file uploads
      const storage = multer.diskStorage({
        destination: (req, file, cb) => cb(null, this.downloadFolder),
        filename: (req, file, cb) => {
          const transferId = req.headers['x-transfer-id'] || generateTransferId()
          const safeName = file.originalname.replace(/[^a-zA-Z0-9._\-\u0080-\uFFFF]/g, '_')
          cb(null, safeName)
        },
      })
      const upload = multer({ storage })

      app.use(express.json())
      app.use(express.urlencoded({ extended: true }))

      // AirDrop: Device discovery
      app.post('/_airdrop/Discover', (req, res) => {
        console.log('[AirDrop] Discover request from:', req.ip)
        res.json({
          ReceiverComputerName: this.deviceName,
          ReceiverModelName: 'Windows PC',
          ReceiverID: Buffer.from(this.deviceName).toString('hex').substring(0, 12).toUpperCase(),
          ReceiverMediaCapabilities: null,
        })
      })

      // AirDrop: Transfer request
      app.post('/_airdrop/Ask', (req, res) => {
        const transferId = generateTransferId()
        const files = req.body.Files || []
        const senderName = req.body.SenderComputerName || 'Unknown Device'

        console.log('[AirDrop] Ask request from:', senderName, 'Files:', files.length)

        const fileList = files.map(f => ({
          name: f.FileName || f.name || 'file',
          size: f.FileSize || f.size || 0,
          type: f.MimeType || 'application/octet-stream',
        }))

        this.pendingTransfers.set(transferId, {
          id: transferId,
          protocol: PROTOCOLS.AIRDROP,
          deviceName: senderName,
          files: fileList,
          status: 'waiting',
          res,
        })

        // Notify renderer about incoming transfer
        if (this.onTransferRequest) {
          this.onTransferRequest({
            transferId,
            protocol: PROTOCOLS.AIRDROP,
            deviceName: senderName,
            files: fileList,
          })
        }

        // Auto-accept or wait for user
        // For now, auto-accept after 30s timeout if not responded
        setTimeout(() => {
          if (this.pendingTransfers.has(transferId)) {
            const transfer = this.pendingTransfers.get(transferId)
            if (transfer.status === 'waiting') {
              transfer.res.status(200).json({})
              transfer.status = 'accepted'
            }
          }
        }, 30000)
      })

      // AirDrop: File upload
      app.post('/_airdrop/Upload', upload.array('files'), (req, res) => {
        const savedFiles = (req.files || []).map(f => ({
          name: f.originalname,
          path: f.path,
          size: f.size,
        }))

        console.log('[AirDrop] Upload complete:', savedFiles.length, 'files')

        if (this.onTransferComplete) {
          this.onTransferComplete({
            protocol: PROTOCOLS.AIRDROP,
            files: savedFiles,
            savePath: savedFiles[0]?.path,
          })
        }

        res.status(200).json({ status: 'ok' })
      })

      // Health check
      app.get('/_airdrop/health', (req, res) => res.json({ status: 'ok' }))

      // Create HTTPS server
      this.server = https.createServer({ key, cert }, app)
      this.server.listen(PORTS.AIRDROP, '0.0.0.0', () => {
        console.log(`[AirDrop] HTTPS server listening on port ${PORTS.AIRDROP}`)
      })

      // Advertise via mDNS
      this.bonjour = new Bonjour()
      this.service = this.bonjour.publish({
        name: this.deviceName,
        type: MDNS_TYPES.AIRDROP,
        port: PORTS.AIRDROP,
        txt: {
          flags: '0',
          acl: '0',
          pk: Buffer.from(this.deviceName).toString('hex').substring(0, 64),
        },
      })

      this.isRunning = true
      console.log('[AirDrop] Service started. Device visible as:', this.deviceName)

      if (this.onStatusChange) {
        this.onStatusChange(PROTOCOLS.AIRDROP, 'active')
      }
    } catch (err) {
      console.error('[AirDrop] Failed to start:', err)
      if (this.onStatusChange) {
        this.onStatusChange(PROTOCOLS.AIRDROP, 'error')
      }
    }
  }

  acceptTransfer(transferId) {
    const transfer = this.pendingTransfers.get(transferId)
    if (transfer && transfer.status === 'waiting') {
      transfer.res.status(200).json({})
      transfer.status = 'accepted'
      return true
    }
    return false
  }

  rejectTransfer(transferId) {
    const transfer = this.pendingTransfers.get(transferId)
    if (transfer && transfer.status === 'waiting') {
      transfer.res.status(403).json({ error: 'rejected' })
      transfer.status = 'rejected'
      this.pendingTransfers.delete(transferId)
      return true
    }
    return false
  }

  stop() {
    if (!this.isRunning) return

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
    console.log('[AirDrop] Service stopped')

    if (this.onStatusChange) {
      this.onStatusChange(PROTOCOLS.AIRDROP, 'inactive')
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
