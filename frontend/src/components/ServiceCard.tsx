import React from 'react'
import { ServiceStatus } from '../hooks/useStatus'
import { FaFacebook } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'

interface ServiceCardProps {
  name: string
  port: number
  status: ServiceStatus
  badge?: string
  platform?: 'facebook' | 'tiktok'
}

export default function ServiceCard({ name, port, status, badge, platform }: ServiceCardProps) {
  const statusConfig = {
    up: {
      dot: 'bg-green-400',
      glow: 'shadow-[0_0_8px_2px_rgba(74,222,128,0.5)]',
      label: 'Online',
      text: 'text-green-400',
    },
    down: {
      dot: 'bg-red-400',
      glow: 'shadow-[0_0_8px_2px_rgba(248,113,113,0.5)]',
      label: 'Offline',
      text: 'text-red-400',
    },
    unknown: {
      dot: 'bg-yellow-400',
      glow: 'shadow-[0_0_8px_2px_rgba(250,204,21,0.4)]',
      label: 'Unknown',
      text: 'text-yellow-400',
    },
  }

  const { dot, glow, label, text } = statusConfig[status]

  return (
    <div className="
      bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4
      flex flex-col gap-3
      hover:bg-white/10 hover:border-white/20 hover:scale-[1.03]
      transition-all duration-300 cursor-default
    ">
      <div className="flex items-start justify-between">
        <span className="font-semibold text-white/90 text-sm leading-tight pr-2">{name}</span>
        {platform === 'facebook' && (
          <FaFacebook className="text-blue-400 text-lg flex-shrink-0 mt-0.5" />
        )}
        {platform === 'tiktok' && (
          <SiTiktok className="text-pink-400 text-lg flex-shrink-0 mt-0.5" />
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs bg-white/10 border border-white/15 text-white/50 px-2 py-0.5 rounded-full">
          :{port}
        </span>
        {badge && (
          <span className="text-xs bg-amber-500/10 border border-amber-500/30 text-amber-300 px-2 py-0.5 rounded-full whitespace-nowrap">
            {badge}
          </span>
        )}
      </div>

      <div className={`flex items-center gap-2 text-sm font-medium ${text}`}>
        <span className={`inline-block w-2.5 h-2.5 rounded-full flex-shrink-0 ${dot} ${glow}`} />
        {label}
      </div>
    </div>
  )
}
