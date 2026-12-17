// Pure game logic for Clue Grid. The host's phone owns the state and runs
// `apply`; each phone only ever receives `viewFor(state, id)`, so nobody sees
// a map they aren't allowed to.
//
// 25 words on a 5x5 grid. A clue giver says one word and a number; their
// teammates tap the words they think it points to.
//
//  - Co-op (2–3 players): everyone has their own secret map (targets, blanks
//    and 2 bombs). Players take turns giving clues; the others guess, judged
//    against the clue giver's map. Find every target on every map before the
//    turns run out. Tapping a bomb on the clue giver's map loses.
//  - Teams (4–8 players): Sun vs Moon. Each team has one clue giver per board
//    who sees the map. First team to find all its words wins; tapping the
//    bomb loses on the spot.

import { pickBoard, shuffle } from './words.js'

export const MAX_PLAYERS = 8
export const GRID = 25
export const TEAMS = {
  a: { name: 'Team Sun', short: 'Sun', emoji: '☀️' },
  b: { name: 'Team Moon', short: 'Moon', emoji: '🌙' },
}
export const other = (t) => (t === 'a' ? 'b' : 'a')

// timer = seconds per clue and per guessing phase (0 = off).
// turns = co-op turns allowed (difficulty).
export const DEFAULT_SETTINGS = { timer: 120, turns: 9 }
export const TIMER_OPTIONS = [0, 60, 120, 180]
export const TURN_OPTIONS = [11, 9, 7]
export const COOP_BOMBS = 2
const BOT_NAMES = ['Robo', 'Beep', 'Chip', 'Byte', 'Sprocket', 'Widget', 'Bolt']

export const settingsOf = (state) => ({ ...DEFAULT_SETTINGS, ...state.settings })
export const modeFor = (playerCount) => (playerCount >= 4 ? 'teams' : 'coop')

/** Uppercase letters only. */
export const normalizeClue = (s) => (s || '').toUpperCase().replace(/[^A-Z]/g, '')

/** Why a clue isn't allowed on this board, or null if it's fine. */
export function clueProblem(word, words) {
  const w = normalizeClue(word)
  if (w.length < 2) return 'Your clue needs at least 2 letters'
  if (w.length > 20) return 'That clue is too long'
  const clash = words.find((b) => b === w || b.includes(w) || w.includes(b))
  if (clash) return `Too close to ${clash}, which is on the board`
  return null
}

// ---------------------------------------------------------------- state

export function initialState(hostName, settings = DEFAULT_SETTINGS) {
  return {
    phase: 'lobby',
    round: 0,
    settings: { ...DEFAULT_SETTINGS, ...settings },
    order: ['host'],
    players: { host: { name: hostName || 'Host', connected: true, team: 'a', wins: 0 } },
    tally: { a: 0, b: 0, wins: 0, losses: 0 },
    ready: {},
  }
}

const ids = (state) => state.order.filter((id) => state.players[id])
const isBot = (state, id) => !!state.players[id]?.bot
const connected = (state, id) => !!state.players[id]?.connected
const teamOf = (state, id) => state.players[id]?.team
const membersOf = (state, team) => ids(state).filter((id) => teamOf(state, id) === team)

/** The team with fewer players (new players join it). */
function smallerTeam(state) {
  return membersOf(state, 'a').length <= membersOf(state, 'b').length ? 'a' : 'b'
}

export function canStart(state) {
  const n = ids(state).length
  if (n < 2) return { ok: false, reason: 'Needs at least 2 players' }
  if (modeFor(n) === 'teams') {
    for (const t of ['a', 'b']) {
      if (membersOf(state, t).length < 2) return { ok: false, reason: `${TEAMS[t].name} needs at least 2 players` }
    }
  }
  return { ok: true }
}

const newDeadline = (state) => {
  const t = settingsOf(state).timer
  return t ? Date.now() + t * 1000 : null
}

