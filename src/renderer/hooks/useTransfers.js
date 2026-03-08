import { useState, useEffect, useCallback } from 'react'
import { IPC, IPC_EVENTS } from '../constants.js'

/**
 * Hook to manage file transfer state
 */
export function useTransfers() {
  const [activeTransfers, setActiveTransfers] = useState([])
  const [incomingRequests, setIncomingRequests] = useState([])
  const [history, setHistory] = useState([])

  // Load initial history
  useEffect(() => {
    window.electron?.invoke(IPC.GET_TRANSFER_HISTORY).then(setHistory).catch(() => {})
  }, [])

  // Listen for transfer events
  useEffect(() => {
    const unsubs = []

    // Incoming transfer request
    const u1 = window.electron?.on(IPC_EVENTS.TRANSFER_REQUEST, (data) => {
      setIncomingRequests(prev => [...prev, { ...data, timestamp: Date.now() }])
    })
    if (u1) unsubs.push(u1)

    // Transfer progress update
    const u2 = window.electron?.on(IPC_EVENTS.TRANSFER_PROGRESS, (data) => {
      setActiveTransfers(prev =>
        prev.map(t => t.transferId === data.transferId
          ? { ...t, progress: data.progress, bytesReceived: data.bytesReceived }
          : t
        )
      )
    })
    if (u2) unsubs.push(u2)

    // Transfer complete
    const u3 = window.electron?.on(IPC_EVENTS.TRANSFER_COMPLETE, (data) => {
      setActiveTransfers(prev => prev.filter(t => t.transferId !== data.transferId))
      setIncomingRequests(prev => prev.filter(r => r.transferId !== data.transferId))

      const historyEntry = {
        ...data,
        direction: 'received',
        status: 'completed',
        timestamp: new Date().toISOString(),
      }
      setHistory(prev => [historyEntry, ...prev.slice(0, 199)])
    })
    if (u3) unsubs.push(u3)

    // Transfer error
    const u4 = window.electron?.on(IPC_EVENTS.TRANSFER_ERROR, (data) => {
      setActiveTransfers(prev => prev.filter(t => t.transferId !== data.transferId))
      setIncomingRequests(prev => prev.filter(r => r.transferId !== data.transferId))
    })
    if (u4) unsubs.push(u4)

    return () => unsubs.forEach(fn => fn?.())
  }, [])

  const acceptTransfer = useCallback(async ({ transferId, protocol }) => {
    setIncomingRequests(prev => prev.filter(r => r.transferId !== transferId))
    const req = incomingRequests.find(r => r.transferId === transferId)
    if (req) {
      setActiveTransfers(prev => [...prev, { ...req, progress: 0, status: 'receiving' }])
    }
    await window.electron?.invoke(IPC.ACCEPT_TRANSFER, { transferId, protocol })
  }, [incomingRequests])

  const rejectTransfer = useCallback(async ({ transferId, protocol }) => {
    setIncomingRequests(prev => prev.filter(r => r.transferId !== transferId))
    await window.electron?.invoke(IPC.REJECT_TRANSFER, { transferId, protocol })
  }, [])

  const clearHistory = useCallback(async () => {
    await window.electron?.invoke(IPC.CLEAR_HISTORY)
    setHistory([])
  }, [])

  return {
    activeTransfers,
    incomingRequests,
    history,
    acceptTransfer,
    rejectTransfer,
    clearHistory,
  }
}
