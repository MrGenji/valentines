'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { setGameComplete } from '@/lib/storage'
import Link from 'next/link'

const GROUPS = [
  {
    words: ['VOID', 'REGIME', 'AUGUST', 'MONDAY'],
    color: 'bg-yellow-400',
    borderColor: 'border-yellow-500',
    name: 'Mispronounced Words',
  },
  {
    words: ['BEAR', 'MONKEY', 'DRAGON', 'CAT'],
    color: 'bg-green-400',
    borderColor: 'border-green-500',
    name: 'Your Children',
  },
  {
    words: ['CARHARTT', 'MATCH', 'HEART', 'SEX'],
    color: 'bg-pink-400',
    borderColor: 'border-pink-500',
    name: 'Things (I Wanna See) On Fire',
  },
  {
    words: ['READ', 'FUCK', 'CUDDLE', 'LAUGH'],
    color: 'bg-blue-400',
    borderColor: 'border-blue-500',
    name: 'Activities We Yes We Like',
  },
]

const ALL_WORDS = GROUPS.flatMap((group) => group.words)

// Shuffle function to ensure words are scrambled
const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

const MAX_MISTAKES = 4

export default function Connections() {
  const [selectedWords, setSelectedWords] = useState<string[]>([])
  const [solvedGroups, setSolvedGroups] = useState<number[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [gameWon, setGameWon] = useState(false)
  const [gameLost, setGameLost] = useState(false)
  const [wordStates, setWordStates] = useState<Record<string, string>>({})
  const [shakeWords, setShakeWords] = useState<string[]>([])
  const [shuffledWords] = useState<string[]>(() => shuffleArray(ALL_WORDS))

  // Organize words for display: solved groups in rows, then unsolved words in original shuffled order
  const getDisplayOrder = (): string[] => {
    const displayOrder: string[] = []
    
    // Get all solved words
    const solvedWords = new Set(
      solvedGroups.flatMap((idx) => GROUPS[idx].words)
    )
    
    // Add solved groups first (each group in a row)
    solvedGroups.forEach((groupIndex) => {
      const group = GROUPS[groupIndex]
      displayOrder.push(...group.words)
    })
    
    // Add unsolved words in their original shuffled order
    const unsolvedWords = shuffledWords.filter((word) => !solvedWords.has(word))
    displayOrder.push(...unsolvedWords)
    
    return displayOrder
  }

  const checkGroup = (words: string[]) => {
    for (let i = 0; i < GROUPS.length; i++) {
      const group = GROUPS[i]
      if (solvedGroups.includes(i)) continue

      const groupSet = new Set(group.words)
      const selectedSet = new Set(words)
      if (groupSet.size === selectedSet.size && [...groupSet].every((w) => selectedSet.has(w))) {
        return i
      }
    }
    return -1
  }

  const handleWordClick = (word: string) => {
    if (gameWon || gameLost) return
    if (wordStates[word]) return // Already solved

    if (selectedWords.includes(word)) {
      setSelectedWords(selectedWords.filter((w) => w !== word))
    } else if (selectedWords.length < 4) {
      setSelectedWords([...selectedWords, word])
    }
  }

  const handleSubmit = () => {
    if (selectedWords.length !== 4) return

    const groupIndex = checkGroup(selectedWords)
    if (groupIndex !== -1) {
      // Correct group
      setSolvedGroups([...solvedGroups, groupIndex])
      selectedWords.forEach((word) => {
        setWordStates((prev) => ({
          ...prev,
          [word]: GROUPS[groupIndex].color,
        }))
      })
      setSelectedWords([])

      if (solvedGroups.length + 1 === GROUPS.length) {
        setGameWon(true)
        setGameComplete('CONNECTIONS')
      }
    } else {
      // Incorrect guess
      const newMistakes = mistakes + 1
      setMistakes(newMistakes)
      setShakeWords([...selectedWords])
      setTimeout(() => setShakeWords([]), 500)

      if (newMistakes >= MAX_MISTAKES) {
        setGameLost(true)
      } else {
        setSelectedWords([])
      }
    }
  }

  const handleDeselectAll = () => {
    setSelectedWords([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        <div className="mb-6 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Connections</h1>
          <p className="text-gray-600">Find groups of four words that share a common theme</p>
          <div className="mt-4 flex gap-2 justify-center">
            {Array(MAX_MISTAKES)
              .fill(0)
              .map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i < mistakes ? 'bg-red-500' : 'bg-gray-300'
                  }`}
                />
              ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3 mb-6">
          {getDisplayOrder().map((word, index) => {
            const isSelected = selectedWords.includes(word)
            const isSolved = !!wordStates[word]
            const shouldShake = shakeWords.includes(word)
            const solvedGroup = GROUPS.find((g) => g.words.includes(word) && solvedGroups.includes(GROUPS.indexOf(g)))

            return (
              <motion.button
                key={word}
                layout
                initial={false}
                onClick={() => handleWordClick(word)}
                disabled={isSolved || gameWon || gameLost}
                animate={shouldShake ? { x: [0, -10, 10, -10, 10, 0] } : {}}
                transition={{ 
                  layout: { duration: 0.5, ease: 'easeInOut' },
                  shake: { duration: 0.5 }
                }}
                className={`p-4 rounded-lg font-semibold text-sm md:text-base border-2 transition-all ${
                  isSolved && solvedGroup
                    ? `${solvedGroup.color} ${solvedGroup.borderColor} text-white`
                    : isSelected
                    ? 'bg-pink-200 border-pink-400 text-gray-800'
                    : 'bg-white border-gray-300 text-gray-800 hover:border-pink-300'
                } ${isSolved ? 'cursor-default' : 'cursor-pointer'}`}
              >
                {word}
              </motion.button>
            )
          })}
        </div>

        <div className="flex gap-4 justify-center mb-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            disabled={selectedWords.length !== 4 || gameWon || gameLost}
            className={`px-6 py-3 rounded-lg font-semibold ${
              selectedWords.length === 4 && !gameWon && !gameLost
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Submit
          </motion.button>
          {selectedWords.length > 0 && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleDeselectAll}
              className="px-6 py-3 rounded-lg font-semibold bg-gray-300 text-gray-700 hover:bg-gray-400"
            >
              Clear
            </motion.button>
          )}
        </div>

        {solvedGroups.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2 text-gray-700">Found Groups:</h3>
            <div className="flex flex-wrap gap-2">
              {solvedGroups.map((groupIndex) => {
                const group = GROUPS[groupIndex]
                return (
                  <div
                    key={groupIndex}
                    className={`${group.color} ${group.borderColor} border-2 px-4 py-2 rounded-lg text-white font-semibold`}
                  >
                    {group.name}
                  </div>
                )
              })}
            </div>
          </div>
        )}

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
              <h2 className="text-3xl font-bold text-green-600 mb-2">Perfect!</h2>
              <p className="text-lg text-gray-700 mb-4">You found all the connections!</p>
              <Link href="/">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-pink-500 text-white px-6 py-3 rounded-lg font-semibold"
                >
                  Continue to Next Game
                </motion.button>
              </Link>
            </motion.div>
          )}

          {gameLost && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center mb-4"
            >
              <p className="text-xl text-gray-700 mb-4">Too many mistakes. Try again!</p>
              <button
                onClick={() => {
                  setSelectedWords([])
                  setSolvedGroups([])
                  setMistakes(0)
                  setGameWon(false)
                  setGameLost(false)
                  setWordStates({})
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