/** Co-op maps: each player gets targets (some shared with others), 2 bombs, the rest blank. */
function coopKeys(players) {
  const perKey = players.length === 2 ? 8 : 6
  const shared = players.length === 2 ? 3 : 2
  const union = new Set()
  const keys = {}
  players.forEach((id, n) => {
    const fromUnion = n === 0 ? [] : shuffle([...union]).slice(0, shared)
    const fresh = shuffle([...Array(GRID).keys()].filter((i) => !union.has(i))).slice(0, perKey - fromUnion.length)
    const targets = new Set([...fromUnion, ...fresh])
    targets.forEach((i) => union.add(i))
    const key = Array(GRID).fill('n')
    targets.forEach((i) => (key[i] = 't'))
    shuffle([...Array(GRID).keys()].filter((i) => !targets.has(i)))
      .slice(0, COOP_BOMBS)
      .forEach((i) => (key[i] = 'x'))
    keys[id] = key
  })
  return keys
}

/** Teams map: starting team 9 words, the other 8, 7 blanks, 1 bomb. */
function teamsKey(starter) {
  const types = [...Array(9).fill(starter), ...Array(8).fill(other(starter)), ...Array(7).fill('n'), 'x']
  return shuffle(types)
}

function startRound(state) {
  const round = state.round + 1
  const players = ids(state)
  const mode = state.mode
  const base = {
    ...state,
    round,
    phase: 'play',
    words: pickBoard(GRID),
    revealed: Array(GRID).fill(null), // teams: 'a' | 'b' | 'n' | 'x'; co-op: 't' | 'x'
    blanks: Array.from({ length: GRID }, () => []), // co-op: clue givers whose map says blank here
    picks: {}, // id -> tile index a guesser is pointing at
    log: [], // [{ giver, team, clue, count, results: [{ i, type }] }]
    result: null,
    ready: {},
  }
  if (mode === 'coop') {
    const keys = coopKeys(players)
    const turn = newTurn({ ...base, keys }, 0, null)
    return { ...base, keys, turnsLeft: settingsOf(state).turns, turn, deadline: newDeadline(state) }
  }
  const starter = round % 2 === 1 ? 'a' : 'b'
  // Clue givers rotate through each team, one per board.
  const givers = {}
  for (const t of ['a', 'b']) {
    const m = membersOf(state, t)
    givers[t] = m[(round - 1) % m.length]
  }
  const next = { ...base, key: teamsKey(starter), givers, starter }
  return { ...next, turn: newTurn(next, 0, starter), deadline: newDeadline(state) }
}

/** Co-op players with a map, in turn order. */
const coopGivers = (state) => ids(state).filter((id) => state.keys?.[id])

function newTurn(state, n, team) {
  if (state.mode === 'coop') {
    // Next clue giver in rotation who is still here (falls back to anyone with a map).
    const g = coopGivers(state)
    let giver = g[n % g.length]
    for (let k = 0; k < g.length; k++) {
      const cand = g[(n + k) % g.length]
      if (connected(state, cand)) {
        giver = cand
        break
      }
    }
    return { n, giver, team: null, stage: 'clue', clue: null, count: null, made: 0 }
  }
  return { n, giver: state.givers[team], team, stage: 'clue', clue: null, count: null, made: 0 }
}

/** Who may tap words this turn. */
function guessersOf(state) {
  const t = state.turn
  if (!t) return []
  if (state.mode === 'coop') return ids(state).filter((id) => id !== t.giver)
  return membersOf(state, t.team).filter((id) => id !== t.giver)
}

const guessLimit = (count) => (count === 0 ? Infinity : count + 1)

/** The clue giver's map entry for a tile (co-op), or the shared key (teams). */
const typeAt = (state, i) => (state.mode === 'coop' ? state.keys[state.turn.giver][i] : state.key[i])

/** Co-op: targets on anyone's map that haven't been found yet. */
function coopRemaining(state) {
  let n = 0
  for (let i = 0; i < GRID; i++) {
    if (state.revealed[i] === 't') continue
    if (Object.values(state.keys).some((k) => k[i] === 't')) n++
  }
  return n
}

const teamRemaining = (state, team) =>
  state.key.filter((t, i) => t === team && state.revealed[i] !== team).length

function finish(state, result) {
  const players = Object.fromEntries(Object.entries(state.players).map(([id, p]) => [id, { ...p }]))
  const tally = { ...state.tally }
  if (state.mode === 'coop') {
    if (result.winner === 'coop') {
      tally.wins += 1
      for (const id of ids(state)) players[id].wins = (players[id].wins || 0) + 1
    } else tally.losses += 1
  } else {
    tally[result.winner] += 1
    for (const id of membersOf(state, result.winner)) players[id].wins = (players[id].wins || 0) + 1
  }
  return { ...state, players, tally, phase: 'result', result, deadline: null, picks: {}, ready: {} }
}

