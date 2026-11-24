import React, { useEffect, useRef } from 'react'
import { MdOutlineTerminal } from 'react-icons/md'

interface LogPanelProps {
  lines: string[]
  connected?: boolean
  title?: string
  maxHeight?: string
  onClear?: () => void
}

function getLineColor(line: string): string {
  if (line.includes('ERROR') || line.includes('❌')) return 'text-red-400'
  if (line.includes('SUCCESS') || line.includes('✅')) return 'text-green-400'
  if (line.includes('WARNING') || line.includes('⚠')) return 'text-yellow-400'
  return 'text-white/70'
}

export default function LogPanel({
  lines,
  connected,
  title = 'Logs',
  maxHeight = '320px',
  onClear,
}: LogPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [lines])

  const isFullHeight = maxHeight === '100%'

  return (
    <div className={`bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl p-4 ${isFullHeight ? 'flex flex-col h-full' : ''}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-white/80">
          <MdOutlineTerminal className="text-purple-400 text-base" />
          <span className="text-sm font-semibold">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Line count badge */}
          <span className="bg-white/10 text-white/50 text-xs px-2 py-0.5 rounded-full font-mono">
            {lines.length} lines
          </span>
          {/* Connected indicator */}
          {connected !== undefined && (
            <span
              className={`w-2 h-2 rounded-full flex-shrink-0 ${
                connected
                  ? 'bg-green-400 shadow-[0_0_6px_2px_rgba(74,222,128,0.5)]'
                  : 'bg-white/30'
              }`}
              title={connected ? 'Connected' : 'Disconnected'}
            />
          )}
          {/* Clear button */}
          {onClear && (
            <button
              onClick={onClear}
              className="text-white/40 hover:text-white/80 text-xs transition-colors px-1"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="overflow-y-auto flex-1"
        style={{ maxHeight: maxHeight === '100%' ? undefined : maxHeight }}
      >
        {lines.length === 0 ? (
          <p className="text-white/30 text-xs italic">No logs yet...</p>
        ) : (
          lines.map((line, i) => (
            <p
              key={i}
              className={`font-mono text-xs whitespace-pre-wrap break-all ${getLineColor(line)}`}
            >
              {line}
            </p>
          ))
        )}
      </div>
    </div>
  )
}
