import React from 'react'
import { ServiceStatus } from '../hooks/useStatus'

interface ServiceCardProps {
  name: string
  port: number
  status: ServiceStatus
  badge?: string
}

export default function ServiceCard({ name, port, status, badge }: ServiceCardProps) {
  const statusConfig = {
    up: { dot: 'bg-green-500', label: 'Online', text: 'text-green-700' },
    down: { dot: 'bg-red-500', label: 'Offline', text: 'text-red-700' },
    unknown: { dot: 'bg-yellow-400', label: 'Unknown', text: 'text-yellow-700' },
  }

  const { dot, label, text } = statusConfig[status]

  return (
    <div className="bg-white rounded-xl shadow p-4 flex flex-col gap-2">
      <div className="flex items-start justify-between">
        <span className="font-semibold text-gray-800 text-sm leading-tight">{name}</span>
        {badge && (
          <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full whitespace-nowrap ml-2">
            {badge}
          </span>
        )}
      </div>
      <div className="text-xs text-gray-500">Port: {port}</div>
      <div className={`flex items-center gap-1.5 text-sm font-medium ${text}`}>
        <span className={`inline-block w-2.5 h-2.5 rounded-full ${dot}`} />
        {label}
      </div>
    </div>
  )
}
