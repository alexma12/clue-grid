import { useState } from 'react'

export function Home({ onHost, onJoin, onResume, saved, error, initialCode }) {
  const [name, setName] = useState(() => localStorage.getItem('cluegrid-name') || '')
  const [code, setCode] = useState(initialCode || '')
  const [mode, setMode] = useState(initialCode ? 'join' : null)
  const [rules, setRules] = useState(false)

  const cleanName = name.trim().slice(0, 16)
  const remember = () => localStorage.setItem('cluegrid-name', cleanName)

  return (
    <main className="screen home">
      <div className="hero">
        <div className="logo-grid" aria-hidden>
          {['a', 'n', 'b', 'b', 't', 'n', 'a', 'n', 'x'].map((t, i) => (
            <span key={i} className={`lg ${t}`} style={{ animationDelay: `${i * 60}ms` }} />
          ))}
        </div>
        <h1>
          Clue <span>Grid</span>
        </h1>
        <p className="tagline">One word. A few links. Don’t hit the bomb. 💣</p>
      </div>

      {saved && (
        <button className="btn primary big resume" onClick={onResume}>
          {saved.role === 'host' ? `Resume game ${saved.code}` : `Rejoin game ${saved.code}`} ↩
        </button>
      )}

      <div className="card">
        <label className="field">
          <span>Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Alex"
            maxLength={16}
            autoComplete="nickname"
          />
        </label>

        {mode !== 'join' ? (
          <div className="stack">
            <button
              className="btn primary big"
              disabled={!cleanName}
              onClick={() => {
                remember()
                onHost(cleanName)
              }}
            >
              Create game
            </button>
            <button className="btn ghost big" onClick={() => setMode('join')}>
              Join with a code
            </button>
          </div>
        ) : (
          <div className="stack">
            <label className="field">
              <span>Room code</span>
              <input
                className="code-input"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))}
                placeholder="ABCD"
                autoCapitalize="characters"
                autoCorrect="off"
                inputMode="text"
              />
            </label>
            <button
              className="btn primary big"
              disabled={!cleanName || code.length !== 4}
              onClick={() => {
                remember()
                onJoin(code, cleanName)
              }}
            >
              Join game
            </button>
            <button className="btn link" onClick={() => setMode(null)}>
              ← Back
            </button>
          </div>
        )}
        {error && <p className="error">{error}</p>}
      </div>

      <button className="btn link" onClick={() => setRules((r) => !r)}>
        {rules ? 'Hide rules' : 'How to play'}
      </button>
      {rules && (
        <div className="card rules">
          <ol>
            <li>25 words sit on a 5×5 grid. Some phones see a secret map of which words to find.</li>
            <li>
              The clue giver types <b>one word and a number</b>, like <b>OCEAN 3</b>. Teammates tap the words they
              think it links to. You get the number plus one guesses.
            </li>
            <li>
              <b>Co-op</b> (2–3 players): everyone has their own map and you take turns giving clues. Find every
              target on every map before the turns run out. Taps are checked against the clue giver’s map.
            </li>
            <li>
              <b>Teams</b> (4–8): ☀️ Sun vs 🌙 Moon. One clue giver per team sees the map. First team to find all
              its words wins.
            </li>
            <li>
              Tiles: <span className="chip good">your word</span> <span className="chip blank">blank</span>{' '}
              <span className="chip bomb">bomb 💣</span>. A blank ends the turn. The bomb ends the game.
            </li>
            <li>Tap a word once to point at it (everyone sees), tap it again to choose it.</li>
            <li>A clue can’t be a word on the board, or part of one.</li>
            <li>No one to play with? Add bots 🤖 in the lobby.</li>
          </ol>
        </div>
      )}
    </main>
  )
}