/** End the current turn and hand over to the next one (or end the game). */
function endTurn(state) {
  const base = { ...state, picks: {} }
  if (state.mode === 'coop') {
    const turnsLeft = state.turnsLeft - 1
    if (turnsLeft <= 0) return finish({ ...base, turnsLeft: 0 }, { winner: null, reason: 'turns' })
    const n = state.turn.n + 1
    return { ...base, turnsLeft, turn: newTurn(base, n, null), deadline: newDeadline(state) }
  }
  const team = other(state.turn.team)
  return { ...base, turn: newTurn(base, state.turn.n + 1, team), deadline: newDeadline(state) }
}

function reveal(state, who, i) {
  const t = state.turn
  const type = typeAt(state, i)
  const revealed = [...state.revealed]
  const blanks = [...state.blanks]
  const log = [...state.log]
  const entry = { ...log[log.length - 1] }
  entry.results = [...entry.results, { i, type, by: who }]
  log[log.length - 1] = entry
  let next = { ...state, picks: {}, log, turn: { ...t, made: t.made + 1 } }

  if (state.mode === 'coop') {
    if (type === 'x') {
      revealed[i] = 'x'
      return finish({ ...next, revealed }, { winner: null, reason: 'bomb', by: who, giver: t.giver, tile: i })
    }
    if (type === 't') {
      revealed[i] = 't'
      next = { ...next, revealed }
      if (coopRemaining(next) === 0) return finish(next, { winner: 'coop', reason: 'cleared' })
      return next.turn.made >= guessLimit(t.count) ? endTurn(next) : next
    }
    blanks[i] = [...blanks[i], t.giver]
    return endTurn({ ...next, blanks })
  }

  revealed[i] = type
  next = { ...next, revealed }
  if (type === 'x') return finish(next, { winner: other(t.team), reason: 'bomb', by: who, tile: i })
  for (const team of [t.team, other(t.team)]) {
    if (teamRemaining(next, team) === 0) return finish(next, { winner: team, reason: 'cleared' })
  }
  if (type !== t.team) return endTurn(next)
  return next.turn.made >= guessLimit(t.count) ? endTurn(next) : next
}

/** Can `who` tap tile i right now? */
function canReveal(state, who, i) {
  if (state.phase !== 'play' || state.turn.stage !== 'guess') return false
  if (!guessersOf(state).includes(who)) return false
  if (!Number.isInteger(i) || i < 0 || i >= GRID || state.revealed[i]) return false
  if (state.mode === 'coop' && state.blanks[i].includes(state.turn.giver)) return false
  return true
}

/** Everyone who must tap "ready" has (bots and disconnected players don't hold things up). */
const allReady = (state, ready) => ids(state).every((id) => ready[id] || isBot(state, id) || !connected(state, id))

// ---------------------------------------------------------------- actions

