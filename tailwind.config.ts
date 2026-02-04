import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        valentine: {
          pink: '#ff6b9d',
          red: '#ff1744',
          light: '#ffe5ec',
        },
      },
    },
  },
  plugins: [],
}
export default config

