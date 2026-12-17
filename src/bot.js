// Bots play inside the host's phone (handy for testing). They only know the
// link words in words.js: as clue givers they pick the link that covers the
// most of their own words without touching a bomb, and as guessers they look
// for board words under the clue's link.
import { LINKS, LINK_WORDS, shuffle } from './words.js'
import { clueProblem, internals, other } from './game.js'

/** How long the bot "thinks" before acting, in ms. */
export function botDelay(state, kind) {
  if (kind === 'clue') return 2500 + Math.random() * 3000
  return 1500 + Math.random() * 2000
}

/** The link a clue points to (also accepts simple plurals like OCEANS). */
const linkFor = (clue) => LINKS[clue] || LINKS[clue.replace(/E?S$/, '')] || null

/** A clue from the bot's map: { type: 'clue', clue, count }. */
export function botClue(state, id) {
  const coop = state.mode === 'coop'
  const map = coop ? state.keys[id] : state.key
  const team = state.players[id].team
  const open = (i) => (coop ? state.revealed[i] !== 't' : !state.revealed[i])
  const good = new Set()
  const bad = new Set()
  const meh = new Set()
  state.words.forEach((w, i) => {
    if (!open(i)) return
    const t = map[i]
    if (t === (coop ? 't' : team)) good.add(w)
    else if (t === 'x') bad.add(w)
    else if (!coop && t === other(team)) meh.add(w)
  })

  let best = null
  for (const link of LINK_WORDS) {
    if (clueProblem(link, state.words)) continue
    const words = LINKS[link]
    if (words.some((w) => bad.has(w))) continue
    const hits = words.filter((w) => good.has(w)).length
    if (!hits) continue
    const score = hits - words.filter((w) => meh.has(w)).length * 0.6 + Math.random() * 0.3
    if (!best || score > best.score) best = { link, hits, score }
  }
  if (best) return { type: 'clue', clue: best.link, count: best.hits }

  // Nothing safe: point at one word through any link that mentions it.
  for (const w of shuffle([...good])) {
    const link = LINK_WORDS.find((l) => LINKS[l].includes(w) && !clueProblem(l, state.words))
    if (link) return { type: 'clue', clue: link, count: 1 }
  }
  return { type: 'clue', clue: 'LUCKY', count: 1 }
}

/** The bot's next tap (or ending the turn). */
export function botGuess(state, id) {
  const { turn, words } = state
  const link = linkFor(turn.clue)
  const tappable = words.map((_, i) => i).filter((i) => internals.canReveal(state, id, i))
  const want = turn.count === 0 ? Infinity : turn.count
  if (turn.made >= want) return { type: 'endTurn' }
  const linked = link ? tappable.filter((i) => link.includes(words[i])) : []
  if (linked.length) return { type: 'reveal', i: shuffle(linked)[0] }
  // Doesn't understand the clue (or ran out of matches): one wild guess, then stop.
  if (turn.made === 0 && tappable.length) return { type: 'reveal', i: shuffle(tappable)[0] }
  return { type: 'endTurn' }
}

/** What bots should do right now: [{ id, kind, key }] (key de-duplicates scheduling). */
export function botTodos(state) {
  if (state.phase !== 'play') return []
  const { turn } = state
  const step = `${state.round}-${turn.n}-${turn.stage}-${turn.made}`
  if (turn.stage === 'clue') {
    return state.players[turn.giver]?.bot ? [{ id: turn.giver, kind: 'clue', key: `${step}-${turn.giver}` }] : []
  }
  // Bots only guess when no human on the guessing side is around to do it.
  const guessers = internals.guessersOf(state)
  if (guessers.some((id) => !state.players[id].bot && state.players[id].connected)) return []
  const bot = guessers.find((id) => state.players[id].bot)
  return bot ? [{ id: bot, kind: 'guess', key: `${step}-${bot}` }] : []
}
