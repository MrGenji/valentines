'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { isAllGamesComplete } from '@/lib/storage'
import Link from 'next/link'

const GRID_ROWS = 5
const GRID_COLS = 9

// Solution grid - uppercase letters, '' for black squares
const SOLUTION_GRID: string[][] = [
  ['W', 'I', 'L', 'L', '', '', '', '', ''],
  ['Y', 'O', 'U', '', '', '', '', '', ''],
  ['B', 'E', '', '', '', '', '', '', ''],
  ['M', 'Y', '', '', '', '', '', '', ''],
  ['V', 'A', 'L', 'E', 'N', 'T', 'I', 'N', 'E'],
]

// Clues
const ACROSS_CLUES = [
  { number: 1, row: 1, col: 1, answer: 'WILL', clue: 'Actor, subject of Kiss Ross punching Chris Ross in…the…peenus' },
  { number: 2, row: 2, col: 1, answer: 'YOU', clue: 'The person I\'m asking' },
  { number: 3, row: 3, col: 1, answer: 'BE', clue: 'Pollinator, cut short' },
  { number: 4, row: 4, col: 1, answer: 'MY', clue: 'Belonging to me' },
  { number: 5, row: 5, col: 1, answer: 'VALENTINE', clue: 'You know what it is' },
]

const DOWN_CLUES = [
  { number: 6, row: 1, col: 1, answer: 'WYBMV', clue: 'Acrostic for a very important message' },
  { number: 7, row: 1, col: 2, answer: 'IOEYA', clue: 'Vowels, mostly' },
]

interface CellRef {
  row: number
  col: number
  element: HTMLInputElement | null
}

