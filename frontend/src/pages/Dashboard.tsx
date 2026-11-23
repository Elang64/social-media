import React from 'react'
import { useStatus } from '../hooks/useStatus'
import ServiceCard from '../components/ServiceCard'

const SERVICES = [
  { key: 'fb_like' as const, name: 'FB Auto-Like', port: 8081 },
  { key: 'fb_comment' as const, name: 'FB Auto-Comment', port: 8000 },
  { key: 'tiktok_like' as const, name: 'TikTok Auto-Like', port: 8083 },
  { key: 'tiktok_comment' as const, name: 'TikTok Auto-Comment', port: 8086, badge: '⚠️ Akun ter-flag' },
  { key: 'tiktok_view' as const, name: 'TikTok Auto-View V2 USB', port: 8089, badge: '⚠️ USB' },
]

export default function Dashboard() {
  const status = useStatus()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Automation Dashboard</h1>
      <p className="text-sm text-gray-500 mb-6">
        Status semua service (refresh tiap 10 detik)
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {SERVICES.map((svc) => (
          <ServiceCard
            key={svc.key}
            name={svc.name}
            port={svc.port}
            status={status[svc.key]}
            badge={svc.badge}
          />
        ))}
      </div>
    </div>
  )
}