/** Apply an action from player `who`. Invalid actions are ignored. */
export function apply(state, who, action) {
  switch (action.type) {
    case 'join': {
      const existing = state.players[who]
      if (!existing && ids(state).length >= MAX_PLAYERS) return state
      const name = (action.name || 'Player').trim().slice(0, 16) || 'Player'
      return {
        ...state,
        order: existing ? state.order : [...state.order, who],
        players: {
          ...state.players,
          [who]: { wins: 0, team: smallerTeam(state), ...existing, name, connected: true },
        },
      }
    }
    case 'presence': {
      const p = state.players[action.id]
      if (!p || p.bot || action.id === 'host') return state
      const next = { ...state, players: { ...state.players, [action.id]: { ...p, connected: action.connected } } }
      // A co-op clue giver who drops out: skip to the next player (doesn't use up a turn).
      if (
        next.phase === 'play' &&
        !action.connected &&
        next.mode === 'coop' &&
        next.turn.giver === action.id &&
        next.turn.stage === 'clue'
      ) {
        return { ...next, turn: newTurn(next, next.turn.n + 1, null), deadline: newDeadline(next) }
      }
      // A teams clue giver who drops out: a teammate who's still here takes over the map.
      if (next.phase === 'play' && !action.connected && next.mode === 'teams') {
        const team = p.team
        if (next.givers[team] === action.id) {
          const sub = membersOf(next, team).find((id) => id !== action.id && connected(next, id))
          if (sub) {
            const givers = { ...next.givers, [team]: sub }
            const turn = next.turn.team === team ? { ...next.turn, giver: sub } : next.turn
            return { ...next, givers, turn }
          }
        }
      }
      return next
    }
    case 'addBot': {
      if (who !== 'host' || state.phase !== 'lobby' || ids(state).length >= MAX_PLAYERS) return state
      let n = 1
      while (state.players[`bot-${n}`]) n++
      const id = `bot-${n}`
      const name = `${BOT_NAMES[(n - 1) % BOT_NAMES.length]} 🤖`
      return {
        ...state,
        order: [...state.order, id],
        players: { ...state.players, [id]: { name, connected: true, bot: true, team: smallerTeam(state), wins: 0 } },
      }
    }
    case 'removePlayer': {
      if (who !== 'host' || state.phase !== 'lobby' || action.id === 'host' || !state.players[action.id]) return state
      const players = { ...state.players }
      delete players[action.id]
      return { ...state, players, order: state.order.filter((id) => id !== action.id) }
    }
    case 'setTeam': {
      // Host moves a player to the other team (lobby only).
      const p = state.players[action.id]
      if (who !== 'host' || state.phase !== 'lobby' || !p || !TEAMS[action.team]) return state
      return { ...state, players: { ...state.players, [action.id]: { ...p, team: action.team } } }
    }
    case 'shuffleTeams': {
      if (who !== 'host' || state.phase !== 'lobby') return state
      const players = { ...state.players }
      shuffle(ids(state)).forEach((id, i) => (players[id] = { ...players[id], team: i % 2 ? 'b' : 'a' }))
      return { ...state, players }
    }
    case 'settings': {
      if (who !== 'host' || state.phase !== 'lobby') return state
      const s = { ...settingsOf(state) }
      if (TIMER_OPTIONS.includes(action.timer)) s.timer = action.timer
      if (TURN_OPTIONS.includes(action.turns)) s.turns = action.turns
      return { ...state, settings: s }
    }
    case 'start': {
      if (who !== 'host' || state.phase !== 'lobby' || !canStart(state).ok) return state
      const mode = modeFor(ids(state).length)
      const players = Object.fromEntries(Object.entries(state.players).map(([id, p]) => [id, { ...p, wins: 0 }]))
      return startRound({ ...state, mode, players, round: 0, tally: { a: 0, b: 0, wins: 0, losses: 0 } })
    }
    case 'clue': {
      if (state.phase !== 'play' || state.turn.stage !== 'clue' || state.turn.giver !== who) return state
      const clue = normalizeClue(action.clue)
      const count = Number(action.count)
      if (clueProblem(clue, state.words) || !Number.isInteger(count) || count < 0 || count > 9) return state
      return {
        ...state,
        turn: { ...state.turn, stage: 'guess', clue, count, made: 0 },
        log: [...state.log, { giver: who, team: state.turn.team, clue, count, results: [] }],
        deadline: newDeadline(state),
      }
    }
    case 'pick': {
      // Point at a word so teammates can see what you're thinking (null to clear).
      if (state.phase !== 'play' || state.turn.stage !== 'guess' || !guessersOf(state).includes(who)) return state
      const picks = { ...state.picks }
      if (action.i == null || state.picks[who] === action.i) delete picks[who]
      else if (canReveal(state, who, action.i)) picks[who] = action.i
      else return state
      return { ...state, picks }
    }
    case 'reveal': {
      if (!canReveal(state, who, action.i)) return state
      return reveal(state, who, action.i)
    }
    case 'endTurn': {
      // Guessers stop after at least one guess.
      if (state.phase !== 'play' || state.turn.stage !== 'guess' || state.turn.made < 1) return state
      if (!guessersOf(state).includes(who)) return state
      return endTurn(state)
    }
    case 'tick': {
      // Host's clock passed the deadline: the turn is over (a missing clue uses up the turn).
      if (state.phase !== 'play' || !state.deadline || Date.now() < state.deadline) return state
      return endTurn(state)
    }
    case 'ready': {
      if (state.phase !== 'result') return state
      const ready = { ...state.ready, [who]: true }
      if (!allReady(state, ready)) return { ...state, ready }
      return startRound({ ...state, ready: {} })
    }
    case 'toLobby': {
      if (who !== 'host' || state.phase !== 'result') return state
      return { ...state, phase: 'lobby', round: 0, ready: {}, result: null, turn: null, deadline: null }
    }
    default:
      return state
  }
}

