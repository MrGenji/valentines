'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { setGameComplete } from '@/lib/storage'

/**
 * Strands (hard-coded per spec)
 * - Grid is an 8×6 matrix using the provided letters (no procedural placement)
 * - Words are validated ONLY by exact coordinate path match (no anagrams, no rotation)
 * - Spangram path is authoritative and may reuse letters already in the grid
 * - No overlap resolution, no overwrites, no filler logic
 *
 * Indexing: (row, col), (0,0) top-left
 */

type Pos = [number, number]

const GRID: string[][] = [
  ['T', 'R', 'A', 'R', 'O', 'G'], // row 0
  ['A', 'N', 'E', 'G', 'E', 'O'], // row 1
  ['E', 'G', 'H', 'S', 'U', 'T'], // row 2
  ['L', 'F', 'I', 'N', 'E', 'Y'], // row 3
  ['L', 'V', 'E', 'O', 'S', 'H'], // row 4
  ['O', 'A', 'R', 'F', 'Y', 'E'], // row 5
  ['D', 'E', 'J', 'M', 'L', 'F'], // row 6
  ['M', 'A', 'R', 'I', 'K', 'I'], // row 7
]

const GRID_SIZE = { rows: 8, cols: 6 } as const

type TargetKind = 'word' | 'spangram'
type Target = { id: string; label: string; kind: TargetKind; positions: Pos[] }

const TARGETS: Target[] = [
  {
    id: 'spangram:loveofmylife',
    label: 'loveofmylife',
    kind: 'spangram',
    positions: [
      [4, 0],
      [5, 0],
      [4, 1],
      [4, 2],
      [4, 3],
      [5, 3],
      [6, 3],
      [5, 4],
      [6, 4],
      [7, 5],
      [6, 5],
      [5, 5],
    ],
  },
  {
    id: 'word:dear',
    label: 'dear',
    kind: 'word',
    positions: [
      [6, 0],
      [6, 1],
      [5, 1],
      [5, 2],
    ],
  },
  {
    id: 'word:marjik',
    label: 'marjik',
    kind: 'word',
    positions: [
      [7, 0],
      [7, 1],
      [7, 2],
      [6, 2],
      [7, 3],
      [7, 4],
    ],
  },
  {
    id: 'word:angel',
    label: 'angel',
    kind: 'word',
    positions: [
      [1, 0],
      [1, 1],
      [2, 1],
      [2, 0],
      [3, 0],
    ],
  },
  {
    id: 'word:fineshyt',
    label: 'fineshyt',
    kind: 'word',
    positions: [
      [3, 1],
      [3, 2],
      [3, 3],
      [3, 4],
      [4, 4],
      [4, 5],
      [3, 5],
      [2, 5],
    ],
  },
  {
    id: 'word:heart',
    label: 'heart',
    kind: 'word',
    positions: [
      [2, 2],
      [1, 2],
      [0, 2],
      [0, 1],
      [0, 0],
    ],
  },
  {
    id: 'word:gorgeous',
    label: 'gorgeous',
    kind: 'word',
    positions: [
      [0, 5],
      [0, 4],
      [0, 3],
      [1, 3],
      [1, 4],
      [1, 5],
      [2, 4],
      [2, 3],
    ],
  },
]

function samePath(a: Pos[], b: Pos[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i][0] !== b[i][0] || a[i][1] !== b[i][1]) return false
  }
  return true
}

function inBounds([r, c]: Pos): boolean {
  return r >= 0 && r < GRID_SIZE.rows && c >= 0 && c < GRID_SIZE.cols
}

function posKey([r, c]: Pos): string {
  return `${r}-${c}`
}

function getCellCenter(
  gridEl: HTMLDivElement | null,
  cellEl: HTMLDivElement | null
): { x: number; y: number } {
  if (!gridEl || !cellEl) return { x: 0, y: 0 }
  const cellRect = cellEl.getBoundingClientRect()
  const gridRect = gridEl.getBoundingClientRect()
  return {
    x: cellRect.left + cellRect.width / 2 - gridRect.left,
    y: cellRect.top + cellRect.height / 2 - gridRect.top,
  }
}

