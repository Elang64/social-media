import React from 'react'
import { NavLink } from 'react-router-dom'

interface NavItemProps {
  to: string
  children: React.ReactNode
}

function NavItem({ to, children }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `block px-4 py-2 rounded-lg text-sm transition-colors ${
          isActive
            ? 'bg-blue-700 text-white font-semibold'
            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`
      }
    >
      {children}
    </NavLink>
  )
}

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white flex flex-col flex-shrink-0">
      <div className="px-6 py-5 border-b border-gray-700">
        <span className="text-lg font-bold tracking-tight">RDA Dashboard</span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        <NavItem to="/">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            Dashboard
          </span>
        </NavItem>

        <div className="pt-3 pb-1">
          <p className="px-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Facebook
          </p>
        </div>
        <NavItem to="/fb/like">👍 Auto-Like</NavItem>
        <NavItem to="/fb/comment">💬 Auto-Comment</NavItem>

        <div className="pt-3 pb-1">
          <p className="px-4 text-xs font-semibold uppercase tracking-widest text-gray-500">
            TikTok
          </p>
        </div>
        <NavItem to="/tiktok/like">❤️ Auto-Like</NavItem>
        <NavItem to="/tiktok/comment">🗨️ Auto-Comment</NavItem>
        <NavItem to="/tiktok/view">👁️ Auto-View</NavItem>
      </nav>

      <div className="px-6 py-3 border-t border-gray-700 text-xs text-gray-500">
        API: localhost:8090
      </div>
    </aside>
  )
}
