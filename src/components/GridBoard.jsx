/** The 5x5 word grid. `onTap(i)` is called for tappable tiles. */
export function GridBoard({ tiles, mode, canTap, myPick, onTap }) {
  return (
    <div className={`grid ${mode}`}>
      {tiles.map((t) => {
        const tappable = canTap && !t.revealed && !t.blocked
        const size = t.word.length >= 9 ? 'xl' : t.word.length >= 7 ? 'l' : ''
        const cls = [
          'gtile',
          t.revealed ? `rev rev-${t.revealed}` : '',
          !t.revealed && t.mine ? `key-${t.mine}` : '',
          t.blocked ? 'blocked' : '',
          myPick === t.i ? 'picked' : '',
          tappable ? 'tappable' : '',
          size,
        ]
          .filter(Boolean)
          .join(' ')
        return (
          <button key={t.i} className={cls} disabled={!tappable} onClick={() => onTap?.(t.i)}>
            <span className="gword">{t.word}</span>
            {t.revealed === 'x' && <span className="gicon">💣</span>}
            {t.blankBy.length > 0 && (
              <span className="blank-marks" title={`Blank for ${t.blankBy.map((b) => b.name).join(', ')}`}>
                {t.blankBy.map((b) => (
                  <i key={b.id}>{b.isMe ? 'you' : b.name.slice(0, 1)}</i>
                ))}
              </span>
            )}
            {t.picks.length > 0 && (
              <span className="pick-marks">
                {t.picks.map((p) => (
                  <i key={p.id} className={p.isMe ? 'me' : ''}>
                    {p.isMe ? '👆' : p.name.slice(0, 1)}
                  </i>
                ))}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** Key for what tile colors mean on this phone. */
export function MapLegend({ mode, myTeam }) {
  if (mode === 'coop') {
    return (
      <div className="legend">
        <span className="chip good">find</span>
        <span className="chip blank">blank</span>
        <span className="chip bomb">💣 bomb</span>
        <span className="muted">your map</span>
      </div>
    )
  }
  return (
    <div className="legend">
      <span className={`chip team-${myTeam}`}>yours</span>
      <span className={`chip team-${myTeam === 'a' ? 'b' : 'a'}`}>theirs</span>
      <span className="chip blank">blank</span>
      <span className="chip bomb">💣 bomb</span>
    </div>
  )
}
