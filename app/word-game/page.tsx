'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { setGameComplete } from '@/lib/storage'
import Link from 'next/link'

const WORD_LENGTH = 5
const MAX_ATTEMPTS = 6
const TARGET_WORD = 'HEART' // Valentine's Day themed word

type LetterState = 'correct' | 'present' | 'absent' | 'empty'

interface Letter {
  letter: string
  state: LetterState
}

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
]

export default function WordGame() {
  const [guesses, setGuesses] = useState<Letter[][]>(
    Array(MAX_ATTEMPTS).fill(null).map(() =>
      Array(WORD_LENGTH).fill(null).map(() => ({ letter: '', state: 'empty' }))
    )
  )
  const [currentGuess, setCurrentGuess] = useState('')
  const [currentRow, setCurrentRow] = useState(0)
  const [gameWon, setGameWon] = useState(false)
  const [gameLost, setGameLost] = useState(false)
  const [letterStates, setLetterStates] = useState<Record<string, LetterState>>({})
  const router = useRouter()

  const evaluateGuess = useCallback((guess: string): Letter[] => {
    const target = TARGET_WORD.toUpperCase()
    const result: Letter[] = []
    const targetCounts: Record<string, number> = {}
    const guessCounts: Record<string, number> = {}

    // Count letters in target
    for (const letter of target) {
      targetCounts[letter] = (targetCounts[letter] || 0) + 1
    }

    // First pass: mark correct positions
    for (let i = 0; i < guess.length; i++) {
      if (guess[i] === target[i]) {
        result[i] = { letter: guess[i], state: 'correct' }
        guessCounts[guess[i]] = (guessCounts[guess[i]] || 0) + 1
      } else {
        result[i] = { letter: guess[i], state: 'absent' }
      }
    }

    // Second pass: mark present letters
    for (let i = 0; i < guess.length; i++) {
      if (result[i].state === 'correct') continue
      const letter = guess[i]
      const used = guessCounts[letter] || 0
      if (target.includes(letter) && used < targetCounts[letter]) {
        result[i].state = 'present'
        guessCounts[letter] = (guessCounts[letter] || 0) + 1
      }
    }

    return result
  }, [])

  const handleKeyPress = useCallback(
    (key: string) => {
      if (gameWon || gameLost) return

      if (key === 'ENTER') {
        if (currentGuess.length === WORD_LENGTH) {
          const evaluated = evaluateGuess(currentGuess)
          const newGuesses = [...guesses]
          newGuesses[currentRow] = evaluated
          setGuesses(newGuesses)

          // Update letter states for keyboard
          evaluated.forEach(({ letter, state }) => {
            const currentState = letterStates[letter]
            if (!currentState || state === 'correct' || (state === 'present' && currentState === 'absent')) {
              setLetterStates((prev) => ({ ...prev, [letter]: state }))
            }
          })

          if (currentGuess.toUpperCase() === TARGET_WORD) {
            // Make all letters green when correct
            const correctResult = evaluated.map(({ letter }) => ({ letter, state: 'correct' as LetterState }))
            newGuesses[currentRow] = correctResult
            setGuesses(newGuesses)
            setGameWon(true)
            setGameComplete('WORD_GAME')
          } else if (currentRow === MAX_ATTEMPTS - 1) {
            setGameLost(true)
          } else {
            setCurrentRow(currentRow + 1)
            setCurrentGuess('')
          }
        }
      } else if (key === 'BACKSPACE') {
        setCurrentGuess(currentGuess.slice(0, -1))
      } else if (key.length === 1 && /[A-Z]/.test(key)) {
        if (currentGuess.length < WORD_LENGTH) {
          setCurrentGuess(currentGuess + key)
        }
      }
    },
    [currentGuess, currentRow, gameWon, gameLost, guesses, evaluateGuess, letterStates]
  )

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        handleKeyPress('ENTER')
      } else if (e.key === 'Backspace') {
        handleKeyPress('BACKSPACE')
      } else if (e.key.match(/^[a-z]$/i)) {
        handleKeyPress(e.key.toUpperCase())
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyPress])

  // Update current row display
  useEffect(() => {
    const newGuesses = [...guesses]
    newGuesses[currentRow] = currentGuess
      .split('')
      .map((letter) => ({ letter, state: 'empty' as LetterState }))
      .concat(
        Array(WORD_LENGTH - currentGuess.length)
          .fill(null)
          .map(() => ({ letter: '', state: 'empty' as LetterState }))
      )
    setGuesses(newGuesses)
  }, [currentGuess, currentRow, guesses])

  const getKeyColor = (key: string): string => {
    const state = letterStates[key]
    if (state === 'correct') return 'bg-green-500'
    if (state === 'present') return 'bg-yellow-500'
    if (state === 'absent') return 'bg-gray-400'
    return 'bg-gray-200'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="mb-6 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Word Game</h1>
          <p className="text-gray-600">Guess the word in {MAX_ATTEMPTS} tries</p>
        </div>

        <div className="flex flex-col gap-2 mb-8">
          {guesses.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-2 justify-center">
              {row.map((cell, cellIndex) => (
                <motion.div
                  key={cellIndex}
                  initial={false}
                  animate={{
                    scale: cell.state !== 'empty' ? [1, 1.1, 1] : 1,
                    rotateX: cell.state !== 'empty' ? [0, 90, 0] : 0,
                  }}
                  transition={{ duration: 0.3 }}
                  className={`w-14 h-14 md:w-16 md:h-16 border-2 flex items-center justify-center text-2xl font-bold rounded ${
                    cell.state === 'correct'
                      ? 'bg-green-500 border-green-600 text-white'
                      : cell.state === 'present'
                      ? 'bg-yellow-500 border-yellow-600 text-white'
                      : cell.state === 'absent'
                      ? 'bg-gray-400 border-gray-500 text-white'
                      : 'bg-white border-gray-300 text-gray-800'
                  }`}
                >
                  {cell.letter}
                </motion.div>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-2 mb-8">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-1 justify-center flex-wrap">
              {row.map((key) => (
                <motion.button
                  key={key}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleKeyPress(key)}
                  className={`px-3 py-2 md:px-4 md:py-3 rounded font-semibold text-sm md:text-base ${
                    key === 'ENTER' || key === 'BACKSPACE'
                      ? 'bg-gray-300 hover:bg-gray-400 text-gray-800'
                      : getKeyColor(key) + ' text-gray-800'
                  }`}
                >
                  {key === 'BACKSPACE' ? '⌫' : key}
                </motion.button>
              ))}
            </div>
          ))}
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
                🎉
              </motion.div>
              <h2 className="text-3xl font-bold text-green-600 mb-2">Congratulations!</h2>
              <p className="text-lg text-gray-700 mb-4">You found the word!</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => router.push('/')}
                className="bg-pink-500 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Continue to Next Game
              </motion.button>
            </motion.div>
          )}

          {gameLost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center mb-4"
            >
              <p className="text-xl text-gray-700 mb-4">
                The word was: <span className="font-bold">{TARGET_WORD}</span>
              </p>
              <button
                onClick={() => {
                  setGuesses(
                    Array(MAX_ATTEMPTS)
                      .fill(null)
                      .map(() =>
                        Array(WORD_LENGTH)
                          .fill(null)
                          .map(() => ({ letter: '', state: 'empty' }))
                      )
                  )
                  setCurrentGuess('')
                  setCurrentRow(0)
                  setGameWon(false)
                  setGameLost(false)
                  setLetterStates({})
                }}
                className="bg-gray-500 text-white px-6 py-3 rounded-lg font-semibold"
              >
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

