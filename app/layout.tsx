import type { Metadata, Viewport } from 'next'
import { Anton, DM_Sans, DM_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import './kiru-ui.css'

// The same fonts as the Blood home page: Anton (tall, narrow capitals) for headings,
// DM Sans for text, DM Mono for labels.
const display = Anton({ subsets: ['latin'], weight: '400', variable: '--font-display' })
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

// Runs before first paint: on the first visit in a tab, or when a warp is arriving, cover the
// page with the warp backdrop so /kl-space.js can open it. Same snippet as the Blood home head
// (no < > & or $ so it survives any HTML escaping). A 6s fallback always shows the page.
const KL_ARRIVE =
  "(function(){try{var S=sessionStorage,d=document.documentElement,go=0,h=S.getItem('kl-portal');if(h){var o=JSON.parse(h);if(o.to==location.pathname)if(Math.max(0,8e3-Date.now()+o.t))go=1}if(!S.getItem('kl-seen'))go=1;if(go)if(!matchMedia('(prefers-reduced-motion: reduce)').matches){var s=document.createElement('style');s.textContent='html.kl-arrive{background:#05061a radial-gradient(circle at 50% 50%,#44184a 0%,#26143f 9%,#10102e 30%,#05061a 73%) fixed!important}html.kl-arrive body{background:transparent!important}html.kl-arrive body'+String.fromCharCode(62)+'*:not(#kl-portal){visibility:hidden!important}';document.head.appendChild(s);d.classList.add('kl-arrive');setTimeout(function(){d.classList.remove('kl-arrive')},6e3)}}catch(e){}})()"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: KL_ARRIVE }} />
        <script src="/kl-space.js" defer />
      </head>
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
