'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface Confetti {
  id: number
  x: number
  y: number
  color: string
  delay: number
}

interface Heart {
  id: number
  x: number
  delay: number
}

export default function Celebration() {
  const [confetti, setConfetti] = useState<Confetti[]>([])
  const [hearts, setHearts] = useState<Heart[]>([])

  useEffect(() => {
    // Generate confetti
    const confettiColors = ['#ff6b9d', '#ff1744', '#ffffff', '#ffb3d9', '#ffcccc']
    const newConfetti: Confetti[] = []
    for (let i = 0; i < 100; i++) {
      newConfetti.push({
        id: i,
        x: Math.random() * 100,
        y: -10 - Math.random() * 20,
        color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
        delay: Math.random() * 2,
      })
    }
    setConfetti(newConfetti)

    // Generate hearts
    const newHearts: Heart[] = []
    for (let i = 0; i < 20; i++) {
      newHearts.push({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 3,
      })
    }
    setHearts(newHearts)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-100 via-red-50 to-white flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Confetti */}
      {confetti.map((piece) => (
        <motion.div
          key={piece.id}
          initial={{ y: piece.y, x: `${piece.x}vw`, rotate: 0, opacity: 1 }}
          animate={{
            y: '100vh',
            rotate: 360,
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            delay: piece.delay,
            ease: 'linear',
            repeat: Infinity,
          }}
          className="absolute w-3 h-3"
          style={{ backgroundColor: piece.color }}
        />
      ))}

      {/* Hearts floating up */}
      {hearts.map((heart) => (
        <motion.div
          key={heart.id}
          initial={{ y: '100vh', x: `${heart.x}vw`, opacity: 0 }}
          animate={{
            y: '-10vh',
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 4 + Math.random() * 2,
            delay: heart.delay,
            ease: 'linear',
            repeat: Infinity,
          }}
          className="absolute text-4xl"
        >
          💕
        </motion.div>
      ))}

      {/* Fireworks */}
      {Array(10)
        .fill(0)
        .map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: [0, 1.5, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 1.5,
              delay: i * 0.3,
              repeat: Infinity,
              repeatDelay: 2,
            }}
            className="absolute"
            style={{
              left: `${20 + (i % 5) * 15}%`,
              top: `${10 + Math.floor(i / 5) * 30}%`,
            }}
          >
            <div className="text-6xl">🎆</div>
          </motion.div>
        ))}

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center z-10 relative"
      >
        <motion.h1
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-7xl md:text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 via-red-500 to-pink-500 mb-8"
        >
          YAAAAAAY!
        </motion.h1>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ delay: 0.5, repeat: Infinity, duration: 2 }}
          className="text-8xl mb-8"
        >
          💖
        </motion.div>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-3xl md:text-4xl text-gray-700 font-semibold"
        >
          You&apos;re the best! 💕
        </motion.p>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8 text-2xl text-gray-600"
        >
          Happy Valentine&apos;s Day! 💘
        </motion.div>
      </motion.div>
    </div>
  )
}

