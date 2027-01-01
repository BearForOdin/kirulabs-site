import type { Metadata, Viewport } from 'next'
import { Unbounded, DM_Sans, DM_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

// The same fonts as the Blood home page: Unbounded for headings, DM Sans for text, DM Mono for labels.
const display = Unbounded({ subsets: ['latin'], weight: ['500', '700'], variable: '--font-display' })
const body = DM_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-body' })
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-code' })

export const metadata: Metadata = {
  title: 'KiruLabs | AI Agency in Accra, Ghana',
  description:
    'KiruLabs scopes, builds, and hands over assistants, web platforms, security audits, and motion ads.',
  icons: {
    icon: [{ url: '/favicon.png?v=4', type: 'image/png' }],
    shortcut: '/favicon.png?v=4',
    apple: '/apple-icon.png?v=4',
  },
}

export const viewport: Viewport = {
  themeColor: '#0e1238',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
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
