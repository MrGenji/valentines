// localStorage utilities for game progress

export const STORAGE_KEYS = {
  WORD_GAME: 'wordGameComplete',
  CONNECTIONS: 'connectionsComplete',
  STRANDS: 'strandsComplete',
  SPELLING_BEE: 'spellingBeeComplete',
} as const

export function getGameProgress() {
  if (typeof window === 'undefined') return {
    wordGame: false,
    connections: false,
    strands: false,
    spellingBee: false,
  }

  return {
    wordGame: localStorage.getItem(STORAGE_KEYS.WORD_GAME) === 'true',
    connections: localStorage.getItem(STORAGE_KEYS.CONNECTIONS) === 'true',
    strands: localStorage.getItem(STORAGE_KEYS.STRANDS) === 'true',
    spellingBee: localStorage.getItem(STORAGE_KEYS.SPELLING_BEE) === 'true',
  }
}

export function setGameComplete(gameKey: keyof typeof STORAGE_KEYS) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEYS[gameKey], 'true')
}

export function isAllGamesComplete(): boolean {
  const progress = getGameProgress()
  return progress.wordGame && progress.connections && progress.strands && progress.spellingBee
}

