import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  MdDashboard,
  MdOutlineAutoAwesome,
  MdOutlineTerminal,
} from 'react-icons/md'
import {
  FaFacebook,
  FaThumbsUp,
  FaCommentDots,
  FaHeart,
  FaComment,
  FaEye,
} from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'

interface NavItemProps {
  to: string
  icon: React.ReactNode
  children: React.ReactNode
  accentClass?: string
}

function NavItem({ to, icon, children, accentClass = '' }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
          isActive
            ? `bg-white/10 border border-white/20 text-white ${accentClass} shadow-lg`
            : 'text-white/50 hover:bg-white/5 hover:text-white/80 border border-transparent'
        }`
      }
    >
      <span className="text-base flex-shrink-0">{icon}</span>
      <span>{children}</span>
    </NavLink>
  )
}

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-white/5 backdrop-blur-xl border-r border-white/10 flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
            <MdOutlineAutoAwesome className="text-white text-sm" />
          </div>
          <span className="text-base font-bold tracking-tight text-white">RDA Dashboard</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <NavItem to="/" icon={<MdDashboard />}>
          Dashboard
        </NavItem>
        <NavItem to="/logs" icon={<MdOutlineTerminal className="text-purple-400" />} accentClass="text-purple-400">
          Logs
        </NavItem>

        {/* Facebook section */}
        <div className="pt-4 pb-1.5">
          <div className="flex items-center gap-2 px-4">
            <FaFacebook className="text-blue-400 text-xs" />
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-400/70">
              Facebook
            </p>
          </div>
        </div>
        <NavItem to="/fb/like" icon={<FaThumbsUp className="text-blue-400" />} accentClass="text-blue-400">
          Auto-Like
        </NavItem>
        <NavItem to="/fb/comment" icon={<FaCommentDots className="text-blue-400" />} accentClass="text-blue-400">
          Auto-Comment
        </NavItem>

        {/* TikTok section */}
        <div className="pt-4 pb-1.5">
          <div className="flex items-center gap-2 px-4">
            <SiTiktok className="text-pink-400 text-xs" />
            <p className="text-xs font-semibold uppercase tracking-widest text-pink-400/70">
              TikTok
            </p>
          </div>
        </div>
        <NavItem to="/tiktok/like" icon={<FaHeart className="text-pink-400" />} accentClass="text-pink-400">
          Auto-Like
        </NavItem>
        <NavItem to="/tiktok/comment" icon={<FaComment className="text-pink-400" />} accentClass="text-pink-400">
          Auto-Comment
        </NavItem>
        <NavItem to="/tiktok/view" icon={<FaEye className="text-pink-400" />} accentClass="text-pink-400">
          Auto-View
        </NavItem>
      </nav>

      {/* Footer */}
      <div className="px-5 py-3 border-t border-white/10 text-xs text-white/30">
        API: localhost:8090
      </div>
    </aside>
  )
}
