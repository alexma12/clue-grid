import { useEffect, useState } from 'react'
import { TIMER_OPTIONS, TURN_OPTIONS } from '../game'

const timerLabel = (s) => (s === 0 ? 'Off' : `${s / 60} min`)
const turnsLabel = { 11: 'Easy · 11', 9: 'Normal · 9', 7: 'Hard · 7' }

export const settingsSummary = (s, mode) =>
  [
    mode === 'teams' ? 'Teams' : 'Co-op',
    s.timer ? `⏱ ${timerLabel(s.timer)} per turn` : 'No timer',
    mode === 'coop' && `${s.turns} turns`,
  ]
    .filter(Boolean)
    .join(' · ')

/** Host-only settings card. Guests see `settingsSummary` instead. */
export function SettingsCard({ settings, mode, dispatch }) {
  const set = (patch) => dispatch({ type: 'settings', ...patch })
  return (
    <div className="card settings">
      <span className="label">Time per turn</span>
      <div className="segmented">
        {TIMER_OPTIONS.map((t) => (
          <button key={t} className={settings.timer === t ? 'on' : ''} onClick={() => set({ timer: t })}>
            {timerLabel(t)}
          </button>
        ))}
      </div>
      {mode === 'coop' && (
        <>
          <span className="label mt">Turns to clear the board</span>
          <div className="segmented">
            {TURN_OPTIONS.map((n) => (
              <button key={n} className={settings.turns === n ? 'on' : ''} onClick={() => set({ turns: n })}>
                {turnsLabel[n]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/** Live countdown to `deadlineAt` (this phone's clock). */
export function Countdown({ deadlineAt }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [deadlineAt])
  const left = Math.max(0, Math.ceil((deadlineAt - now) / 1000))
  const mm = Math.floor(left / 60)
  const ss = String(left % 60).padStart(2, '0')
  const cls = left <= 10 ? 'urgent' : left <= 30 ? 'warn' : ''
  return (
    <span className={`countdown-chip ${cls}`}>
      ⏱ {mm}:{ss}
    </span>
  )
}
