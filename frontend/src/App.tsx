import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import FbLike from './pages/FbLike'
import FbComment from './pages/FbComment'
import TikTokLike from './pages/TikTokLike'
import TikTokComment from './pages/TikTokComment'
import TikTokView from './pages/TikTokView'
import Logs from './pages/Logs'

export default function App() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/fb/like" element={<FbLike />} />
          <Route path="/fb/comment" element={<FbComment />} />
          <Route path="/tiktok/like" element={<TikTokLike />} />
          <Route path="/tiktok/comment" element={<TikTokComment />} />
          <Route path="/tiktok/view" element={<TikTokView />} />
          <Route path="/logs" element={<Logs />} />
        </Routes>
      </main>
    </div>
  )
}
