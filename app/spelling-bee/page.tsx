'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { setGameComplete } from '@/lib/storage'
import Link from 'next/link'

const CENTER_LETTER = 'I'
const OUTER_LETTERS = ['V', 'E', 'U', 'O', 'Y', 'L']
const TARGET_PHRASE = 'ILOVEYOU'
const MIN_WORD_LENGTH = 4

// Valid words that can be formed (simplified list)
const VALID_WORDS = [
  'LOVE', 'LIVE', 'LIE', 'LIEU', 'LIVE', 'LOVE', 'OVULE', 'VOILE', 'VILE',
  'EVIL', 'OILY', 'LIVE', 'LOVE', 'YULE', 'VOLE', 'LIVE', 'LOVE', 'OVULE',
  'VOILE', 'VILE', 'EVIL', 'OILY', 'LIVE', 'LOVE', 'YULE', 'VOLE',
]

// Map words to letters they reveal (cycling through TARGET_PHRASE)
const wordToLetter: Record<string, string> = {}
let letterIndex = 0
VALID_WORDS.forEach((word) => {
  if (!wordToLetter[word]) {
    wordToLetter[word] = TARGET_PHRASE[letterIndex % TARGET_PHRASE.length]
    letterIndex++
  }
})

export default function SpellingBee() {
  const [currentWord, setCurrentWord] = useState('')
  const [foundWords, setFoundWords] = useState<string[]>([])
  const [collectedLetters, setCollectedLetters] = useState<string[]>([])
  const [error, setError] = useState('')
  const [gameWon, setGameWon] = useState(false)
  const [points, setPoints] = useState(0)

  const allLetters = [CENTER_LETTER, ...OUTER_LETTERS]

  const handleLetterClick = (letter: string) => {
    if (gameWon) return
    setCurrentWord(currentWord + letter)
    setError('')
  }

  const handleBackspace = () => {
    setCurrentWord(currentWord.slice(0, -1))
    setError('')
  }

  const handleEnter = () => {
    const word = currentWord.toUpperCase()
    
    if (word.length < MIN_WORD_LENGTH) {
      setError(`Word must be at least ${MIN_WORD_LENGTH} letters`)
      return
    }

    if (!word.includes(CENTER_LETTER)) {
      setError(`Word must include the center letter "${CENTER_LETTER}"`)
      return
    }

    if (foundWords.includes(word)) {
      setError('Word already found')
      return
    }

    // Check if word uses only valid letters
    const wordLetters = new Set(word.split(''))
    const validLetters = new Set(allLetters)
    const invalidLetter = [...wordLetters].find((l) => !validLetters.has(l))
    if (invalidLetter) {
      setError(`Word contains invalid letter "${invalidLetter}"`)
      return
    }

    // Check if word is valid (simplified - in real game would check dictionary)
    if (VALID_WORDS.includes(word)) {
      const newFoundWords = [...foundWords, word]
      setFoundWords(newFoundWords)
      const revealedLetter = wordToLetter[word] || TARGET_PHRASE[foundWords.length % TARGET_PHRASE.length]
      const newCollectedLetters = [...collectedLetters, revealedLetter]
      setCollectedLetters(newCollectedLetters)
      setPoints(points + word.length)
      setCurrentWord('')
      setError('')

      // Check if phrase is complete
      const phrase = newCollectedLetters.join('')
      if (phrase.length >= TARGET_PHRASE.length) {
        const phraseSoFar = phrase.slice(0, TARGET_PHRASE.length)
        if (phraseSoFar === TARGET_PHRASE) {
          setGameWon(true)
          setGameComplete('SPELLING_BEE')
        }
      }
    } else {
      setError('Not a valid word')
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleEnter()
      } else if (e.key === 'Backspace') {
        handleBackspace()
      } else if (e.key.match(/^[a-z]$/i)) {
        const letter = e.key.toUpperCase()
        if (allLetters.includes(letter)) {
          handleLetterClick(letter)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentWord, foundWords, collectedLetters, gameWon])

  const getCurrentPhrase = () => {
    return collectedLetters.join('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="mb-6 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Spelling Bee</h1>
          <p className="text-gray-600">
            Form words using the letters. Words must include the center letter and be at least {MIN_WORD_LENGTH} letters.
          </p>
          <p className="text-lg font-semibold text-pink-600 mt-2">Points: {points}</p>
        </div>

        <div className="mb-8">
          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Collected Letters:</h3>
            <div className="flex justify-center gap-2 flex-wrap">
              {TARGET_PHRASE.split('').map((letter, idx) => {
                const isCollected = idx < collectedLetters.length && collectedLetters[idx] === letter
                return (
                  <motion.div
                    key={idx}
                    initial={{ scale: 0 }}
                    animate={{ scale: isCollected ? 1 : 0.5 }}
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl font-bold ${
                      isCollected
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {isCollected ? letter : '?'}
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mb-8 flex justify-center">
          <div className="relative">
            {/* Outer letters */}
            <div className="relative w-64 h-64">
              {OUTER_LETTERS.map((letter, idx) => {
                const angle = (idx * 360) / OUTER_LETTERS.length
                const radius = 80
                const x = Math.cos((angle * Math.PI) / 180) * radius
                const y = Math.sin((angle * Math.PI) / 180) * radius

                return (
                  <motion.button
                    key={letter}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleLetterClick(letter)}
                    disabled={gameWon}
                    style={{
                      position: 'absolute',
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="w-14 h-14 rounded-full bg-yellow-400 hover:bg-yellow-500 text-gray-800 font-bold text-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {letter}
                  </motion.button>
                )
              })}

              {/* Center letter */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleLetterClick(CENTER_LETTER)}
                disabled={gameWon}
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-pink-500 hover:bg-pink-600 text-white font-bold text-3xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {CENTER_LETTER}
              </motion.button>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-white rounded-lg p-4 shadow-md mb-4">
            <div className="text-center mb-2">
              <p className="text-2xl font-bold text-gray-800 min-h-[2rem]">
                {currentWord || <span className="text-gray-400">Start typing...</span>}
              </p>
            </div>
            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-500 text-center text-sm mt-2"
              >
                {error}
              </motion.p>
            )}
          </div>

          <div className="flex gap-2 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleEnter}
              disabled={currentWord.length < MIN_WORD_LENGTH || gameWon}
              className={`px-6 py-3 rounded-lg font-semibold ${
                currentWord.length >= MIN_WORD_LENGTH && !gameWon
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Enter
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleBackspace}
              disabled={currentWord.length === 0 || gameWon}
              className={`px-6 py-3 rounded-lg font-semibold ${
                currentWord.length > 0 && !gameWon
                  ? 'bg-gray-500 text-white hover:bg-gray-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              Delete
            </motion.button>
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">Found Words:</h3>
          <div className="flex flex-wrap gap-2">
            {foundWords.map((word, idx) => (
              <motion.span
                key={idx}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-pink-200 text-pink-800 px-3 py-1 rounded-lg font-semibold"
              >
                {word}
              </motion.span>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {gameWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center mb-4"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="text-6xl mb-4"
              >
                💕
              </motion.div>
              <h2 className="text-3xl font-bold text-pink-600 mb-2">Perfect!</h2>
              <p className="text-lg text-gray-700 mb-4">You spelled: {TARGET_PHRASE}</p>
              <Link href="/">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-pink-500 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Continue to Final Puzzle
                </motion.button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

