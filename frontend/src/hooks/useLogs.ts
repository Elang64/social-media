import { useState, useEffect } from 'react'

export function useLogs(service: string, limit: number = 100): string[] {
  const [lines, setLines] = useState<string[]>([])

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch(`http://localhost:8090/api/logs/${service}?limit=${limit}`)
        if (!res.ok) return
        const data = await res.json()
        if (Array.isArray(data.logs)) setLines(data.logs)
      } catch {
        // silently ignore
      }
    }
    fetchLogs()
    const id = setInterval(fetchLogs, 5000)
    return () => clearInterval(id)
  }, [service, limit])

  return lines
}
