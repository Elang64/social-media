import React, { useState } from 'react'

const API = 'http://localhost:8090/api'

export default function TikTokView() {
  const [url, setUrl] = useState('')
  const [siklus, setSiklus] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await fetch(`${API}/tiktok/view`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, siklus }),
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
      <div className="bg-orange-50 border border-orange-300 text-orange-800 text-sm px-4 py-3 rounded-lg mb-3 flex items-start gap-2">
        <span className="text-lg leading-none">⚠️</span>
        <span>Butuh perangkat HP USB terpasang dan ADB aktif</span>
      </div>
      <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 text-sm px-4 py-3 rounded-lg mb-4 flex items-start gap-2">
        <span className="text-lg leading-none">⚠️</span>
        <span>Akun ter-flag — views mungkin tidak terhitung</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-800 mb-6">TikTok Auto-View V2 (USB)</h1>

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
              Siklus <span className="text-gray-400 font-normal">(jumlah putaran view)</span>
            </label>
            <input
              type="number"
              min={1}
              value={siklus}
              onChange={e => setSiklus(Number(e.target.value))}
              className="w-32 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            )}
            {loading ? `Running ${siklus} siklus...` : `👁️ Run ${siklus} Siklus`}
          </button>
        </form>

        {result && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-green-700 mb-1">
              Response — {siklus} siklus diminta
            </p>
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
