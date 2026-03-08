/**
 * Browser-safe constants for renderer process
 * (No Node.js modules — only pure JS values)
 */

export const PROTOCOLS = {
  BLUETOOTH: 'bluetooth',
  QUICKSHARE: 'quickshare',
  AIRDROP: 'airdrop',
}

export const TRANSFER_STATUS = {
  PENDING: 'pending',
  WAITING_ACCEPT: 'waiting_accept',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed',
  CANCELLED: 'cancelled',
}

export const IPC = {
  GET_SETTINGS: 'get-settings',
  UPDATE_SETTINGS: 'update-settings',
  TOGGLE_PROTOCOL: 'toggle-protocol',
  START_RECEIVING: 'start-receiving',
  STOP_RECEIVING: 'stop-receiving',
  SEND_FILE: 'send-file',
  ACCEPT_TRANSFER: 'accept-transfer',
  REJECT_TRANSFER: 'reject-transfer',
  GET_TRANSFER_HISTORY: 'get-transfer-history',
  CLEAR_HISTORY: 'clear-history',
  OPEN_FILE: 'open-file',
  OPEN_FOLDER: 'open-folder',
  SELECT_FOLDER: 'select-folder',
  GET_PROTOCOL_STATUS: 'get-protocol-status',
  GET_DEVICE_INFO: 'get-device-info',
  SET_AUTO_LAUNCH: 'set-auto-launch',
  GET_AUTO_LAUNCH: 'get-auto-launch',
}

export const IPC_EVENTS = {
  PROTOCOL_STATUS: 'protocol-status',
  TRANSFER_REQUEST: 'transfer-request',
  TRANSFER_PROGRESS: 'transfer-progress',
  TRANSFER_COMPLETE: 'transfer-complete',
  TRANSFER_ERROR: 'transfer-error',
  TRANSFER_CANCELLED: 'transfer-cancelled',
  DEVICE_DISCOVERED: 'device-discovered',
  DEVICE_LOST: 'device-lost',
  RECEIVING_MODE_CHANGED: 'receiving-mode-changed',
}

export const PROTOCOL_INFO = {
  [PROTOCOLS.BLUETOOTH]: {
    label: 'Bluetooth',
    icon: 'bluetooth',
    color: '#0078D4',
    description: 'Android, PC থেকে ফাইল নিন',
  },
  [PROTOCOLS.QUICKSHARE]: {
    label: 'Quick Share',
    icon: 'quickshare',
    color: '#4CAF50',
    description: 'Google Quick Share দিয়ে ফাইল নিন',
  },
  [PROTOCOLS.AIRDROP]: {
    label: 'AirDrop',
    icon: 'airdrop',
    color: '#FF9500',
    description: 'iPhone, Mac থেকে ফাইল নিন (একই WiFi)',
  },
}

export const APP_VERSION = '1.0.0'
export const APP_NAME = 'NextShere'

// Browser-safe utility functions
export function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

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

export function getFileExtension(filename) {
  const parts = filename.split('.')
  return parts.length > 1 ? parts.pop().toLowerCase() : ''
}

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

export function truncateFilename(name, maxLength = 30) {
  if (name.length <= maxLength) return name
  const lastDot = name.lastIndexOf('.')
  const ext = lastDot > 0 ? name.slice(lastDot) : ''
  const base = name.slice(0, maxLength - ext.length - 3)
  return base + '...' + ext
}
