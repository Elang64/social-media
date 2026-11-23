import React, { useState } from 'react'

const API = 'http://localhost:8090/api'

export default function FbComment() {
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
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-2">FB Auto-Comment</h1>

      <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-800 text-sm px-4 py-2 rounded-lg mb-6">
        <span>🤖</span>
        <span>AI: Groq primary, Gemini fallback</span>
      </div>

      <section className="bg-white rounded-xl shadow p-5 mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Post URL <span className="text-red-500">*</span></label>
            <input
              type="text"
              required
              value={postUrl}
              onChange={e => setPostUrl(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://facebook.com/post/..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Mode</label>
            <select
              value={mode}
              onChange={e => setMode(e.target.value as 'direct' | 'interactive')}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="direct">Direct</option>
              <option value="interactive">Interactive</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="headless-comment"
              checked={headless}
              onChange={e => setHeadless(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="headless-comment" className="text-sm text-gray-600">Headless mode</label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            {loading ? 'Running...' : '▶ Run Auto-Comment'}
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
        <h2 className="text-lg font-semibold text-gray-700 mb-2">Live Logs (SSE)</h2>
        <p className="text-sm text-gray-600">
          Live logs tersedia via Server-Sent Events di{' '}
          <a
            href="http://localhost:8000/stream-logs"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline font-mono text-xs"
          >
            http://localhost:8000/stream-logs
          </a>
        </p>
      </section>
    </div>
  )
}
