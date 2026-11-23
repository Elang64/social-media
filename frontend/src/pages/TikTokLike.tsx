import React, { useState, useEffect } from 'react'

const API = 'http://localhost:8090/api'
const TIKTOK_BE = 'http://localhost:8083'
const ACCOUNTS = ['akun1', 'akun2', 'akun3', 'akun4', 'akun5']

type BrowserStatus = 'online' | 'offline' | 'unknown'

export default function TikTokLike() {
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
    online: 'bg-green-500',
    offline: 'bg-red-500',
    unknown: 'bg-yellow-400',
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">TikTok Auto-Like</h1>

      <section className="bg-white rounded-xl shadow p-5 mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">TikTok Video URL <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              value={url}
              onChange={e => setUrl(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://www.tiktok.com/@user/video/..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Accounts <span className="text-gray-400 font-normal">(comma-separated)</span>
            </label>
            <textarea
              value={accountsText}
              onChange={e => setAccountsText(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="akun1, akun2, akun3"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-pink-600 hover:bg-pink-700 disabled:bg-pink-400 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {loading ? 'Running...' : '❤️ Run Auto-Like'}
          </button>
        </form>

        {result && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-green-700 mb-1">Response</p>
            <pre className="text-xs text-green-800 overflow-auto max-h-48">{result}</pre>
          </div>
        )}
        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-red-700 mb-1">Error</p>
            <pre className="text-xs text-red-700 overflow-auto">{error}</pre>
          </div>
        )}
      </section>

      <section className="bg-white rounded-xl shadow p-5">
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Browser Status</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ACCOUNTS.map(acct => {
            const s = browserStatus[acct] ?? 'unknown'
            return (
              <div key={acct} className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2 text-sm">
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${statusDot[s]}`} />
                <span className="text-gray-700 font-medium">{acct}</span>
                <span className="text-gray-400 text-xs capitalize ml-auto">{s}</span>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
