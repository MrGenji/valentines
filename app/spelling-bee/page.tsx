'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { setGameComplete } from '@/lib/storage'
import Link from 'next/link'

const CENTER_LETTER = 'I'
const OUTER_LETTERS = ['V', 'E', 'U', 'O', 'Y', 'L']
const PANGRAM = 'ILOVEYOU'
const MIN_WORD_LENGTH = 4

// Valid words that can be formed (bonus words)
const VALID_WORDS = [
  'OLIVE', 'LIVE', 'LIEU', 'VILE', 'EVIL', 'OILY', 'ILOVEYOU'
]

export default function SpellingBee() {
  const [currentWord, setCurrentWord] = useState('')
  const [foundWords, setFoundWords] = useState<string[]>([])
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
    const wordLetters = word.split('')
    const validLetters = new Set(allLetters)
    const invalidLetter = wordLetters.find((l) => !validLetters.has(l))
    if (invalidLetter) {
      setError(`Word contains invalid letter "${invalidLetter}"`)
      return
    }

    // Check if word is valid
    if (VALID_WORDS.includes(word) || word === PANGRAM) {
      // Check if the word is the pangram - if so, game ends
      if (word === PANGRAM) {
        const newFoundWords = [...foundWords, word]
        setFoundWords(newFoundWords)
        setPoints(points + word.length * 2) // Double points for pangram
        setCurrentWord('')
        setError('')
        setGameWon(true)
        setGameComplete('SPELLING_BEE')
        return
      }

      // Bonus word - add points
      const newFoundWords = [...foundWords, word]
      setFoundWords(newFoundWords)
      setPoints(points + word.length)
      setCurrentWord('')
      setError('')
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
  }, [currentWord, foundWords, gameWon, points])

  // Equilateral hexagon clip-path (point-up orientation)
  const hexagonStyle = {
    clipPath: 'polygon(50% 0%, 100% 21.13%, 100% 78.87%, 50% 100%, 0% 78.87%, 0% 21.13%)',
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
            Find the PANGRAM. Must include the center letter and be at least {MIN_WORD_LENGTH} letters.
          </p>
          <p className="text-gray-600">
            But you knew that already 😛💕
          </p>
          <p className="text-lg font-semibold text-pink-600 mt-2">Points: {points}</p>
        </div>

        {/* Hexagonal letter layout */}
        <div className="mb-8 flex justify-center">
          <div className="relative" style={{ width: '240px', height: '240px' }}>
            {/* Outer letters in hexagon pattern */}
            {OUTER_LETTERS.map((letter, idx) => {
              const angle = (idx * 360) / OUTER_LETTERS.length
              const radius = 80 // Reduced radius to bring letters closer
              const x = Math.cos((angle * Math.PI) / 180) * radius
              const y = Math.sin((angle * Math.PI) / 180) * radius

              return (
                <button
                  key={letter}
                  onClick={() => handleLetterClick(letter)}
                  disabled={gameWon}
                  style={{
                    position: 'absolute',
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                    transform: 'translate(-50%, -50%)',
                    width: '56px',
                    height: '56px',
                    ...hexagonStyle,
                  }}
                  className="bg-yellow-400 hover:bg-yellow-300 text-gray-800 font-bold text-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                >
                  {letter}
                </button>
              )
            })}

            {/* Center letter */}
            <button
              onClick={() => handleLetterClick(CENTER_LETTER)}
              disabled={gameWon}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '72px',
                height: '72px',
                ...hexagonStyle,
              }}
              className="bg-pink-500 hover:bg-pink-400 text-white font-bold text-3xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            >
              {CENTER_LETTER}
            </button>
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
                className={`px-3 py-1 rounded-lg font-semibold ${
                  word === PANGRAM
                    ? 'bg-red-500 text-white'
                    : 'bg-pink-200 text-pink-800'
                }`}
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
              <p className="text-lg text-gray-700 mb-4">You found the pangram: {PANGRAM}</p>
              <p className="text-md text-gray-600 mb-4">Final Score: {points} points</p>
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
