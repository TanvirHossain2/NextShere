import { v4 as uuidv4 } from 'uuid'
import os from 'os'
import path from 'path'

/**
 * Generate a unique transfer ID
 */
export function generateTransferId() {
  return uuidv4()
}

/**
 * Format file size in human-readable format
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

/**
 * Format transfer speed
 */
export function formatSpeed(bytesPerSecond) {
  return `${formatFileSize(bytesPerSecond)}/s`
}

/**
 * Format date/time for display
 */
export function formatDateTime(date) {
  const d = new Date(date)
  const now = new Date()
  const diff = now - d

  if (diff < 60000) return 'এইমাত্র'
  if (diff < 3600000) return `${Math.floor(diff / 60000)} মিনিট আগে`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} ঘণ্টা আগে`

  return d.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Get default downloads folder path
 */
export function getDefaultDownloadPath() {
  const home = os.homedir()
  return path.join(home, 'Downloads', 'NextShere')
}

/**
 * Get file extension
 */
export function getFileExtension(filename) {
  return path.extname(filename).toLowerCase().slice(1)
}

/**
 * Get file icon type based on extension
 */
export function getFileIconType(filename) {
  const ext = getFileExtension(filename)
  const types = {
    image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'ico'],
    video: ['mp4', 'mkv', 'avi', 'mov', 'wmv', 'flv', 'webm'],
    audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'],
    document: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'],
    archive: ['zip', 'rar', '7z', 'tar', 'gz'],
    code: ['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css'],
    apk: ['apk'],
  }

  for (const [type, extensions] of Object.entries(types)) {
    if (extensions.includes(ext)) return type
  }
  return 'file'
}

/**
 * Generate a random device-friendly name suffix
 */
export function generateDeviceName() {
  const hostname = os.hostname()
  return hostname || 'My PC'
}

/**
 * Get local IP addresses
 */
export function getLocalIPs() {
  const interfaces = os.networkInterfaces()
  const ips = []

  for (const iface of Object.values(interfaces)) {
    for (const alias of iface) {
      if (alias.family === 'IPv4' && !alias.internal) {
        ips.push(alias.address)
      }
    }
  }
  return ips
}

/**
 * Get primary local IP
 */
export function getPrimaryIP() {
  const ips = getLocalIPs()
  return ips[0] || '127.0.0.1'
}

/**
 * Sleep helper
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * Truncate filename for display
 */
export function truncateFilename(name, maxLength = 30) {
  if (name.length <= maxLength) return name
  const ext = path.extname(name)
  const base = path.basename(name, ext)
  const truncated = base.slice(0, maxLength - ext.length - 3) + '...'
  return truncated + ext
}
