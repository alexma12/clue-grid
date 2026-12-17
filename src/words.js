// Board words, grouped under "link" words. A link is a clue that connects
// several board words; bots give links as clues and understand them as
// guessers. Humans can clue anything. Words can sit under several links.
// No link word is ever a board word.

export const LINKS = {
  OCEAN: ['WHALE', 'SHARK', 'WAVE', 'SHIP', 'ANCHOR', 'PEARL', 'CORAL', 'ISLAND', 'CRAB', 'TIDE', 'PIRATE', 'SAILOR', 'SALT', 'BEACH'],
  SPACE: ['STAR', 'MOON', 'ROCKET', 'PLANET', 'ALIEN', 'COMET', 'SATURN', 'ASTRONAUT', 'ORBIT', 'MARS', 'SUN', 'TELESCOPE'],
  KITCHEN: ['KNIFE', 'OVEN', 'FORK', 'SPOON', 'PAN', 'KETTLE', 'FRIDGE', 'PLATE', 'CHEF', 'TOAST', 'SALT', 'PEPPER'],
  FARM: ['COW', 'PIG', 'HORSE', 'TRACTOR', 'BARN', 'CHICKEN', 'EGG', 'SHEEP', 'CORN', 'FENCE', 'MILK', 'GOAT'],
  WINTER: ['SNOW', 'ICE', 'SCARF', 'SKI', 'PENGUIN', 'BOOT', 'GLOVE', 'SLED', 'FROST', 'COCOA'],
  JUNGLE: ['TIGER', 'MONKEY', 'SNAKE', 'PARROT', 'VINE', 'GORILLA', 'JAGUAR', 'RIVER', 'BANANA', 'TREE'],
  CASTLE: ['KING', 'QUEEN', 'KNIGHT', 'DRAGON', 'TOWER', 'CROWN', 'SWORD', 'PRINCE', 'WALL', 'BRIDGE', 'MOAT'],
  MUSIC: ['DRUM', 'PIANO', 'GUITAR', 'BAND', 'NOTE', 'ROCK', 'CONCERT', 'SINGER', 'VIOLIN', 'RECORD', 'TRUMPET'],
  SPORTS: ['BALL', 'GOAL', 'BAT', 'NET', 'TEAM', 'COACH', 'MEDAL', 'TROPHY', 'RACKET', 'GLOVE', 'PITCH', 'COURT'],
  SCHOOL: ['TEACHER', 'PENCIL', 'BOOK', 'DESK', 'CLASS', 'TEST', 'PAPER', 'RULER', 'BUS', 'LUNCH', 'BELL'],
  MONEY: ['BANK', 'COIN', 'GOLD', 'WALLET', 'CASH', 'CHECK', 'CARD', 'SAFE', 'DIAMOND', 'THIEF'],
  HOSPITAL: ['DOCTOR', 'NURSE', 'BED', 'PILL', 'HEART', 'BONE', 'NEEDLE', 'BLOOD', 'CAST'],
  TRAVEL: ['PLANE', 'TRAIN', 'HOTEL', 'MAP', 'SUITCASE', 'PASSPORT', 'TICKET', 'BEACH', 'CAR', 'BUS', 'CAMERA'],
  GARDEN: ['FLOWER', 'ROSE', 'SEED', 'TREE', 'WORM', 'BEE', 'FENCE', 'HOSE', 'LEAF', 'ROOT', 'SPADE'],
  NIGHT: ['MOON', 'STAR', 'OWL', 'BAT', 'DREAM', 'BED', 'CANDLE', 'GHOST', 'VAMPIRE', 'CLOCK'],
  HALLOWEEN: ['GHOST', 'WITCH', 'PUMPKIN', 'VAMPIRE', 'CANDY', 'MASK', 'SPIDER', 'BAT', 'SKULL', 'BROOM'],
  COMPUTER: ['MOUSE', 'SCREEN', 'KEY', 'VIRUS', 'ROBOT', 'WEB', 'CHIP', 'CLOUD', 'BUG', 'CODE', 'MAIL'],
  WEATHER: ['RAIN', 'STORM', 'CLOUD', 'WIND', 'SUN', 'SNOW', 'THUNDER', 'RAINBOW', 'FOG', 'LIGHTNING'],
  INSECT: ['BEE', 'ANT', 'SPIDER', 'BUG', 'FLY', 'BUTTERFLY', 'WORM', 'MOTH', 'WEB', 'HIVE'],
  PARTY: ['CAKE', 'BALLOON', 'DANCE', 'GIFT', 'CANDLE', 'PIZZA', 'MASK', 'DRINK', 'CROWN', 'BAND'],
  CIRCUS: ['CLOWN', 'LION', 'TENT', 'ELEPHANT', 'RING', 'JUGGLER', 'MAGIC', 'HORSE', 'TICKET'],
  WEDDING: ['RING', 'CAKE', 'DRESS', 'BRIDE', 'ROSE', 'CHURCH', 'DANCE', 'KISS', 'GIFT', 'VEIL'],
  MOVIE: ['STAR', 'SCREEN', 'TICKET', 'CAMERA', 'POPCORN', 'HERO', 'VILLAIN', 'SCRIPT', 'ACTOR'],
  FAIRYTALE: ['DRAGON', 'PRINCE', 'QUEEN', 'WITCH', 'GIANT', 'FROG', 'MIRROR', 'APPLE', 'WOLF', 'BEAN', 'SLIPPER'],
  FRUIT: ['APPLE', 'BANANA', 'ORANGE', 'LEMON', 'CHERRY', 'GRAPE', 'MANGO', 'PEACH', 'PEAR'],
  COLOR: ['GOLD', 'ORANGE', 'ROSE', 'PEACH', 'LIME', 'OLIVE', 'SILVER', 'NAVY', 'CHERRY'],
  ARMY: ['TANK', 'SOLDIER', 'GENERAL', 'BOOT', 'CAMP', 'MEDAL', 'NAVY', 'PLANE', 'HELMET', 'MARCH'],
  TOOLS: ['HAMMER', 'SAW', 'DRILL', 'NAIL', 'SCREW', 'WRENCH', 'SPADE', 'RULER', 'TAPE', 'AXE'],
  BIRD: ['OWL', 'EAGLE', 'PARROT', 'PENGUIN', 'CHICKEN', 'DUCK', 'SWAN', 'ROBIN', 'CROW', 'FEATHER', 'NEST', 'EGG', 'WING'],
  WATER: ['RIVER', 'RAIN', 'ICE', 'WAVE', 'POOL', 'FISH', 'BOAT', 'BRIDGE', 'HOSE', 'DUCK', 'SWAN'],
  FIRE: ['CANDLE', 'DRAGON', 'SMOKE', 'MATCH', 'OVEN', 'CAMP', 'TORCH', 'ASH', 'VOLCANO', 'SUN'],
  POLICE: ['BADGE', 'THIEF', 'JAIL', 'SIREN', 'DOG', 'CHASE', 'KEY', 'LOCK', 'DETECTIVE', 'CAR'],
  PET: ['DOG', 'CAT', 'FISH', 'HAMSTER', 'BONE', 'MOUSE', 'PARROT', 'RABBIT', 'COLLAR'],
  DESERT: ['CAMEL', 'SAND', 'CACTUS', 'SUN', 'SNAKE', 'PYRAMID', 'OASIS', 'SCORPION', 'DUNE'],
  MOUNTAIN: ['SNOW', 'SKI', 'PEAK', 'ROCK', 'CAVE', 'GOAT', 'EAGLE', 'BEAR', 'VOLCANO'],
  ROYAL: ['KING', 'QUEEN', 'CROWN', 'PRINCE', 'THRONE', 'PALACE', 'DIAMOND', 'GOLD'],
  GAME: ['CARD', 'DICE', 'CHESS', 'BALL', 'KING', 'QUEEN', 'KNIGHT', 'BOARD', 'TEAM', 'MATCH'],
}

export const ALL_WORDS = [...new Set(Object.values(LINKS).flat())]
export const LINK_WORDS = Object.keys(LINKS)

const shuffle = (a) => {
  const arr = [...a]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

/**
 * 25 words for a new board. Drawn mostly from a handful of links so there
 * are good clues to find, topped up from everything else.
 */
export function pickBoard(count = 25) {
  const picked = new Set()
  for (const link of shuffle(LINK_WORDS).slice(0, 9)) {
    for (const w of shuffle(LINKS[link]).slice(0, 4)) {
      if (picked.size < count - 4) picked.add(w)
    }
  }
  for (const w of shuffle(ALL_WORDS)) {
    if (picked.size >= count) break
    picked.add(w)
  }
  return shuffle([...picked])
}

export { shuffle }
