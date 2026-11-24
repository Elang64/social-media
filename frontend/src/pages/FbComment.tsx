import React, { useState } from 'react'
import { FaFacebook, FaCommentDots, FaRobot, FaPlay } from 'react-icons/fa'
import { FiLoader } from 'react-icons/fi'
import { useSSELogs } from '../hooks/useSSELogs'
import LogPanel from '../components/LogPanel'

const API = 'http://localhost:8090/api'

const inputCls = 'w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 transition-all'
const labelCls = 'block text-sm font-medium text-white/60 mb-1'

export default function FbComment() {
  const { lines, connected, clear } = useSSELogs('http://localhost:8090/api/logs/fb_comment/stream', true)
  const [postUrl, setPostUrl] = useState('')
  const [mode, setMode] = useState<'direct' | 'interactive'>('direct')
  const [headless, setHeadless] = useState(true)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await fetch(`${API}/fb/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ post_url: postUrl, mode, headless }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(JSON.stringify(data))
      setResult(JSON.stringify(data, null, 2))
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 flex flex-col h-full">
      {/* Title */}
      <div className="flex items-center gap-3 mb-4">
        <FaFacebook className="text-blue-400 text-2xl" />
        <h1 className="text-2xl font-bold text-white">FB Auto-Comment</h1>
        <FaCommentDots className="text-blue-400/60 text-lg" />
      </div>

      {/* AI banner */}
      <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 text-blue-300 text-sm px-4 py-2.5 rounded-xl mb-5">
        <FaRobot className="flex-shrink-0" />
        <span>AI: Groq primary, Gemini fallback</span>
      </div>

      {/* Two-column layout */}
      <div className="flex gap-5 flex-1 min-h-0">
      {/* Left: form */}
      <div className="flex-1 min-w-0 space-y-5 overflow-y-auto">

      <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>Post URL <span className="text-red-400">*</span></label>
            <input
              type="text"
              required
              value={postUrl}
              onChange={e => setPostUrl(e.target.value)}
              className={inputCls}
              placeholder="https://facebook.com/post/..."
            />
          </div>

          <div>
            <label className={labelCls}>Mode</label>
            <select
              value={mode}
              onChange={e => setMode(e.target.value as 'direct' | 'interactive')}
              className={inputCls}
            >
              <option value="direct" className="bg-[#0d1117]">Direct</option>
              <option value="interactive" className="bg-[#0d1117]">Interactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="headless-comment"
              checked={headless}
              onChange={e => setHeadless(e.target.checked)}
              className="rounded accent-blue-500"
            />
            <label htmlFor="headless-comment" className="text-sm text-white/60">Headless mode</label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40"
          >
            {loading ? <FiLoader className="animate-spin" /> : <FaPlay />}
            {loading ? 'Running...' : 'Run Auto-Comment'}
          </button>
        </form>

        {result && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-green-400 mb-1">Response</p>
            <pre className="bg-black/30 rounded-xl p-3 text-xs text-green-300 font-mono overflow-auto max-h-48">{result}</pre>
          </div>
        )}
        {error && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-red-400 mb-1">Error</p>
            <pre className="bg-black/30 rounded-xl p-3 text-xs text-red-400 font-mono overflow-auto">{error}</pre>
          </div>
        )}
      </section>

      </div>{/* end left col */}

      {/* Right: log panel */}
      <div className="w-96 flex-shrink-0 flex flex-col min-h-0">
        <LogPanel lines={lines} connected={connected} onClear={clear} title="FB Auto-Comment Live Log" maxHeight="100%" />
      </div>

      </div>{/* end two-col */}
    </div>
  )
}
