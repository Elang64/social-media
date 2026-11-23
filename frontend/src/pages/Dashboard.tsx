import React from 'react'
import { useStatus } from '../hooks/useStatus'
import ServiceCard from '../components/ServiceCard'
import { FaFacebook } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'
import { MdDashboard } from 'react-icons/md'

const FB_SERVICES = [
  { key: 'fb_like' as const, name: 'FB Auto-Like', port: 8081, platform: 'facebook' as const },
  { key: 'fb_comment' as const, name: 'FB Auto-Comment', port: 8000, platform: 'facebook' as const },
]

const TIKTOK_SERVICES = [
  { key: 'tiktok_like' as const, name: 'TikTok Auto-Like', port: 8083, platform: 'tiktok' as const },
  { key: 'tiktok_comment' as const, name: 'TikTok Auto-Comment', port: 8086, platform: 'tiktok' as const, badge: 'Akun ter-flag' },
  { key: 'tiktok_view' as const, name: 'TikTok Auto-View V2', port: 8089, platform: 'tiktok' as const, badge: 'USB' },
]

export default function Dashboard() {
  const status = useStatus()
  const now = new Date().toLocaleTimeString('id-ID')

  return (
    <div className="p-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <MdDashboard className="text-white/70 text-2xl" />
        <h1 className="text-2xl font-bold text-white">Automation Dashboard</h1>
      </div>
      <p className="text-sm text-white/40 mb-8">
        Status semua service · refresh tiap 10 detik · terakhir: {now}
      </p>

      {/* Facebook section */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <FaFacebook className="text-blue-400 text-lg" />
          <h2 className="text-base font-semibold text-blue-400">Facebook Services</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {FB_SERVICES.map((svc) => (
            <ServiceCard
              key={svc.key}
              name={svc.name}
              port={svc.port}
              status={status[svc.key]}
              platform={svc.platform}
            />
          ))}
        </div>
      </div>

      {/* TikTok section */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <SiTiktok className="text-pink-400 text-lg" />
          <h2 className="text-base font-semibold text-pink-400">TikTok Services</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {TIKTOK_SERVICES.map((svc) => (
            <ServiceCard
              key={svc.key}
              name={svc.name}
              port={svc.port}
              status={status[svc.key]}
              badge={svc.badge}
              platform={svc.platform}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
