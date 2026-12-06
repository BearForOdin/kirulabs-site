'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  useTheme,
  type ThemeProviderProps,
} from 'next-themes'

function getTimeOfDayTheme(): 'light' | 'dark' {
  const hour = new Date().getHours()
  return hour >= 6 && hour < 18 ? 'light' : 'dark'
}

function AutoTimeThemeSync() {
  const { setTheme } = useTheme()

  React.useEffect(() => {
    const sync = () => {
      setTheme(getTimeOfDayTheme())
    }
    sync()
    const timer = window.setInterval(sync, 60_000)
    return () => window.clearInterval(timer)
  }, [setTheme])

  return null
}

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider {...props}>
      <AutoTimeThemeSync />
      {children}
    </NextThemesProvider>
  )
}
