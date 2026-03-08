import { Notification, shell } from 'electron'
import path from 'path'
import { APP_NAME } from '../../src/shared/constants.js'
import { formatFileSize, truncateFilename } from '../../src/shared/utils.js'

/**
 * Show a Windows toast notification when a file is received
 */
export function notifyFileReceived({ deviceName, files, protocol, savePath }) {
  if (!Notification.isSupported()) return

  const fileCount = files.length
  const title = `${APP_NAME} — ফাইল পাওয়া গেছে`
  let body

  if (fileCount === 1) {
    const file = files[0]
    body = `${deviceName} থেকে "${truncateFilename(file.name)}" পেলেন`
    if (file.size) body += ` (${formatFileSize(file.size)})`
  } else {
    body = `${deviceName} থেকে ${fileCount}টি ফাইল পেলেন`
  }

  const notification = new Notification({
    title,
    body,
    silent: false,
    timeoutType: 'default',
  })

  notification.on('click', () => {
    if (savePath) {
      shell.showItemInFolder(savePath)
    }
  })

  notification.show()
}

/**
 * Show transfer request notification
 */
export function notifyTransferRequest({ deviceName, files, protocol }) {
  if (!Notification.isSupported()) return

  const fileCount = files.length
  const title = `${APP_NAME} — ফাইল আসছে`
  let body

  if (fileCount === 1) {
    body = `${deviceName} "${truncateFilename(files[0].name)}" পাঠাতে চাইছে`
  } else {
    body = `${deviceName} ${fileCount}টি ফাইল পাঠাতে চাইছে`
  }

  body += ` (${protocol})`

  const notification = new Notification({
    title,
    body,
    silent: false,
  })

  notification.show()
}

/**
 * Show generic app notification
 */
export function showNotification(title, body) {
  if (!Notification.isSupported()) return
  new Notification({ title, body }).show()
}
