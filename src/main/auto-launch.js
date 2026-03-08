import AutoLaunch from 'auto-launch'
import { app } from 'electron'
import { APP_NAME } from '../../src/shared/constants.js'

const autoLauncher = new AutoLaunch({
  name: APP_NAME,
  path: app.getPath('exe'),
  isHidden: false,
})

export async function enableAutoLaunch() {
  try {
    const isEnabled = await autoLauncher.isEnabled()
    if (!isEnabled) {
      await autoLauncher.enable()
    }
    return true
  } catch (err) {
    console.error('Failed to enable auto-launch:', err)
    return false
  }
}

export async function disableAutoLaunch() {
  try {
    const isEnabled = await autoLauncher.isEnabled()
    if (isEnabled) {
      await autoLauncher.disable()
    }
    return true
  } catch (err) {
    console.error('Failed to disable auto-launch:', err)
    return false
  }
}

export async function isAutoLaunchEnabled() {
  try {
    return await autoLauncher.isEnabled()
  } catch {
    return false
  }
}

export async function setAutoLaunch(enabled) {
  if (enabled) {
    return enableAutoLaunch()
  } else {
    return disableAutoLaunch()
  }
}
