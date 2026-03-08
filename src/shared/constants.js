// Protocol names
export const PROTOCOLS = {
  BLUETOOTH: 'bluetooth',
  QUICKSHARE: 'quickshare',
  AIRDROP: 'airdrop',
}

// Network ports
export const PORTS = {
  AIRDROP: 8787,
  QUICKSHARE: 5555,
  BLUETOOTH_RFCOMM: 1023,
}

// mDNS service types
export const MDNS_TYPES = {
  AIRDROP: 'airdrop',
  QUICKSHARE: 'FC9F5ED42C8A',
}

// Transfer states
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

// IPC channels — Renderer → Main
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

// IPC channels — Main → Renderer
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

// Protocol display info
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

// Default settings
export const DEFAULT_SETTINGS = {
  deviceName: 'My PC',
  downloadFolder: null, // null = use default Downloads/NextShere
  autoLaunch: true,
  autoAccept: false,
  theme: 'auto', // 'auto' | 'dark' | 'light'
  protocols: {
    [PROTOCOLS.BLUETOOTH]: true,
    [PROTOCOLS.QUICKSHARE]: true,
    [PROTOCOLS.AIRDROP]: true,
  },
  receiveMode: true,
  showNotifications: true,
  soundOnReceive: true,
}

// App version
export const APP_VERSION = '1.0.0'
export const APP_NAME = 'NextShere'
