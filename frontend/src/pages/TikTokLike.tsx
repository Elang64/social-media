import React, { useState, useEffect } from 'react'
import { FaHeart, FaPlay } from 'react-icons/fa'
import { SiTiktok } from 'react-icons/si'
import { FiLoader } from 'react-icons/fi'
import { useLogs } from '../hooks/useLogs'
import LogPanel from '../components/LogPanel'

const API = 'http://localhost:8090/api'
const TIKTOK_BE = 'http://localhost:8083'
const ACCOUNTS = ['akun1', 'akun2', 'akun3', 'akun4', 'akun5']

type BrowserStatus = 'online' | 'offline' | 'unknown'

const inputCls = 'w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-pink-400/60 focus:ring-1 focus:ring-pink-400/30 transition-all'
const labelCls = 'block text-sm font-medium text-white/60 mb-1'

export default function TikTokLike() {
  const lines = useLogs('tiktok_like')
  const [url, setUrl] = useState('')
  const [accountsText, setAccountsText] = useState(ACCOUNTS.join(', '))
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [browserStatus, setBrowserStatus] = useState<Record<string, BrowserStatus>>({})

  useEffect(() => {
    const checkBrowsers = async () => {
      const results: Record<string, BrowserStatus> = {}
      await Promise.all(
        ACCOUNTS.map(async (acct) => {
          try {
            const res = await fetch(`${TIKTOK_BE}/browsers/check/${acct}`)
            if (res.ok) {
              const data = await res.json()
              results[acct] = data.status === 'online' ? 'online' : 'offline'
            } else {
              results[acct] = 'offline'
            }
          } catch {
            results[acct] = 'unknown'
          }
        })
      )
      setBrowserStatus(results)
    }
    checkBrowsers()
  }, [])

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
      const res = await fetch(`${API}/tiktok/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, accounts }),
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

  const statusDot: Record<BrowserStatus, string> = {
    online: 'bg-green-400 shadow-[0_0_6px_2px_rgba(74,222,128,0.5)]',
    offline: 'bg-red-400 shadow-[0_0_6px_2px_rgba(248,113,113,0.5)]',
    unknown: 'bg-yellow-400 shadow-[0_0_6px_2px_rgba(250,204,21,0.4)]',
  }
  const statusText: Record<BrowserStatus, string> = {
    online: 'text-green-400',
    offline: 'text-red-400',
    unknown: 'text-yellow-400',
  }

  return (
    <div className="p-6 flex flex-col h-full">
      {/* Title */}
      <div className="flex items-center gap-3 mb-6">
        <SiTiktok className="text-pink-400 text-2xl" />
        <h1 className="text-2xl font-bold text-white">TikTok Auto-Like</h1>
        <FaHeart className="text-pink-400/60 text-lg" />
      </div>

      {/* Two-column layout */}
      <div className="flex gap-5 flex-1 min-h-0">
      {/* Left: form + browser status */}
      <div className="flex-1 min-w-0 space-y-5 overflow-y-auto">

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

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-red-500 hover:from-pink-500 hover:to-red-400 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-pink-500/20 hover:shadow-pink-500/40"
          >
            {loading ? <FiLoader className="animate-spin" /> : <FaHeart />}
            {loading ? 'Running...' : 'Run Auto-Like'}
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

      <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white/80 mb-3 flex items-center gap-2">
          <FaPlay className="text-pink-400/70 text-sm" /> Browser Status
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ACCOUNTS.map(acct => {
            const s = browserStatus[acct] ?? 'unknown'
            return (
              <div key={acct} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${statusDot[s]}`} />
                <span className="text-white/80 font-medium">{acct}</span>
                <span className={`text-xs capitalize ml-auto ${statusText[s]}`}>{s}</span>
              </div>
            )
          })}
        </div>
      </section>

      </div>{/* end left col */}

      {/* Right: log panel */}
      <div className="w-96 flex-shrink-0 flex flex-col min-h-0">
        <LogPanel lines={lines} title="TikTok Auto-Like Log" maxHeight="100%" />
      </div>

      </div>{/* end two-col */}
    </div>
  )
}
