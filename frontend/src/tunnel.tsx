import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, Overview } from './api'

interface TunnelState {
  overview: Overview | null
  running: boolean | null
  refresh: () => void
}

const TunnelContext = createContext<TunnelState>({
  overview: null,
  running: null,
  refresh: () => {},
})

export function TunnelProvider({ children }: { children: React.ReactNode }) {
  const [overview, setOverview] = useState<Overview | null>(null)
  const [running, setRunning] = useState<boolean | null>(null)

  const load = useCallback(async () => {
    try {
      const data = await api.overview()
      setOverview(data)
      setRunning(data.cloudflaredRunning)
    } catch {
      setRunning(null)
    }
  }, [])

  useEffect(() => {
    void load()
    const id = setInterval(() => void load(), 15000)
    return () => clearInterval(id)
  }, [load])

  return (
    <TunnelContext.Provider value={{ overview, running, refresh: () => void load() }}>
      {children}
    </TunnelContext.Provider>
  )
}

export function useTunnel() {
  return useContext(TunnelContext)
}