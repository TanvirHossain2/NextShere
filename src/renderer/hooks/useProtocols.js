import { useState, useEffect, useCallback } from 'react'
import { IPC, IPC_EVENTS, PROTOCOLS } from '../constants.js'

/**
 * Hook to manage protocol status and receiving mode
 */
export function useProtocols() {
  const [protocolStatus, setProtocolStatus] = useState({
    [PROTOCOLS.BLUETOOTH]: 'inactive',
    [PROTOCOLS.QUICKSHARE]: 'inactive',
    [PROTOCOLS.AIRDROP]: 'inactive',
  })
  const [isReceiving, setIsReceiving] = useState(false)
  const [loading, setLoading] = useState(false)

  // Load initial status
  useEffect(() => {
    window.electron?.invoke(IPC.GET_PROTOCOL_STATUS).then(({ status, receiving }) => {
      setProtocolStatus(status)
      setIsReceiving(receiving)
    }).catch(() => {})
  }, [])

  // Listen for status changes
  useEffect(() => {
    const unsubs = []

    const u1 = window.electron?.on(IPC_EVENTS.PROTOCOL_STATUS, ({ protocol, status }) => {
      setProtocolStatus(prev => ({ ...prev, [protocol]: status }))
    })
    if (u1) unsubs.push(u1)

    const u2 = window.electron?.on(IPC_EVENTS.RECEIVING_MODE_CHANGED, ({ active }) => {
      setIsReceiving(active)
      setLoading(false)
    })
    if (u2) unsubs.push(u2)

    return () => unsubs.forEach(fn => fn?.())
  }, [])

  const startReceiving = useCallback(async () => {
    setLoading(true)
    try {
      await window.electron?.invoke(IPC.START_RECEIVING)
      setIsReceiving(true)
    } catch (err) {
      console.error('Failed to start receiving:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const stopReceiving = useCallback(async () => {
    setLoading(true)
    try {
      await window.electron?.invoke(IPC.STOP_RECEIVING)
      setIsReceiving(false)
    } catch (err) {
      console.error('Failed to stop receiving:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const toggleProtocol = useCallback(async (protocol, enabled) => {
    try {
      await window.electron?.invoke(IPC.TOGGLE_PROTOCOL, { protocol, enabled })
    } catch (err) {
      console.error('Failed to toggle protocol:', err)
    }
  }, [])

  return {
    protocolStatus,
    isReceiving,
    loading,
    startReceiving,
    stopReceiving,
    toggleProtocol,
  }
}
