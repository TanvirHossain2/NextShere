import { useState, useEffect } from 'react'

/**
 * Hook to detect and manage app theme (dark/light/auto)
 * Follows Windows system theme when set to 'auto'
 */
export function useTheme(settingTheme = 'auto') {
  const [isDark, setIsDark] = useState(() => {
    // Initial check
    if (settingTheme === 'dark') return true
    if (settingTheme === 'light') return false
    // Auto: check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    if (settingTheme === 'dark') {
      setIsDark(true)
      return
    }
    if (settingTheme === 'light') {
      setIsDark(false)
      return
    }

    // Auto mode — follow system
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setIsDark(mediaQuery.matches)

    const handler = (e) => setIsDark(e.matches)
    mediaQuery.addEventListener('change', handler)

    // Also listen for Electron's theme-changed event
    let unsubscribe
    if (window.electron?.on) {
      unsubscribe = window.electron.on('theme-changed', ({ isDark: dark }) => {
        setIsDark(dark)
      })
    }

    return () => {
      mediaQuery.removeEventListener('change', handler)
      if (unsubscribe) unsubscribe()
    }
  }, [settingTheme])

  return isDark
}