export default function FinalPage() {
  const [grid, setGrid] = useState<string[][]>(
    SOLUTION_GRID.map((row) => row.map((cell) => (cell === '' ? '' : '')))
  )
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>([0, 0])
  const [gameWon, setGameWon] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const cellRefs = useRef<Record<string, HTMLInputElement | null>>({})

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (!isAllGamesComplete()) {
        router.push('/')
      } else {
        setIsLoading(false)
      }
    }
  }, [router])

  // Find next white cell to the right
  const getNextCell = (row: number, col: number): [number, number] | null => {
    let currentRow = row
    let currentCol = col + 1

    while (currentRow < GRID_ROWS) {
      while (currentCol < GRID_COLS) {
        if (SOLUTION_GRID[currentRow][currentCol] !== '') {
          return [currentRow, currentCol]
        }
        currentCol++
      }
      currentRow++
      currentCol = 0
    }
    return null
  }

  // Find previous white cell to the left
  const getPrevCell = (row: number, col: number): [number, number] | null => {
    let currentRow = row
    let currentCol = col - 1

    while (currentRow >= 0) {
      while (currentCol >= 0) {
        if (SOLUTION_GRID[currentRow][currentCol] !== '') {
          return [currentRow, currentCol]
        }
        currentCol--
      }
      currentRow--
      currentCol = GRID_COLS - 1
    }
    return null
  }

  const handleCellChange = (row: number, col: number, value: string) => {
    if (SOLUTION_GRID[row][col] === '') return // Can't edit black squares

    const newGrid = [...grid]
    newGrid[row] = [...newGrid[row]]
    newGrid[row][col] = value.toUpperCase().slice(0, 1)
    setGrid(newGrid)

    // Auto-advance to next cell
    if (value.length > 0) {
      const next = getNextCell(row, col)
      if (next) {
        setSelectedCell(next)
        setTimeout(() => {
          cellRefs.current[`${next[0]}-${next[1]}`]?.focus()
        }, 0)
      }
    }

    checkWin(newGrid)
  }

  const handleKeyDown = (e: React.KeyboardEvent, row: number, col: number) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const prev = getPrevCell(row, col)
      if (prev) {
        const newGrid = [...grid]
        newGrid[row] = [...newGrid[row]]
        newGrid[row][col] = ''
        setGrid(newGrid)
        setSelectedCell(prev)
        setTimeout(() => {
          cellRefs.current[`${prev[0]}-${prev[1]}`]?.focus()
        }, 0)
      } else {
        // Clear current cell
        const newGrid = [...grid]
        newGrid[row] = [...newGrid[row]]
        newGrid[row][col] = ''
        setGrid(newGrid)
      }
      checkWin(grid)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      const next = getNextCell(row, col)
      if (next) {
        setSelectedCell(next)
        cellRefs.current[`${next[0]}-${next[1]}`]?.focus()
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      const prev = getPrevCell(row, col)
      if (prev) {
        setSelectedCell(prev)
        cellRefs.current[`${prev[0]}-${prev[1]}`]?.focus()
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      // Move down to next white cell in same column
      for (let r = row + 1; r < GRID_ROWS; r++) {
        if (SOLUTION_GRID[r][col] !== '') {
          setSelectedCell([r, col])
          cellRefs.current[`${r}-${col}`]?.focus()
          break
        }
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      // Move up to previous white cell in same column
      for (let r = row - 1; r >= 0; r--) {
        if (SOLUTION_GRID[r][col] !== '') {
          setSelectedCell([r, col])
          cellRefs.current[`${r}-${col}`]?.focus()
          break
        }
      }
    } else if (e.key.match(/^[a-z]$/i)) {
      handleCellChange(row, col, e.key.toUpperCase())
    }
  }

  const checkWin = (currentGrid: string[][]) => {
    let allCorrect = true
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        if (SOLUTION_GRID[row][col] !== '' && currentGrid[row][col] !== SOLUTION_GRID[row][col]) {
          allCorrect = false
          break
        }
      }
      if (!allCorrect) break
    }

    if (allCorrect) {
      setGameWon(true)
    }
  }

  const getClueNumber = (row: number, col: number): number | null => {
    // Check across clues
    for (const clue of ACROSS_CLUES) {
      if (clue.row - 1 === row && clue.col - 1 === col) {
        return clue.number
      }
    }
    // Check down clues
    for (const clue of DOWN_CLUES) {
      if (clue.row - 1 === row && clue.col - 1 === col) {
        return clue.number
      }
    }
    return null
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-start p-4 pt-8">
      <div className="max-w-6xl w-full">
        <div className="mb-6 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-5xl font-bold text-gray-800 mb-2">
            Mini Crossword
          </h1>
        </div>

        <div className="flex gap-8 flex-col lg:flex-row justify-center">
          {/* Crossword Grid */}
          <div className="flex justify-center">
            <div className="bg-white rounded-lg shadow-lg p-6 border-2 border-gray-300">
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${GRID_COLS}, max-content)`,
                gap: 0,
              }}
            >
                {grid.map((row, rowIndex) =>
                  row.map((cell, colIndex) => {
                    const isBlack = SOLUTION_GRID[rowIndex][colIndex] === ''
                    const clueNumber = getClueNumber(rowIndex, colIndex)
                    const isSelected =
                      selectedCell?.[0] === rowIndex && selectedCell?.[1] === colIndex
                    const cellKey = `${rowIndex}-${colIndex}`

                    if (isBlack) {
                      return (
                        <div
                          key={cellKey}
                          className="w-12 h-12 bg-black border border-gray-900"
                          style={{ margin: '-1px 0 0 -1px' }}
                        />
                      )
                    }

                    return (
                      <div
                        key={cellKey}
                        className={`w-12 h-12 border border-gray-900 relative bg-white ${
                          isSelected ? 'bg-pink-100 ring-2 ring-pink-400' : ''
                        } ${gameWon ? 'bg-pink-50' : ''}`}
                        style={{ margin: '-1px 0 0 -1px' }}
                      >
                        {clueNumber && (
                          <div className="absolute top-0.5 left-1 text-[10px] font-bold text-gray-700 leading-none">
                            {clueNumber}
                          </div>
                        )}
                        <input
                          ref={(el) => {
                            cellRefs.current[cellKey] = el
                          }}
                          type="text"
                          value={cell}
                          onChange={(e) => handleCellChange(rowIndex, colIndex, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
                          onClick={() => setSelectedCell([rowIndex, colIndex])}
                          maxLength={1}
                          className={`w-full h-full text-center text-2xl font-bold border-0 outline-none bg-transparent ${
                            gameWon ? 'text-pink-600' : 'text-gray-800'
                          }`}
                          disabled={gameWon}
                        />
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>

          {/* Clues */}
          <div className="flex-1 lg:max-w-md">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Across
              </h2>
              <div className="space-y-3 mb-6">
                {ACROSS_CLUES.map((clue) => {
                  const key = `${clue.number}-across`
                  const answer = grid[clue.row - 1]?.slice(clue.col - 1, clue.col - 1 + clue.answer.length).join('') || ''
                  const isComplete = answer === clue.answer
                  const isCurrent = selectedCell?.[0] === clue.row - 1 && selectedCell?.[1] === clue.col - 1

                  return (
                    <div
                      key={clue.number}
                      onClick={() => {
                        setSelectedCell([clue.row - 1, clue.col - 1])
                        cellRefs.current[`${clue.row - 1}-${clue.col - 1}`]?.focus()
                      }}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isCurrent ? 'bg-pink-100 border-2 border-pink-400' : 'bg-gray-50 hover:bg-gray-100'
                      } ${isComplete ? 'border-l-4 border-green-500' : ''}`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="font-bold text-gray-700">
                          {clue.number}.
                        </span>
                        <span className="text-gray-700 flex-1">
                          {clue.clue}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                Down
              </h2>
              <div className="space-y-3">
                {DOWN_CLUES.map((clue) => {
                  const answer: string[] = []
                  for (let r = clue.row - 1; r < clue.row - 1 + clue.answer.length; r++) {
                    answer.push(grid[r]?.[clue.col - 1] || '')
                  }
                  const answerStr = answer.join('')
                  const isComplete = answerStr === clue.answer
                  const isCurrent = selectedCell?.[0] === clue.row - 1 && selectedCell?.[1] === clue.col - 1

                  return (
                    <div
                      key={clue.number}
                      onClick={() => {
                        setSelectedCell([clue.row - 1, clue.col - 1])
                        cellRefs.current[`${clue.row - 1}-${clue.col - 1}`]?.focus()
                      }}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        isCurrent ? 'bg-pink-100 border-2 border-pink-400' : 'bg-gray-50 hover:bg-gray-100'
                      } ${isComplete ? 'border-l-4 border-green-500' : ''}`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="font-bold text-gray-700">
                          {clue.number}.
                        </span>
                        <span className="text-gray-700 flex-1">
                          {clue.clue}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {gameWon && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center mt-12"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [1, 0.7, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="mb-6"
            >
              <h2 className="text-5xl font-bold text-pink-600 mb-4">
                Will you be my Valentine?
              </h2>
            </motion.div>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link href="/celebration">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white px-8 py-4 rounded-lg text-xl font-semibold shadow-lg transition-all"
                >
                  YES 💕
                </motion.button>
              </Link>
              <Link href="/celebration">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white px-8 py-4 rounded-lg text-xl font-semibold shadow-lg transition-all"
                >
                  OBVIOUSLY 💘
                </motion.button>
              </Link>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}