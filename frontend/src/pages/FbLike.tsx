import React, { useState } from 'react'
import { FaFacebook, FaThumbsUp, FaPlay, FaChartBar, FaSave } from 'react-icons/fa'
import { FiLoader } from 'react-icons/fi'
import { useLogs } from '../hooks/useLogs'
import LogPanel from '../components/LogPanel'

const API = 'http://localhost:8090/api'

interface ConfigForm {
  target_url: string
  max_likes: number
  min_delay: number
  max_delay: number
  headless: boolean
}

const inputCls = 'w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:border-blue-400/60 focus:ring-1 focus:ring-blue-400/30 transition-all'
const labelCls = 'block text-sm font-medium text-white/60 mb-1'

export default function FbLike() {
  const lines = useLogs('fb_like')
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
    <div className="p-6 flex flex-col h-full">
      {/* Title */}
      <div className="flex items-center gap-3 mb-6">
        <FaFacebook className="text-blue-400 text-2xl" />
        <h1 className="text-2xl font-bold text-white">FB Auto-Like</h1>
        <FaThumbsUp className="text-blue-400/60 text-lg" />
      </div>

      {/* Two-column layout */}
      <div className="flex gap-5 flex-1 min-h-0">
      {/* Left: forms */}
      <div className="flex-1 min-w-0 space-y-5 overflow-y-auto">

      {/* Config Form */}
      <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white/80 mb-4 flex items-center gap-2">
          <FaSave className="text-blue-400/70" /> Config
        </h2>
        <form onSubmit={handleConfigSubmit} className="space-y-3">
          <div>
            <label className={labelCls}>Target URL</label>
            <input
              type="text"
              value={config.target_url}
              onChange={e => setConfig(c => ({ ...c, target_url: e.target.value }))}
              className={inputCls}
              placeholder="https://facebook.com/..."
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Max Likes</label>
              <input
                type="number"
                value={config.max_likes}
                onChange={e => setConfig(c => ({ ...c, max_likes: Number(e.target.value) }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Min Delay (s)</label>
              <input
                type="number"
                value={config.min_delay}
                onChange={e => setConfig(c => ({ ...c, min_delay: Number(e.target.value) }))}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Max Delay (s)</label>
              <input
                type="number"
                value={config.max_delay}
                onChange={e => setConfig(c => ({ ...c, max_delay: Number(e.target.value) }))}
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="headless-like"
              checked={config.headless}
              onChange={e => setConfig(c => ({ ...c, headless: e.target.checked }))}
              className="rounded accent-blue-500"
            />
            <label htmlFor="headless-like" className="text-sm text-white/60">Headless mode</label>
          </div>
          <button
            type="submit"
            disabled={configLoading}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40"
          >
            {configLoading ? <FiLoader className="animate-spin" /> : <FaSave />}
            {configLoading ? 'Saving...' : 'Save Config'}
          </button>
        </form>
        {configResult && (
          <pre className="mt-3 bg-black/30 rounded-xl p-3 text-xs text-green-300 font-mono overflow-auto">{configResult}</pre>
        )}
        {configError && (
          <pre className="mt-3 bg-black/30 rounded-xl p-3 text-xs text-red-400 font-mono overflow-auto">{configError}</pre>
        )}
      </section>

      {/* Run Bot */}
      <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white/80 mb-4 flex items-center gap-2">
          <FaPlay className="text-blue-400/70" /> Run Bot
        </h2>
        <button
          onClick={handleRun}
          disabled={runLoading}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40"
        >
          {runLoading ? <FiLoader className="animate-spin" /> : <FaPlay />}
          {runLoading ? 'Running...' : 'Run Auto-Like'}
        </button>
        {runResult && (
          <pre className="mt-3 bg-black/30 rounded-xl p-3 text-xs text-green-300 font-mono overflow-auto">{runResult}</pre>
        )}
        {runError && (
          <pre className="mt-3 bg-black/30 rounded-xl p-3 text-xs text-red-400 font-mono overflow-auto">{runError}</pre>
        )}
      </section>

      {/* Results */}
      <section className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
        <h2 className="text-base font-semibold text-white/80 mb-4 flex items-center gap-2">
          <FaChartBar className="text-blue-400/70" /> Results
        </h2>
        <button
          onClick={handleFetchResults}
          disabled={resultsLoading}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/20 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-sm font-medium transition-all"
        >
          {resultsLoading ? <FiLoader className="animate-spin" /> : <FaChartBar />}
          {resultsLoading ? 'Fetching...' : 'Fetch Results'}
        </button>
        {resultsData && (
          <pre className="mt-3 bg-black/30 rounded-xl p-3 text-xs text-white/70 font-mono overflow-auto max-h-64">{resultsData}</pre>
        )}
        {resultsError && (
          <pre className="mt-3 bg-black/30 rounded-xl p-3 text-xs text-red-400 font-mono overflow-auto">{resultsError}</pre>
        )}
      </section>

      </div>{/* end left col */}

      {/* Right: log panel */}
      <div className="w-96 flex-shrink-0 flex flex-col min-h-0">
        <LogPanel lines={lines} title="FB Auto-Like Log" maxHeight="100%" />
      </div>

      </div>{/* end two-col */}
    </div>
  )
}
