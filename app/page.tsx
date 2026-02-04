'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { getGameProgress } from '@/lib/storage'
import Link from 'next/link'

const games = [
  {
    id: 'word-game',
    name: 'Word Game',
    description: 'Guess the word in 6 tries',
    route: '/word-game',
    storageKey: 'wordGame' as const,
  },
  {
    id: 'connections',
    name: 'Connections',
    description: 'Find the groups of four',
    route: '/connections',
    storageKey: 'connections' as const,
  },
  {
    id: 'strands',
    name: 'Strands',
    description: 'Find words in the grid',
    route: '/strands',
    storageKey: 'strands' as const,
  },
  {
    id: 'spelling-bee',
    name: 'Spelling Bee',
    description: 'Spell words with the letters',
    route: '/spelling-bee',
    storageKey: 'spellingBee' as const,
  },
]

export default function Home() {
  const [progress, setProgress] = useState({
    wordGame: false,
    connections: false,
    strands: false,
    spellingBee: false,
  })
  const router = useRouter()

  useEffect(() => {
    setProgress(getGameProgress())
  }, [])

  const isGameLocked = (index: number) => {
    if (index === 0) return false
    return !games.slice(0, index).every((game) => progress[game.storageKey])
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl w-full"
      >
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-4 text-gray-800">
          Valentine&apos;s Day Games
        </h1>
        <p className="text-center text-lg text-gray-600 mb-8">
          Solve all the games to unlock something special 💌
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {games.map((game, index) => {
            const isComplete = progress[game.storageKey]
            const locked = isGameLocked(index)

            return (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={!locked ? { scale: 1.02 } : {}}
                whileTap={!locked ? { scale: 0.98 } : {}}
              >
                {locked ? (
                  <div className="bg-gray-200 rounded-lg p-6 cursor-not-allowed opacity-60">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-2xl font-semibold text-gray-500">
                        {game.name}
                      </h2>
                      <span className="text-gray-400">🔒</span>
                    </div>
                    <p className="text-gray-400">{game.description}</p>
                    <p className="text-sm text-gray-400 mt-2">
                      Complete previous games to unlock
                    </p>
                  </div>
                ) : (
                  <Link href={game.route}>
                    <div className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow cursor-pointer border-2 border-transparent hover:border-pink-200">
                      <div className="flex items-center justify-between mb-2">
                        <h2 className="text-2xl font-semibold text-gray-800">
                          {game.name}
                        </h2>
                        {isComplete && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="text-2xl"
                          >
                            ✓
                          </motion.span>
                        )}
                      </div>
                      <p className="text-gray-600">{game.description}</p>
                    </div>
                  </Link>
                )}
              </motion.div>
            )
          })}
        </div>

        {progress.wordGame &&
          progress.connections &&
          progress.strands &&
          progress.spellingBee && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-8 text-center"
            >
              <Link href="/final">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-8 py-4 rounded-lg text-xl font-semibold shadow-lg hover:shadow-xl transition-shadow"
                >
                  Unlock Final Puzzle 🎉
                </motion.button>
              </Link>
            </motion.div>
          )}
      </motion.div>
    </div>
  )
}

