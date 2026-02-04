'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { isAllGamesComplete } from '@/lib/storage'
import Link from 'next/link'

// Mini Crossword puzzle - "will you be my valentine"
// Each word is one line in the crossword
const WORDS = ['WILL', 'YOU', 'BE', 'MY', 'VALENTINE']
const GRID_SIZE = { rows: 5, cols: 9 }

// Define positions for each word (horizontal layout, one per row)
const WORD_POSITIONS = [
  { word: 'WILL', row: 0, startCol: 0 },
  { word: 'YOU', row: 1, startCol: 0 },
  { word: 'BE', row: 2, startCol: 0 },
  { word: 'MY', row: 3, startCol: 0 },
  { word: 'VALENTINE', row: 4, startCol: 0 },
]

export default function FinalPage() {
  const [answers, setAnswers] = useState<string[]>(Array(WORDS.length).fill(''))
  const [gameWon, setGameWon] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!isAllGamesComplete()) {
        router.push('/')
      } else {
        setIsLoading(false)
      }
    }
  }, [router])

  const handleInputChange = (index: number, value: string) => {
    const newAnswers = [...answers]
    newAnswers[index] = value.toUpperCase().slice(0, WORDS[index].length)
    setAnswers(newAnswers)

    // Check if all words are correct
    if (newAnswers.every((ans, idx) => ans === WORDS[idx])) {
      setGameWon(true)
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && index < WORDS.length - 1) {
      const nextInput = document.getElementById(`input-${index + 1}`)
      nextInput?.focus()
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        <div className="mb-8 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">Mini Crossword</h1>
          <p className="text-xl text-gray-600 mb-2">All Across</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="space-y-4">
            {WORDS.map((word, index) => {
              const isCorrect = answers[index] === word
              return (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-12 text-right font-semibold text-gray-700">
                    {index + 1}.
                  </div>
                  <div className="flex-1">
                    <input
                      id={`input-${index}`}
                      type="text"
                      value={answers[index]}
                      onChange={(e) => handleInputChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      maxLength={word.length}
                      className={`w-full px-4 py-3 text-2xl font-bold text-center border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 ${
                        isCorrect
                          ? 'bg-green-100 border-green-500 text-green-700'
                          : 'bg-white border-gray-300 text-gray-800'
                      }`}
                      placeholder={Array(word.length).fill('_').join(' ')}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {gameWon && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mb-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="text-6xl mb-4"
            >
              💌
            </motion.div>
            <h2 className="text-4xl font-bold text-pink-600 mb-6">
              {WORDS.join(' ').toUpperCase()}
            </h2>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/celebration">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-8 py-4 rounded-lg text-xl font-semibold shadow-lg hover:shadow-xl transition-shadow"
                >
                  Yes 💕
                </motion.button>
              </Link>
              <Link href="/celebration">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-8 py-4 rounded-lg text-xl font-semibold shadow-lg hover:shadow-xl transition-shadow"
                >
                  Also Yes 💘
                </motion.button>
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

