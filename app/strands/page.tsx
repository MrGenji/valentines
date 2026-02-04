'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { setGameComplete } from '@/lib/storage'
import Link from 'next/link'

const GRID_SIZE = { rows: 6, cols: 8 }

// Redesigned word positions - all words are connected and findable
const WORDS = [
  { word: 'LOVE', positions: [[0, 0], [0, 1], [0, 2], [0, 3]] },
  { word: 'KISS', positions: [[1, 3], [2, 3], [3, 3], [4, 3]] },
  { word: 'HEART', positions: [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4]] },
  { word: 'CUTE', positions: [[4, 4], [4, 5], [5, 5], [5, 6]] },
  { word: 'SWEET', positions: [[0, 5], [0, 6], [0, 7], [1, 7], [2, 7]] },
  { word: 'DATE', positions: [[3, 0], [4, 0], [5, 0], [5, 1]] },
  { word: 'ROSE', positions: [[5, 2], [5, 3], [5, 4], [4, 4]] },
  { word: 'HUG', positions: [[3, 1], [3, 2], [4, 2]] },
]

const SPANGRAM = 'TOGETHER'
const SPANGRAM_POSITIONS = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [4, 6], [3, 7]]

// Create grid with letters
const createGrid = (): string[][] => {
  const grid: string[][] = Array(GRID_SIZE.rows)
    .fill(null)
    .map(() => Array(GRID_SIZE.cols).fill(''))

  // Place words
  WORDS.forEach(({ word, positions }) => {
    positions.forEach(([row, col], idx) => {
      if (row < GRID_SIZE.rows && col < GRID_SIZE.cols) {
        // Only place if cell is empty or same letter (for overlaps)
        if (!grid[row][col] || grid[row][col] === word[idx]) {
          grid[row][col] = word[idx]
        }
      }
    })
  })

  // Place spangram (overwrites if needed)
  SPANGRAM_POSITIONS.forEach(([row, col], idx) => {
    if (row < GRID_SIZE.rows && col < GRID_SIZE.cols) {
      grid[row][col] = SPANGRAM[idx]
    }
  })
  
  // Fill empty cells with random letters
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (let row = 0; row < GRID_SIZE.rows; row++) {
    for (let col = 0; col < GRID_SIZE.cols; col++) {
      if (!grid[row][col]) {
        grid[row][col] = letters[Math.floor(Math.random() * letters.length)]
      }
    }
  }

  return grid
}

interface FoundWordPath {
  word: string
  positions: Array<[number, number]>
}

