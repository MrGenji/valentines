# Valentine's Day Games

A romantic web experience inspired by NYT Games, featuring a sequence of puzzle games that unlock a special final message.

## Features

- **Word Game** (Wordle-style): Guess the 5-letter word in 6 attempts
- **Connections**: Find groups of four words that share a common theme
- **Strands**: Find words by connecting letters in a grid
- **Spelling Bee**: Form words using letters to spell out a special message
- **Final Puzzle**: Mini Crossword that reveals the proposal question
- **Celebration Page**: Animated celebration with confetti, fireworks, and hearts

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **State Management**: React state + localStorage

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
```

This creates a static export in the `out` directory, ready for deployment to Vercel or any static hosting service.

## Project Structure

```
valentinesDay/
├── app/
│   ├── page.tsx              # Landing page with game selection
│   ├── word-game/            # Wordle-style game
│   ├── connections/          # Connections game
│   ├── strands/              # Strands game
│   ├── spelling-bee/         # Spelling Bee game
│   ├── final/                # Mini Crossword final puzzle
│   └── celebration/          # Celebration page
├── lib/
│   └── storage.ts            # localStorage utilities
└── ...
```

## Game Flow

1. User starts at the landing page and sees all games
2. Games must be completed in order (each unlocks the next)
3. Progress is saved in localStorage
4. After completing all games, the final puzzle unlocks
5. Completing the final puzzle reveals the proposal question
6. Both answer buttons lead to the celebration page

## Customization

- Edit game words/content in each game's page file
- Modify colors in `tailwind.config.ts`
- Adjust animations in Framer Motion components
- Update the final message in `/app/final/page.tsx`

## Deployment

The project is configured for static export and can be deployed to:
- Vercel (recommended)
- Netlify
- Any static hosting service

Simply run `npm run build` and deploy the `out` directory.

## License

Private project for personal use.

