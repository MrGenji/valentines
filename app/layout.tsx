import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Amit York Times Games',
  description: 'A special Valentine\'s Day experience',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

