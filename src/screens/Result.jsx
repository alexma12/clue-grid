import { useEffect } from 'react'
import { GridBoard, MapLegend } from '../components/GridBoard'
import { Confetti } from '../components/Confetti'
import { ReactionBar } from '../components/Reactions'
import { TEAMS } from '../game'
import { haptic } from '../haptics'

function headline(view) {
  const r = view.result
  if (view.mode === 'coop') {
    if (r.winner === 'coop') return { emoji: '🎉', title: 'Board cleared!', sub: 'You found every word together.' }
    if (r.reason === 'bomb')
      return { emoji: '💣', title: 'Boom.', sub: `${r.byName} hit a bomb on ${r.giverName}’s map.` }
    return { emoji: '⏳', title: 'Out of turns', sub: 'So close. Try another board.' }
  }
  const t = TEAMS[r.winner]
  const loser = TEAMS[r.winner === 'a' ? 'b' : 'a']
  return {
    emoji: r.reason === 'bomb' ? '💣' : t.emoji,
    title: `${t.name} wins!`,
    sub: r.reason === 'bomb' ? `${r.byName} on ${loser.name} hit the bomb.` : `${t.name} found all its words.`,
  }
}

export function Result({ view, dispatch, onReact }) {
  const h = headline(view)
  const won = view.result.iWon
  useEffect(() => {
    if (won) haptic.success()
    else haptic.error()
  }, [won])
  const waitingFor = view.players.filter((p) => !p.ready && p.connected).map((p) => (p.isMe ? 'you' : p.name))

  return (
    <main className="screen result">
      {won && <Confetti />}
      <div className={`card verdict-card ${won ? 'won' : 'lost'}`}>
        <div className="big-emoji">{h.emoji}</div>
        <h1>{h.title}</h1>
        <p className="muted">{h.sub}</p>
      </div>
      <GridBoard tiles={view.tiles} mode={view.mode} canTap={false} />
      {view.mode === 'coop' ? (
        <div className="legend">
          <span className="chip good">found</span>
          <span className="chip missed">missed</span>
          <span className="chip bomb">💣 bomb</span>
          <span className="muted">outline = your map</span>
        </div>
      ) : (
        <MapLegend mode="teams" myTeam={view.myTeam} />
      )}
      <button className="btn primary big" disabled={view.meReady} onClick={() => dispatch({ type: 'ready' })}>
        {view.meReady ? `Waiting for ${waitingFor.join(', ')}…` : 'Next board →'}
      </button>
      {view.isHost && (
        <button className="btn link" onClick={() => dispatch({ type: 'toLobby' })}>
          Back to lobby (change players or teams)
        </button>
      )}
      <ReactionBar onReact={onReact} />
    </main>
  )
}
