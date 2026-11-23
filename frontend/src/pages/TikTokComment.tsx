import React, { useState } from 'react'

const API = 'http://localhost:8090/api'

type Mood = 'positive' | 'negative' | 'neutral' | 'funny'

export default function TikTokComment() {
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
    <div className="p-6 max-w-2xl">
      <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 text-sm px-4 py-3 rounded-lg mb-4 flex items-start gap-2">
        <span className="text-lg leading-none">⚠️</span>
        <span>Akun ter-flag — komentar mungkin tidak muncul di TikTok</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-800 mb-6">TikTok Auto-Comment</h1>

      <section className="bg-white rounded-xl shadow p-5">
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

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Mood</label>
            <select
              value={mood}
              onChange={e => setMood(e.target.value as Mood)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="positive">Positive</option>
              <option value="negative">Negative</option>
              <option value="neutral">Neutral</option>
              <option value="funny">Funny</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Context <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              value={context}
              onChange={e => setContext(e.target.value)}
              rows={2}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Additional context for AI comment generation..."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="per-account"
              checked={perAccountComment}
              onChange={e => setPerAccountComment(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="per-account" className="text-sm text-gray-600">Per-account comment (unique comment per account)</label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Custom Prompt <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea
              value={customPrompt}
              onChange={e => setCustomPrompt(e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Override the default AI prompt..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            {loading ? 'Running...' : '🗨️ Run Auto-Comment'}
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
    </div>
  )
}
