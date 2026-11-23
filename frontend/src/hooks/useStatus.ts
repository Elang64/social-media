import { useState, useEffect } from 'react'

export type ServiceStatus = 'up' | 'down' | 'unknown'

export interface ServicesStatus {
  fb_like: ServiceStatus
  fb_comment: ServiceStatus
  tiktok_like: ServiceStatus
  tiktok_comment: ServiceStatus
  tiktok_view: ServiceStatus
}

const defaultStatus: ServicesStatus = {
  fb_like: 'unknown',
  fb_comment: 'unknown',
  tiktok_like: 'unknown',
  tiktok_comment: 'unknown',
  tiktok_view: 'unknown',
}

export function useStatus(): ServicesStatus {
  const [status, setStatus] = useState<ServicesStatus>(defaultStatus)

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('http://localhost:8090/api/status')
        if (!res.ok) throw new Error('Non-OK response')
        const data = await res.json()
        setStatus({
          fb_like: data.services?.fb_like?.status ?? 'unknown',
          fb_comment: data.services?.fb_comment?.status ?? 'unknown',
          tiktok_like: data.services?.tiktok_like?.status ?? 'unknown',
          tiktok_comment: data.services?.tiktok_comment?.status ?? 'unknown',
          tiktok_view: data.services?.tiktok_view?.status ?? 'unknown',
        })
      } catch {
        setStatus(defaultStatus)
      }
    }

    fetchStatus()
    const interval = setInterval(fetchStatus, 10000)
    return () => clearInterval(interval)
  }, [])

  return status
}
