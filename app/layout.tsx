import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ['latin'] })
const _geistMono = Geist_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'KiruLabs — AI Systems & Automation Agency',
  description:
    'KiruLabs scopes, builds, and hands over custom AI systems, intelligent agents, web platforms, cybersecurity audits, and motion ads.',
  icons: {
    icon: [
      { url: '/favicon.png?v=3', type: 'image/png' },
      { url: '/icon-light-32x32.png?v=3', media: '(prefers-color-scheme: light)', type: 'image/png' },
      { url: '/icon-dark-32x32.png?v=3', media: '(prefers-color-scheme: dark)', type: 'image/png' },
    ],
    shortcut: '/favicon.png?v=3',
    apple: '/apple-icon.png?v=3',
  },
}

export const viewport: Viewport = {
  themeColor: '#fafafa',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
        >
          Skip to content
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
