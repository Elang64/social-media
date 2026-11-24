import React, { useState } from 'react'
import { FaComment, FaExclamationTriangle } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'
import { FiLoader } from 'react-icons/fi'
import { useLogs } from '../hooks/useLogs'
import LogPanel from '../components/LogPanel'

const API = 'http://localhost:8090/api'

type Mood = 'positive' | 'negative' | 'neutral' | 'funny'

const inputCls = 'w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-pink-400/60 focus:ring-1 focus:ring-pink-400/30 transition-all'
const labelCls = 'block text-sm font-medium text-white/60 mb-1'

export default function TikTokComment() {
  const lines = useLogs('tiktok_comment')
  const [url, setUrl] = useState('')
  const [accountsText, setAccountsText] = useState('')
  const [mood, setMood] = useState<Mood>('positive')
  const [context, setContext] = useState('')
  const [perAccountComment, setPerAccountComment] = useState(true)
  const [customPrompt, setCustomPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    setError(null)
    const accounts = accountsText
      .split(',')
      .map(a => a.trim())
      .filter(Boolean)
    try {
      const res = await fetch(`${API}/tiktok/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          accounts,
          mood,
          context: context || undefined,
          per_account_comment: perAccountComment,
          custom_prompt: customPrompt || undefined,
        }),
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
      {/* Warning banner */}
      <div className="flex items-start gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm px-4 py-3 rounded-xl mb-4">
        <FaExclamationTriangle className="flex-shrink-0 mt-0.5" />
        <span>Akun ter-flag — komentar mungkin tidak muncul di TikTok</span>
      </div>

      {/* Title */}
      <div className="flex items-center gap-3 mb-6">
        <SiTiktok className="text-pink-400 text-2xl" />
        <h1 className="text-2xl font-bold text-white">TikTok Auto-Comment</h1>
        <FaComment className="text-pink-400/60 text-lg" />
      </div>

      {/* Two-column layout */}
      <div className="flex gap-5 flex-1 min-h-0">
      {/* Left: form */}
      <div className="flex-1 min-w-0 overflow-y-auto">

      <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelCls}>TikTok Video URL <span className="text-red-400">*</span></label>
            <input
              type="text"
              required
              value={url}
              onChange={e => setUrl(e.target.value)}
              className={inputCls}
              placeholder="https://www.tiktok.com/@user/video/..."
            />
          </div>

          <div>
            <label className={labelCls}>
              Accounts <span className="text-white/30 font-normal">(comma-separated)</span>
            </label>
            <textarea
              value={accountsText}
              onChange={e => setAccountsText(e.target.value)}
              rows={2}
              className={`${inputCls} resize-none`}
              placeholder="akun1, akun2, akun3"
            />
          </div>

          <div>
            <label className={labelCls}>Mood</label>
            <select
              value={mood}
              onChange={e => setMood(e.target.value as Mood)}
              className={inputCls}
            >
              <option value="positive" className="bg-[#0d1117]">Positive</option>
              <option value="negative" className="bg-[#0d1117]">Negative</option>
              <option value="neutral" className="bg-[#0d1117]">Neutral</option>
              <option value="funny" className="bg-[#0d1117]">Funny</option>
            </select>
          </div>

          <div>
            <label className={labelCls}>Context <span className="text-white/30 font-normal">(optional)</span></label>
            <textarea
              value={context}
              onChange={e => setContext(e.target.value)}
              rows={2}
              className={`${inputCls} resize-none`}
              placeholder="Additional context for AI comment generation..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="per-account"
              checked={perAccountComment}
              onChange={e => setPerAccountComment(e.target.checked)}
              className="rounded accent-pink-500"
            />
            <label htmlFor="per-account" className="text-sm text-white/60">Per-account comment (unique comment per account)</label>
          </div>

          <div>
            <label className={labelCls}>Custom Prompt <span className="text-white/30 font-normal">(optional)</span></label>
            <textarea
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              rows={3}
              className={`${inputCls} resize-none`}
              placeholder="Override the default AI prompt..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-red-500 hover:from-pink-500 hover:to-red-400 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-pink-500/20 hover:shadow-pink-500/40"
          >
            {loading ? <FiLoader className="animate-spin" /> : <FaComment />}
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
        <LogPanel lines={lines} title="TikTok Auto-Comment Log" maxHeight="100%" />
      </div>

      </div>{/* end two-col */}
    </div>
  )
}
