import { useState, useEffect, useCallback, useRef } from 'react'

interface SSELogsResult {
  lines: string[]
  connected: boolean
  clear: () => void
}

export function useSSELogs(url: string, enabled: boolean): SSELogsResult {
  const [lines, setLines] = useState<string[]>([])
  const [connected, setConnected] = useState(false)
  const esRef = useRef<EventSource | null>(null)

  const clear = useCallback(() => setLines([]), [])

  useEffect(() => {
    if (!enabled) {
      esRef.current?.close()
      esRef.current = null
      setConnected(false)
      return
    }
    const es = new EventSource(url)
    esRef.current = es
    es.onopen = () => setConnected(true)
    es.onmessage = (e) => {
      if (e.data) setLines((prev) => [...prev, e.data])
    }
    es.onerror = () => {
      setConnected(false)
    }
    return () => {
      es.close()
      setConnected(false)
    }
  }, [url, enabled])

  return { lines, connected, clear }
}