export default function Strands() {
  const gridRef = useRef<HTMLDivElement>(null)
  const cellRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const [isSelecting, setIsSelecting] = useState(false)
  const [selectedPath, setSelectedPath] = useState<Pos[]>([])
  const [foundIds, setFoundIds] = useState<Set<string>>(() => new Set())
  const [foundPaths, setFoundPaths] = useState<Record<string, Pos[]>>({})
  const [gameWon, setGameWon] = useState(false)

  // Defensive validation: ensure the hardcoded grid matches declared size.
  useEffect(() => {
    if (GRID.length !== GRID_SIZE.rows) throw new Error('GRID row count mismatch')
    if (GRID.some((r) => r.length !== GRID_SIZE.cols)) throw new Error('GRID col count mismatch')
    for (const t of TARGETS) {
      if (t.positions.some((p) => !inBounds(p))) throw new Error(`Target out of bounds: ${t.id}`)
    }
  }, [])

  const foundTargets = useMemo(() => TARGETS.filter((t) => foundIds.has(t.id)), [foundIds])

  function isCellSelected(r: number, c: number) {
    return selectedPath.some(([rr, cc]) => rr === r && cc === c)
  }

  function isCellFound(r: number, c: number) {
    return Object.values(foundPaths).some((path) => path.some(([rr, cc]) => rr === r && cc === c))
  }

  function tryCompletePath(path: Pos[]) {
    const match = TARGETS.find((t) => samePath(path, t.positions))
    if (!match) return false
    if (foundIds.has(match.id)) return true

    setFoundIds((prev) => new Set(prev).add(match.id))
    setFoundPaths((prev) => ({ ...prev, [match.id]: path }))

    return true
  }

  function handlePointerDown(r: number, c: number) {
    if (gameWon) return
    setIsSelecting(true)
    setSelectedPath([[r, c]])
  }

  function handlePointerEnter(r: number, c: number) {
    if (!isSelecting || gameWon) return
    setSelectedPath((prev) => {
      if (prev.length === 0) return [[r, c]]

      const last = prev[prev.length - 1]
      const dr = Math.abs(r - last[0])
      const dc = Math.abs(c - last[1])
      const isAdjacent = dr <= 1 && dc <= 1 && !(dr === 0 && dc === 0)
      if (!isAdjacent) return prev

      const alreadyUsed = prev.some(([rr, cc]) => rr === r && cc === c)
      if (alreadyUsed) return prev

      return [...prev, [r, c]]
    })
  }

  useEffect(() => {
    const handlePointerUp = () => {
      if (!isSelecting) return
      setIsSelecting(false)
      if (selectedPath.length >= 2) {
        tryCompletePath(selectedPath)
      }
      setSelectedPath([])
    }

    window.addEventListener('pointerup', handlePointerUp)
    return () => window.removeEventListener('pointerup', handlePointerUp)
  }, [isSelecting, selectedPath])

  useEffect(() => {
    if (!gameWon && foundIds.size === TARGETS.length) {
      setGameWon(true)
      setGameComplete('STRANDS')
    }
  }, [foundIds.size, gameWon])

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="mb-6 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Strands</h1>
          <p className="text-gray-600">Connect letters to find the hidden words</p>
        </div>

        <div className="mb-6 relative flex justify-center">
          <div
            ref={gridRef}
            className="grid gap-1 justify-center relative inline-grid"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE.cols}, minmax(0, 1fr))` }}
          >
            {/* Lines layer */}
            <svg className="absolute inset-0 pointer-events-none z-10" width="100%" height="100%">
              {/* Found lines */}
              {TARGETS.filter((t) => foundPaths[t.id]).map((t) => {
                const path = foundPaths[t.id]
                return path.slice(0, -1).map((p1, idx) => {
                  const p2 = path[idx + 1]
                  const c1 = getCellCenter(gridRef.current, cellRefs.current[posKey(p1)])
                  const c2 = getCellCenter(gridRef.current, cellRefs.current[posKey(p2)])
                  return (
                    <line
                      key={`${t.id}:seg:${idx}`}
                      x1={c1.x}
                      y1={c1.y}
                      x2={c2.x}
                      y2={c2.y}
                      stroke={t.kind === 'spangram' ? '#dc2626' : '#ec4899'}
                      strokeWidth={t.kind === 'spangram' ? 5 : 4}
                      strokeLinecap="round"
                    />
                  )
                })
              })}

              {/* Current selection line */}
              {selectedPath.length > 1 &&
                selectedPath.slice(0, -1).map((p1, idx) => {
                  const p2 = selectedPath[idx + 1]
                  const c1 = getCellCenter(gridRef.current, cellRefs.current[posKey(p1)])
                  const c2 = getCellCenter(gridRef.current, cellRefs.current[posKey(p2)])
                  return (
                    <line
                      key={`sel:seg:${idx}`}
                      x1={c1.x}
                      y1={c1.y}
                      x2={c2.x}
                      y2={c2.y}
                      stroke="#f472b6"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeDasharray="5 5"
                    />
                  )
                })}
            </svg>

            {/* Cells */}
            {GRID.map((row, r) =>
              row.map((letter, c) => {
                const selected = isCellSelected(r, c)
                const found = isCellFound(r, c)
                const key = `${r}-${c}`
                
                // Check if this cell is part of the spangram
                const spangramTarget = TARGETS.find((t) => t.kind === 'spangram')
                const isSpangramCell = spangramTarget && foundIds.has(spangramTarget.id) && 
                  spangramTarget.positions.some(([pr, pc]) => pr === r && pc === c)
                
                return (
                  <motion.div
                    key={key}
                    ref={(el) => {
                      cellRefs.current[key] = el
                    }}
                    onPointerDown={() => handlePointerDown(r, c)}
                    onPointerEnter={() => handlePointerEnter(r, c)}
                    animate={{
                      scale: selected ? 1.06 : 1,
                      backgroundColor: found 
                        ? (isSpangramCell ? '#ff0000' : '#fce7f3')
                        : selected 
                        ? '#fbcfe8' 
                        : '#ffffff',
                    }}
                    className={`w-12 h-12 md:w-14 md:h-14 border-2 flex items-center justify-center text-xl font-bold rounded-full select-none relative z-20 ${
                      found
                        ? isSpangramCell
                          ? 'border-red-700 text-white'
                          : 'border-pink-400 text-pink-700'
                        : selected
                        ? 'border-pink-500 text-pink-700'
                        : 'border-gray-300 text-gray-800'
                    }`}
                    style={{ touchAction: 'none' }}
                  >
                    {letter}
                  </motion.div>
                )
              })
            )}
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-2 text-gray-700">Words:</h3>
          <div className="flex flex-wrap gap-2 justify-center">
            {TARGETS.map((t) => {
              const found = foundIds.has(t.id)
              // Only show words that have been found
              if (!found) return null
              
              return (
                <motion.span
                  key={t.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className={`px-3 py-1 rounded-full-lg font-semibold ${
                    t.kind === 'spangram'
                      ? 'bg-red-600 text-white'
                      : 'bg-pink-200 text-pink-800'
                  }`}
                >
                  {t.label}
                </motion.span>
              )
            })}
          </div>
          <p className="text-sm text-gray-500 mt-2 text-center">
            {foundTargets.length} / {TARGETS.length} found
          </p>
        </div>

        <AnimatePresence>
          {gameWon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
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
              <h2 className="text-3xl font-bold text-green-600 mb-2">Amazing!</h2>
              <p className="text-lg text-gray-700 mb-4">You found all the words!</p>
              <Link href="/">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-pink-500 text-white px-6 py-3 rounded-full-lg font-semibold"
                >
                  Continue to Next Game
                </motion.button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
