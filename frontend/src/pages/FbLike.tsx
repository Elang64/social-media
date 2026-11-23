import React, { useState } from 'react'

const API = 'http://localhost:8090/api'

interface ConfigForm {
  target_url: string
  max_likes: number
  min_delay: number
  max_delay: number
  headless: boolean
}

export default function FbLike() {
  const [config, setConfig] = useState<ConfigForm>({
    target_url: '',
    max_likes: 10,
    min_delay: 2,
    max_delay: 5,
    headless: true,
  })
  const [configLoading, setConfigLoading] = useState(false)
  const [configResult, setConfigResult] = useState<string | null>(null)
  const [configError, setConfigError] = useState<string | null>(null)

  const [runLoading, setRunLoading] = useState(false)
  const [runResult, setRunResult] = useState<string | null>(null)
  const [runError, setRunError] = useState<string | null>(null)

  const [resultsLoading, setResultsLoading] = useState(false)
  const [resultsData, setResultsData] = useState<string | null>(null)
  const [resultsError, setResultsError] = useState<string | null>(null)

  const handleConfigSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setConfigLoading(true)
    setConfigResult(null)
    setConfigError(null)
    try {
      const res = await fetch(`${API}/fb/like/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(JSON.stringify(data))
      setConfigResult(JSON.stringify(data, null, 2))
    } catch (err) {
      setConfigError(String(err))
    } finally {
      setConfigLoading(false)
    }
  }

  const handleRun = async () => {
    setRunLoading(true)
    setRunResult(null)
    setRunError(null)
    try {
      const res = await fetch(`${API}/fb/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(JSON.stringify(data))
      setRunResult(JSON.stringify(data, null, 2))
    } catch (err) {
      setRunError(String(err))
    } finally {
      setRunLoading(false)
    }
  }

  const handleFetchResults = async () => {
    setResultsLoading(true)
    setResultsData(null)
    setResultsError(null)
    try {
      const res = await fetch(`${API}/fb/like/results`)
      const data = await res.json()
      if (!res.ok) throw new Error(JSON.stringify(data))
      setResultsData(JSON.stringify(data, null, 2))
    } catch (err) {
      setResultsError(String(err))
    } finally {
      setResultsLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">FB Auto-Like</h1>

      {/* Config Form */}
      <section className="bg-white rounded-xl shadow p-5 mb-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Config</h2>
        <form onSubmit={handleConfigSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Target URL</label>
            <input
              type="text"
              value={config.target_url}
              onChange={e => setConfig(c => ({ ...c, target_url: e.target.value }))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://facebook.com/..."
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Max Likes</label>
              <input
                type="number"
                value={config.max_likes}
                onChange={e => setConfig(c => ({ ...c, max_likes: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Min Delay (s)</label>
              <input
                type="number"
                value={config.min_delay}
                onChange={e => setConfig(c => ({ ...c, min_delay: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Max Delay (s)</label>
              <input
                type="number"
                value={config.max_delay}
                onChange={e => setConfig(c => ({ ...c, max_delay: Number(e.target.value) }))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="headless-like"
              checked={config.headless}
              onChange={e => setConfig(c => ({ ...c, headless: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="headless-like" className="text-sm text-gray-600">Headless mode</label>
          </div>
          <button
            type="submit"
            disabled={configLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            {configLoading ? 'Saving...' : 'Save Config'}
          </button>
        </form>
        {configResult && (
          <pre className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-green-800 overflow-auto">{configResult}</pre>
        )}
        {configError && (
          <pre className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 overflow-auto">{configError}</pre>
        )}
      </section>

      {/* Run Bot */}
      <section className="bg-white rounded-xl shadow p-5 mb-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Run Bot</h2>
        <button
          onClick={handleRun}
          disabled={runLoading}
          className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-5 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {runLoading ? 'Running...' : '▶ Run Auto-Like'}
        </button>
        {runResult && (
          <pre className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-green-800 overflow-auto">{runResult}</pre>
        )}
        {runError && (
          <pre className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 overflow-auto">{runError}</pre>
        )}
      </section>

      {/* Results */}
      <section className="bg-white rounded-xl shadow p-5">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Results</h2>
        <button
          onClick={handleFetchResults}
          disabled={resultsLoading}
          className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {resultsLoading ? 'Fetching...' : '📊 Fetch Results'}
        </button>
        {resultsData && (
          <pre className="mt-3 bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-800 overflow-auto max-h-64">{resultsData}</pre>
        )}
        {resultsError && (
          <pre className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3 text-xs text-red-700 overflow-auto">{resultsError}</pre>
        )}
      </section>
    </div>
  )
}
