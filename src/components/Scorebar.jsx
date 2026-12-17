import { TEAMS } from '../game'

/** Top bar: leave button, board number and the running tally. */
export function Scorebar({ view, onLeave }) {
  const { round, mode, tally, remaining, turnsLeft } = view
  const live = view.phase === 'play'
  return (
    <header className="scorebar">
      <button className="icon-btn" onClick={onLeave} aria-label="Leave game">
        ✕
      </button>
      <div className="scorebar-main">
        <div className="round-label">
          {mode === 'teams' ? 'Teams' : 'Co-op'} · Board {round}
        </div>
        {mode === 'teams' ? (
          <div className="team-tally">
            <span className={`team-pill a ${view.myTeam === 'a' ? 'me' : ''}`}>
              {TEAMS.a.emoji} {TEAMS.a.short} <b>{tally.a}</b>
              {live && <small>{remaining.a} left</small>}
            </span>
            <span className={`team-pill b ${view.myTeam === 'b' ? 'me' : ''}`}>
              {TEAMS.b.emoji} {TEAMS.b.short} <b>{tally.b}</b>
              {live && <small>{remaining.b} left</small>}
            </span>
          </div>
        ) : (
          <div className="team-tally">
            <span className="team-pill coop">
              🏆 <b>{tally.wins}</b> won · <b>{tally.losses}</b> lost
            </span>
            {live && (
              <span className="team-pill coop">
                🎯 <b>{remaining.coop}</b> left · ⏳ <b>{turnsLeft}</b> turns
              </span>
            )}
          </div>
        )}
      </div>
    </header>
  )
}
