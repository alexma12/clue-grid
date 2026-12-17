import { useEffect, useRef, useState } from 'react'
import { GridBoard, MapLegend } from '../components/GridBoard'
import { Countdown } from '../components/Settings'
import { ReactionBar } from '../components/Reactions'
import { TEAMS, clueProblem, normalizeClue } from '../game'
import { haptic } from '../haptics'

const COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]
const countLabel = (n) => (n === 0 ? '∞' : n)

function ClueForm({ view, dispatch }) {
  const [clue, setClue] = useState('')
  const [count, setCount] = useState(null)
  const word = normalizeClue(clue)
  const problem = word ? clueProblem(word, view.tiles.map((t) => t.word)) : null
  const ok = word && !problem && count != null
  const submit = (e) => {
    e.preventDefault()
    if (!ok) return
    haptic.lock()
    dispatch({ type: 'clue', clue: word, count })
  }
  return (
    <form className="card clue-form" onSubmit={submit}>
      <div className="clue-head">
        <h2>Your clue</h2>
        {view.deadlineAt && <Countdown deadlineAt={view.deadlineAt} />}
      </div>
      <input
        value={clue}
        onChange={(e) => setClue(e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 20))}
        placeholder="One word"
        autoCapitalize="characters"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
      />
      <div className="count-row" role="group" aria-label="How many words">
        {COUNTS.map((n) => (
          <button type="button" key={n} className={count === n ? 'on' : ''} onClick={() => setCount(n)}>
            {countLabel(n)}
          </button>
        ))}
      </div>
      {problem ? (
        <p className="error">{problem}</p>
      ) : (
        <p className="muted small">How many words does it link? ∞ means keep guessing.</p>
      )}
      <button className="btn primary big" disabled={!ok}>
        {ok ? `Give clue: ${word} ${countLabel(count)}` : 'Give clue'}
      </button>
    </form>
  )
}

function TurnBanner({ view, dispatch }) {
  const { turn, mode } = view
  const team = turn.team ? TEAMS[turn.team] : null
  const who = turn.iGive ? 'You' : turn.giverName
  if (turn.stage === 'clue') {
    return (
      <div className={`card turn-card ${turn.team || 'coop'}`}>
        <div className="turn-top">
          <span className="turn-who">
            {team && `${team.emoji} `}
            {who} {turn.iGive ? 'are' : 'is'} thinking of a clue
          </span>
          {view.deadlineAt && <Countdown deadlineAt={view.deadlineAt} />}
        </div>
        <span className="dots">
          <i />
          <i />
          <i />
        </span>
      </div>
    )
  }
  const left = turn.left === Infinity || turn.left == null ? '∞' : turn.left
  return (
    <div className={`card turn-card ${turn.team || 'coop'}`}>
      <div className="turn-top">
        <span className="turn-who">
          {team && `${team.emoji} `}
          {turn.iGive ? 'Your' : `${turn.giverName}’s`} clue
        </span>
        {view.deadlineAt && <Countdown deadlineAt={view.deadlineAt} />}
      </div>
      <div className="clue-big">
        <b>{turn.clue}</b>
        <span className="clue-count">{countLabel(turn.count)}</span>
      </div>
      <div className="turn-bottom">
        <span className="muted small">
          {turn.iGuess
            ? `Tap to point, tap again to choose · ${left} guess${left === 1 ? '' : 'es'} left`
            : mode === 'teams'
              ? `${team.name} is guessing · ${left} left`
              : `Others are guessing · ${left} left`}
        </span>
        {turn.iGuess && turn.made > 0 && (
          <button className="btn ghost small-btn" onClick={() => dispatch({ type: 'endTurn' })}>
            End turn
          </button>
        )}
      </div>
    </div>
  )
}

function ClueLog({ log, mode }) {
  if (!log.length) return null
  return (
    <details className="card clue-log">
      <summary>Clues so far ({log.length})</summary>
      <ul>
        {[...log].reverse().map((l, k) => (
          <li key={k}>
            <span className="log-clue">
              {mode === 'teams' && TEAMS[l.team].emoji} <b>{l.clue}</b> {countLabel(l.count)}
              <small> · {l.giverName}</small>
            </span>
            <span className="log-results">
              {l.results.map((r) => (
                <span key={r.i} className={`chip res-${r.type}`}>
                  {r.word}
                </span>
              ))}
              {!l.results.length && <span className="muted small">no guesses</span>}
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function Game({ view, dispatch, onReact }) {
  const { turn, tiles, mode } = view

  // Haptics: a buzz for each new reveal, and a nudge when it's your turn to give a clue.
  const seen = useRef(null)
  useEffect(() => {
    const now = tiles.map((t) => t.revealed).join()
    if (seen.current != null && seen.current !== now) {
      const prev = seen.current.split(',')
      const fresh = tiles.find((t, i) => t.revealed && !prev[i])
      if (fresh) {
        const good = fresh.revealed === 't' || fresh.revealed === view.myTeam
        if (fresh.revealed === 'x') haptic.error()
        else if (good) haptic.success()
        else haptic.reveal()
      }
    }
    seen.current = now
  }, [tiles, view.myTeam])
  const myClueTurn = turn.iGive && turn.stage === 'clue'
  useEffect(() => {
    if (myClueTurn) haptic.notify()
  }, [myClueTurn])

  const canTap = turn.stage === 'guess' && turn.iGuess
  const tap = (i) => {
    haptic.tap()
    dispatch(view.myPick === i ? { type: 'reveal', i } : { type: 'pick', i })
  }

  return (
    <main className="screen game">
      {myClueTurn ? <ClueForm key={turn.n} view={view} dispatch={dispatch} /> : <TurnBanner view={view} dispatch={dispatch} />}
      <GridBoard tiles={tiles} mode={mode} canTap={canTap} myPick={view.myPick} onTap={tap} />
      {view.iSeeMap ? (
        <MapLegend mode={mode} myTeam={view.myTeam} />
      ) : (
        mode === 'teams' && (
          <p className="muted small center-text">
            {TEAMS[view.myTeam].emoji} You’re on {TEAMS[view.myTeam].name}. Your clue giver this board:{' '}
            <b>{view.players.find((p) => p.team === view.myTeam && p.isGiver)?.name}</b>
          </p>
        )
      )}
      <ClueLog log={view.log} mode={mode} />
      <ReactionBar onReact={onReact} />
    </main>
  )
}
