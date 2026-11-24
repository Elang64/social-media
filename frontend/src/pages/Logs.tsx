import React, { useState } from 'react'
import { MdOutlineTerminal, MdDashboard } from 'react-icons/md'
import { FaFacebook, FaThumbsUp, FaCommentDots, FaHeart, FaComment, FaEye } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'
import { useLogs } from '../hooks/useLogs'
import { useSSELogs } from '../hooks/useSSELogs'
import LogPanel from '../components/LogPanel'

type TabId = 'fb_like' | 'fb_comment' | 'tiktok_like' | 'tiktok_comment' | 'tiktok_view' | 'dashboard'

interface Tab {
  id: TabId
  label: string
  icon: React.ReactNode
}

const tabs: Tab[] = [
  { id: 'fb_like', label: 'FB Auto-Like', icon: <FaThumbsUp className="text-blue-400" /> },
  { id: 'fb_comment', label: 'FB Auto-Comment (Live)', icon: <FaCommentDots className="text-blue-400" /> },
  { id: 'tiktok_like', label: 'TikTok Auto-Like', icon: <FaHeart className="text-pink-400" /> },
  { id: 'tiktok_comment', label: 'TikTok Auto-Comment', icon: <FaComment className="text-pink-400" /> },
  { id: 'tiktok_view', label: 'TikTok Auto-View', icon: <FaEye className="text-pink-400" /> },
  { id: 'dashboard', label: 'Dashboard Activity', icon: <MdDashboard className="text-purple-400" /> },
]

function PolledPanel({ service, title }: { service: string; title: string }) {
  const lines = useLogs(service)
  return <LogPanel lines={lines} title={title} maxHeight="500px" />
}

function FbCommentPanel() {
  const { lines, connected, clear } = useSSELogs(
    'http://localhost:8090/api/logs/fb_comment/stream',
    true
  )
  return (
    <LogPanel
      lines={lines}
      connected={connected}
      onClear={clear}
      title="FB Auto-Comment (Live)"
      maxHeight="500px"
    />
  )
}

function DashboardPanel() {
  const { lines, connected, clear } = useSSELogs(
    'http://localhost:8090/api/logs/dashboard/stream',
    true
  )
  return (
    <LogPanel
      lines={lines}
      connected={connected}
      onClear={clear}
      title="Dashboard Activity"
      maxHeight="500px"
    />
  )
}

export default function Logs() {
  const [activeTab, setActiveTab] = useState<TabId>('fb_like')

  return (
    <div className="p-6 max-w-4xl">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-2">
        <MdOutlineTerminal className="text-purple-400 text-2xl" />
        <h1 className="text-2xl font-bold text-white">Service Logs</h1>
      </div>
      <p className="text-sm text-white/50 mb-6">
        Real-time &amp; polled log viewer for all services
      </p>

      {/* Tab bar */}
      <div className="flex flex-wrap gap-2 mb-5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all border ${
              activeTab === tab.id
                ? 'bg-white/15 border-white/30 text-white shadow-lg'
                : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Panel */}
      <div className="glass rounded-2xl p-6">
        {activeTab === 'fb_like' && (
          <PolledPanel service="fb_like" title="FB Auto-Like" />
        )}
        {activeTab === 'fb_comment' && <FbCommentPanel />}
        {activeTab === 'tiktok_like' && (
          <PolledPanel service="tiktok_like" title="TikTok Auto-Like" />
        )}
        {activeTab === 'tiktok_comment' && (
          <PolledPanel service="tiktok_comment" title="TikTok Auto-Comment" />
        )}
        {activeTab === 'tiktok_view' && (
          <PolledPanel service="tiktok_view" title="TikTok Auto-View" />
        )}
        {activeTab === 'dashboard' && <DashboardPanel />}
      </div>
    </div>
  )
}
