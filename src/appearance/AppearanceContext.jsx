import { useCallback, useEffect, useMemo, useState } from 'react'
import AppearanceContext from './appearanceContext'

const DAY_START_HOUR = 6
const NIGHT_START_HOUR = 18

function getSystemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function getLocalAppearance(date = new Date()) {
  const hour = date.getHours()
  return hour >= DAY_START_HOUR && hour < NIGHT_START_HOUR ? 'day' : 'night'
}

function getInitialTheme() {
  const storedTheme = localStorage.getItem('portfolio-theme')
  return storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : getSystemTheme()
}

function hasSavedTheme() {
  const storedTheme = localStorage.getItem('portfolio-theme')
  return storedTheme === 'light' || storedTheme === 'dark'
}

function getMillisecondsUntilBoundary(date = new Date()) {
  const nextBoundary = new Date(date)
  const nextHour =
    date.getHours() < DAY_START_HOUR || date.getHours() >= NIGHT_START_HOUR
      ? DAY_START_HOUR
      : NIGHT_START_HOUR

  nextBoundary.setHours(nextHour, 0, 0, 0)
  if (nextBoundary <= date) nextBoundary.setDate(nextBoundary.getDate() + 1)

  return nextBoundary.getTime() - date.getTime() + 50
}

export function AppearanceProvider({ children }) {
  const [theme, setThemeState] = useState(getInitialTheme)
  const [hasManualPreference, setHasManualPreference] = useState(hasSavedTheme)
  const [automaticAppearance, setAutomaticAppearance] = useState(() => getLocalAppearance())
  const toggleTheme = useCallback(
    () => {
      setThemeState((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))
      setHasManualPreference(true)
    },
    []
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    if (hasManualPreference) localStorage.setItem('portfolio-theme', theme)
    const themeColor = document.querySelector('meta[name="theme-color"]')
    if (themeColor) themeColor.content = theme === 'light' ? '#f6f4ee' : '#0c1114'
  }, [hasManualPreference, theme])

  useEffect(() => {
    if (hasManualPreference) return undefined

    const preference = window.matchMedia('(prefers-color-scheme: dark)')
    const syncSystemTheme = () => setThemeState(preference.matches ? 'dark' : 'light')
    preference.addEventListener('change', syncSystemTheme)
    return () => preference.removeEventListener('change', syncSystemTheme)
  }, [hasManualPreference])

  useEffect(() => {
    document.documentElement.dataset.appearance = automaticAppearance
  }, [automaticAppearance])

  useEffect(() => {
    const updateAppearance = () => setAutomaticAppearance(getLocalAppearance())
    let timeout
    const scheduleNextBoundary = () => {
      timeout = window.setTimeout(() => {
        updateAppearance()
        scheduleNextBoundary()
      }, getMillisecondsUntilBoundary())
    }

    const updateWhenVisible = () => {
      if (document.visibilityState !== 'visible') return
      updateAppearance()
      window.clearTimeout(timeout)
      scheduleNextBoundary()
    }

    updateAppearance()
    scheduleNextBoundary()
    document.addEventListener('visibilitychange', updateWhenVisible)

    return () => {
      window.clearTimeout(timeout)
      document.removeEventListener('visibilitychange', updateWhenVisible)
    }
  }, [])

  useEffect(() => {
    const syncPreferences = (event) => {
      if (event.key !== 'portfolio-theme') return
      if (event.newValue === 'light' || event.newValue === 'dark') {
        setHasManualPreference(true)
        setThemeState(event.newValue)
      } else {
        setHasManualPreference(false)
        setThemeState(getSystemTheme())
      }
    }

    window.addEventListener('storage', syncPreferences)
    return () => window.removeEventListener('storage', syncPreferences)
  }, [])

  const value = useMemo(
    () => ({ theme, toggleTheme, appearance: automaticAppearance }),
    [automaticAppearance, theme, toggleTheme]
  )

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>
}