// ---------------------------------------------------------------- views

/** Which map (if any) this player may see. */
function myKey(state, me) {
  if (state.phase === 'lobby' || !state.words) return null
  if (state.mode === 'coop') return state.keys[me] || null
  if (state.phase === 'result') return state.key
  return state.givers[teamOf(state, me)] === me ? state.key : null
}

/** What a single player is allowed to see. */
export function viewFor(state, me) {
  const settings = settingsOf(state)
  const name = (id) => state.players[id]?.name
  const inGame = state.phase === 'play' || state.phase === 'result'
  const turn = state.turn
  const guessers = inGame ? guessersOf(state) : []
  const key = myKey(state, me)
  const over = state.phase === 'result'
  const mode = inGame ? state.mode : modeFor(ids(state).length)

  const tiles = inGame
    ? state.words.map((word, i) => {
        let shown = state.revealed[i]
        // At the end of co-op, show what every map had here.
        if (over && !shown && mode === 'coop') {
          const all = Object.values(state.keys).map((k) => k[i])
          shown = all.includes('t') ? 'missed' : all.includes('x') ? 'xhidden' : null
        }
        if (over && !shown && mode === 'teams') shown = `${state.key[i]}hidden`
        return {
          i,
          word,
          revealed: shown,
          mine: key ? key[i] : null,
          blankBy: mode === 'coop' ? state.blanks[i].map((id) => ({ id, name: name(id), isMe: id === me })) : [],
          // Already known blank on the current clue giver's map (co-op): can't be tapped this turn.
          blocked: mode === 'coop' && state.phase === 'play' && state.blanks[i].includes(turn.giver),
          picks: Object.entries(state.picks || {})
            .filter(([, p]) => p === i)
            .map(([id]) => ({ id, name: name(id), isMe: id === me })),
        }
      })
    : null

  return {
    phase: state.phase,
    round: state.round,
    mode,
    settings,
    myId: me,
    isHost: me === 'host',
    start: me === 'host' && state.phase === 'lobby' ? canStart(state) : null,
    me: state.players[me],
    myTeam: teamOf(state, me),
    players: ids(state).map((id) => ({
      id,
      name: name(id),
      team: teamOf(state, id),
      wins: state.players[id].wins || 0,
      connected: connected(state, id),
      bot: isBot(state, id),
      isMe: id === me,
      isGiver: inGame && mode === 'teams' ? state.givers[teamOf(state, id)] === id : false,
      ready: !!state.ready[id] || isBot(state, id),
    })),
    tiles,
    iSeeMap: !!key,
    turn:
      state.phase === 'play'
        ? {
            n: turn.n,
            team: turn.team,
            giver: turn.giver,
            giverName: name(turn.giver),
            stage: turn.stage,
            clue: turn.clue,
            count: turn.count,
            made: turn.made,
            left: turn.stage === 'guess' ? guessLimit(turn.count) - turn.made : null,
            iGive: turn.giver === me,
            iGuess: guessers.includes(me),
          }
        : null,
    myPick: state.picks?.[me] ?? null,
    turnsLeft: mode === 'coop' && inGame ? state.turnsLeft : null,
    remaining: inGame
      ? mode === 'coop'
        ? { coop: coopRemaining(state) }
        : { a: teamRemaining(state, 'a'), b: teamRemaining(state, 'b') }
      : null,
    log: inGame ? state.log.map((l) => ({ ...l, giverName: name(l.giver), results: l.results.map((r) => ({ ...r, word: state.words[r.i] })) })) : [],
    result: state.result
      ? {
          ...state.result,
          byName: name(state.result.by),
          giverName: name(state.result.giver),
          iWon:
            state.result.winner === 'coop' || (state.result.winner && state.result.winner === teamOf(state, me)),
        }
      : null,
    tally: state.tally,
    meReady: !!state.ready[me],
    deadline: state.phase === 'play' ? state.deadline : null,
    hostNow: Date.now(), // lets guests convert the host's deadline to their own clock
  }
}

// Exposed for the bot, which plays inside the host's phone.
export const internals = { guessersOf, canReveal, typeAt, ids, coopRemaining }
