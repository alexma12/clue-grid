import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { SettingsCard, settingsSummary } from '../components/Settings'
import { ReactionBar } from '../components/Reactions'
import { MAX_PLAYERS, TEAMS, other } from '../game'

function PlayerRow({ p, isHost, dispatch, teams }) {
  return (
    <li className={p.connected ? '' : 'offline'}>
      <span className={`avatar ${teams ? p.team : ''}`}>{p.bot ? '🤖' : p.name.slice(0, 1).toUpperCase()}</span>
      <span className="pname">
        {p.name.replace(' 🤖', '')}
        {p.isMe && <em> (you)</em>}
        {p.id === 'host' && <em> · host</em>}
        {!p.connected && <em> · offline</em>}
      </span>
      {isHost && teams && (
        <button
          className="icon-btn"
          aria-label={`Move ${p.name} to ${TEAMS[other(p.team)].name}`}
          onClick={() => dispatch({ type: 'setTeam', id: p.id, team: other(p.team) })}
        >
          ⇄
        </button>
      )}
      {isHost && p.id !== 'host' && (
        <button className="icon-btn" aria-label={`Remove ${p.name}`} onClick={() => dispatch({ type: 'removePlayer', id: p.id })}>
          ✕
        </button>
      )}
    </li>
  )
}

export function Lobby({ code, onLeave, view, dispatch, onReact }) {
  const [qr, setQr] = useState(null)
  const [copied, setCopied] = useState(false)
  const url = code ? `${location.origin}${location.pathname}?room=${code}` : ''
  const { isHost, players, mode } = view
  const teams = mode === 'teams'

  useEffect(() => {
    if (!url || !isHost) return
    QRCode.toDataURL(url, { margin: 1, width: 360, color: { dark: '#0e1a2b', light: '#ffffff' } }).then(setQr)
  }, [url, isHost])

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Clue Grid', text: `Join my Clue Grid game! Code: ${code}`, url })
        return
      } catch {
        /* cancelled */
      }
    }
    await navigator.clipboard?.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const rowProps = { isHost, dispatch, teams }

  return (
    <main className="screen lobby">
      <button className="icon-btn corner" onClick={onLeave} aria-label="Leave">
        ✕
      </button>
      <p className="eyebrow">Room code</p>
      <div className="room-code">
        {(code || '····').split('').map((c, i) => (
          <span key={i} className={`code-tile ${code ? 'pop' : ''}`} style={{ animationDelay: `${i * 80}ms` }}>
            {code ? c : ''}
          </span>
        ))}
      </div>

      {isHost && (
        <div className="card qr-card">
          {qr ? <img src={qr} alt="QR code to join" /> : <div className="qr-placeholder" />}
          <p>Scan with a camera, or enter the code on another phone.</p>
          <button className="btn ghost" onClick={share} disabled={!code}>
            {copied ? 'Link copied ✓' : 'Share invite link'}
          </button>
        </div>
      )}

      <div className="card players-card">
        <div className="board-head">
          <span className="label">
            Players · {players.length}/{MAX_PLAYERS}
          </span>
          {isHost && players.length < MAX_PLAYERS && (
            <button className="btn ghost small-btn" onClick={() => dispatch({ type: 'addBot' })}>
              + Add bot 🤖
            </button>
          )}
        </div>
        <p className="mode-note">
          {teams ? (
            <>
              <b>Teams</b> · ☀️ Sun vs 🌙 Moon, one clue giver each
            </>
          ) : (
            <>
              <b>Co-op</b> · work together to clear the board{players.length < 4 && ' (4+ players plays as teams)'}
            </>
          )}
        </p>
        {teams ? (
          <div className="team-cols">
            {['a', 'b'].map((t) => (
              <div key={t} className={`team-col ${t}`}>
                <div className="team-title">
                  {TEAMS[t].emoji} {TEAMS[t].name}
                </div>
                <ul className="player-list">
                  {players
                    .filter((p) => p.team === t)
                    .map((p) => (
                      <PlayerRow key={p.id} p={p} {...rowProps} />
                    ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <ul className="player-list">
            {players.map((p) => (
              <PlayerRow key={p.id} p={p} {...rowProps} />
            ))}
          </ul>
        )}
        {isHost && teams && (
          <button className="btn link small" onClick={() => dispatch({ type: 'shuffleTeams' })}>
            🔀 Shuffle teams
          </button>
        )}
      </div>

      {isHost ? (
        <>
          <SettingsCard settings={view.settings} mode={mode} dispatch={dispatch} />
          <button className="btn primary big sticky-bottom" disabled={!view.start?.ok} onClick={() => dispatch({ type: 'start' })}>
            {view.start?.ok ? 'Deal the grid →' : view.start?.reason}
          </button>
        </>
      ) : (
        <div className="card waiting-card">
          <p className="muted small">{settingsSummary(view.settings, mode)}</p>
          <p className="waiting">
            <span className="dots">
              <i />
              <i />
              <i />
            </span>
            Waiting for the host to start
          </p>
        </div>
      )}
      <ReactionBar onReact={onReact} />
    </main>
  )
}