export default function Strands() {
  const [grid, setGrid] = useState<string[][]>([])
  const [selectedCells, setSelectedCells] = useState<Array<[number, number]>>([])
  const [foundWords, setFoundWords] = useState<string[]>([])
  const [foundPaths, setFoundPaths] = useState<FoundWordPath[]>([])
  const [isSelecting, setIsSelecting] = useState(false)
  const [gameWon, setGameWon] = useState(false)
  const [cellPositions, setCellPositions] = useState<Record<string, { x: number; y: number }>>({})
  const [svgKey, setSvgKey] = useState(0)
  const gridRef = useRef<HTMLDivElement>(null)
  const cellRefs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    setGrid(createGrid())
  }, [])

  const getWordAtPath = (path: Array<[number, number]>): string => {
    return path.map(([row, col]) => grid[row]?.[col] || '').join('')
  }

  const checkWord = (word: string): boolean => {
    const allWords = [...WORDS.map((w) => w.word), SPANGRAM]
    const reversedWord = word.split('').reverse().join('')
    return (allWords.includes(word) || allWords.includes(reversedWord)) && 
           !foundWords.includes(word) && 
           !foundWords.includes(reversedWord)
  }

  const handleCellMouseDown = (row: number, col: number) => {
    if (gameWon) return
    setIsSelecting(true)
    setSelectedCells([[row, col]])
  }

  const handleCellMouseEnter = (row: number, col: number) => {
    if (!isSelecting || gameWon) return

    const lastCell = selectedCells[selectedCells.length - 1]
    if (!lastCell) return

    const [lastRow, lastCol] = lastCell
    const rowDiff = Math.abs(row - lastRow)
    const colDiff = Math.abs(col - lastCol)

    // Allow horizontal, vertical, and diagonal connections
    if (
      (rowDiff <= 1 && colDiff <= 1) &&
      !(rowDiff === 0 && colDiff === 0) &&
      !selectedCells.some(([r, c]) => r === row && c === col)
    ) {
      setSelectedCells([...selectedCells, [row, col]])
    }
  }

  const handleMouseUp = () => {
    if (!isSelecting) return
    setIsSelecting(false)

    if (selectedCells.length >= 3) {
      const word = getWordAtPath(selectedCells)
      const reversedWord = word.split('').reverse().join('')
      const allWords = [...WORDS.map((w) => w.word), SPANGRAM]
      const foundWord = allWords.includes(word) ? word : (allWords.includes(reversedWord) ? reversedWord : null)
      
      if (foundWord && checkWord(foundWord)) {
        const newFoundWords = [...foundWords, foundWord]
        setFoundWords(newFoundWords)
        
        // Store the path for this found word
        const path = foundWord === word ? selectedCells : [...selectedCells].reverse()
        setFoundPaths([...foundPaths, { word: foundWord, positions: path }])
        
        if (newFoundWords.length === WORDS.length + 1) {
          // +1 for spangram
          setGameWon(true)
          setGameComplete('STRANDS')
        }
      }
    }

    setSelectedCells([])
  }

  const isCellSelected = (row: number, col: number): boolean => {
    return selectedCells.some(([r, c]) => r === row && c === col)
  }

  const isCellFound = (row: number, col: number): boolean => {
    return foundPaths.some((path) =>
      path.positions.some(([r, c]) => r === row && c === col)
    )
  }

  useEffect(() => {
    // Update cell positions after render
    const updatePositions = () => {
      if (!gridRef.current) return
      const positions: Record<string, { x: number; y: number }> = {}
      const gridRect = gridRef.current.getBoundingClientRect()

      Object.keys(cellRefs.current).forEach((key) => {
        const cell = cellRefs.current[key]
        if (cell) {
          const rect = cell.getBoundingClientRect()
          positions[key] = {
            x: rect.left + rect.width / 2 - gridRect.left,
            y: rect.top + rect.height / 2 - gridRect.top,
          }
        }
      })
      setCellPositions(positions)
      setSvgKey((prev) => prev + 1) // Force SVG re-render
    }

    // Update on mount and when grid changes
    const timeoutId = setTimeout(updatePositions, 100)
    window.addEventListener('resize', updatePositions)
    return () => {
      clearTimeout(timeoutId)
      window.removeEventListener('resize', updatePositions)
    }
  }, [grid, foundPaths, selectedCells])

  const getCellPosition = (row: number, col: number): { x: number; y: number } => {
    return cellPositions[`${row}-${col}`] || { x: 0, y: 0 }
  }

  useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp)
    return () => window.removeEventListener('mouseup', handleMouseUp)
  }, [isSelecting, selectedCells, foundWords, foundPaths])

  if (grid.length === 0) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="mb-6 text-center">
          <Link href="/" className="text-pink-600 hover:text-pink-700 mb-4 inline-block">
            ← Back to Games
          </Link>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Strands</h1>
          <p className="text-gray-600">Find words by connecting letters. Theme: Love & Romance</p>
        </div>

        <div className="mb-6 relative" style={{ minHeight: '400px' }}>
          <div
            ref={gridRef}
            className="grid gap-0.5 justify-center relative"
            style={{ gridTemplateColumns: `repeat(${GRID_SIZE.cols}, minmax(0, 1fr))` }}
          >
            {/* SVG for drawing lines */}
            <svg
              key={svgKey}
              className="absolute pointer-events-none z-10"
              style={{
                left: 0,
                top: 0,
                width: '100%',
                height: '100%',
              }}
            >
                {/* Draw lines for found words */}
                {foundPaths.map((path, pathIdx) => {
                  if (path.positions.length < 2) return null
                  return path.positions.slice(0, -1).map(([row1, col1], idx) => {
                    const [row2, col2] = path.positions[idx + 1]
                    const pos1 = getCellPosition(row1, col1)
                    const pos2 = getCellPosition(row2, col2)
                    if (pos1.x === 0 && pos1.y === 0 && pos2.x === 0 && pos2.y === 0) return null
                    return (
                      <line
                        key={`found-${pathIdx}-${idx}`}
                        x1={pos1.x}
                        y1={pos1.y}
                        x2={pos2.x}
                        y2={pos2.y}
                        stroke="#ec4899"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    )
                  })
                })}
                
                {/* Draw line for currently selected cells */}
                {selectedCells.length > 1 && selectedCells.slice(0, -1).map(([row1, col1], idx) => {
                  const [row2, col2] = selectedCells[idx + 1]
                  const pos1 = getCellPosition(row1, col1)
                  const pos2 = getCellPosition(row2, col2)
                  if (pos1.x === 0 && pos1.y === 0 && pos2.x === 0 && pos2.y === 0) return null
                  return (
                    <line
                      key={`selected-${idx}`}
                      x1={pos1.x}
                      y1={pos1.y}
                      x2={pos2.x}
                      y2={pos2.y}
                      stroke="#f472b6"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeDasharray="4 4"
                    />
                  )
                })}
              </svg>

            {grid.map((row, rowIndex) =>
              row.map((letter, colIndex) => {
                const selected = isCellSelected(rowIndex, colIndex)
                const found = isCellFound(rowIndex, colIndex)
                const cellKey = `${rowIndex}-${colIndex}`

                return (
                  <motion.div
                    key={cellKey}
                    ref={(el) => {
                      cellRefs.current[cellKey] = el
                    }}
                    onMouseDown={() => handleCellMouseDown(rowIndex, colIndex)}
                    onMouseEnter={() => handleCellMouseEnter(rowIndex, colIndex)}
                    animate={{
                      scale: selected ? 1.1 : 1,
                      backgroundColor: found
                        ? '#fce7f3'
                        : selected
                        ? '#fbcfe8'
                        : '#ffffff',
                    }}
                    className={`w-12 h-12 md:w-14 md:h-14 border-2 flex items-center justify-center text-xl font-bold rounded cursor-pointer select-none relative z-20 ${
                      found
                        ? 'border-pink-400 text-pink-700'
                        : selected
                        ? 'border-pink-500 text-pink-700'
                        : 'border-gray-300 text-gray-800'
                    }`}
                  >
                    {letter}
                  </motion.div>
                )
              })
            )}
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
          <p className="text-sm text-gray-500 mt-2">
            {foundWords.length} / {WORDS.length + 1} words found
          </p>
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
              <h2 className="text-3xl font-bold text-green-600 mb-2">Amazing!</h2>
              <p className="text-lg text-gray-700 mb-4">You found all the words!</p>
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
        </AnimatePresence>
      </div>
    </div>
  )
}
