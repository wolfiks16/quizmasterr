import { Pause, Play, RotateCcw } from 'lucide-react'
import { useHostStore } from '../../store/hostStore'

const PRESETS = [
  { label: '30 сек', seconds: 30 },
  { label: '60 сек', seconds: 60 },
  { label: '2 мин', seconds: 120 },
  { label: '5 мин', seconds: 300 }
]

export default function Timer(): JSX.Element {
  const { timer, setTimerTotal, toggleTimer, resetTimer } = useHostStore()
  const minutes = Math.floor(timer.remaining / 60)
  const seconds = timer.remaining % 60
  const hasTimer = timer.total > 0
  const danger = hasTimer && timer.remaining <= 5 && timer.running

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-neutral-800 bg-neutral-900/60 p-3">
      <div
        className={`font-mono tabular-nums tracking-tight ${
          danger ? 'text-red-300' : 'text-neutral-100'
        }`}
        style={{ fontSize: '2.5rem', lineHeight: 1 }}
      >
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>

      <div className="flex flex-1 items-center gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.seconds}
            onClick={() => setTimerTotal(p.seconds)}
            className={`rounded-md border px-2 py-1 text-xs transition ${
              timer.total === p.seconds
                ? 'border-sand-400 bg-sand-400/10 text-sand-200'
                : 'border-neutral-700 text-neutral-400 hover:border-neutral-600 hover:text-neutral-200'
            }`}
          >
            {p.label}
          </button>
        ))}
        <input
          type="number"
          min={0}
          value={timer.total}
          onChange={(e) => setTimerTotal(Math.max(0, Number(e.target.value)))}
          className="w-16 rounded-md border border-neutral-700 bg-neutral-950 px-2 py-1 text-xs text-neutral-200 outline-none focus:border-sand-400"
          title="Длительность в секундах"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleTimer}
          disabled={!hasTimer}
          className="grid h-10 w-10 place-items-center rounded-lg bg-sand-400 text-neutral-900 transition hover:enabled:bg-sand-300 disabled:opacity-40"
          aria-label={timer.running ? 'Пауза' : 'Старт'}
          title={`${timer.running ? 'Пауза' : 'Старт'} (T)`}
        >
          {timer.running ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button
          onClick={resetTimer}
          disabled={!hasTimer}
          className="grid h-10 w-10 place-items-center rounded-lg border border-neutral-700 text-neutral-300 transition hover:enabled:bg-neutral-800 disabled:opacity-40"
          aria-label="Сброс"
          title="Сброс (R)"
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  )
}
