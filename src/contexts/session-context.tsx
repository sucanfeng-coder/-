'use client'

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'

/**
 * Session state interface for managing user session data
 * Includes authentication state, preferences, and temporary UI state
 */
interface SessionState {
  // User preferences
  preferences: {
    theme?: 'light' | 'dark' | 'system'
    language?: string
    notifications?: boolean
  }
  
  // Temporary UI state that should persist across navigation
  tempState: {
    lastVisitedModule?: string
    scrollPositions?: Record<string, number>
    expandedSections?: Record<string, boolean>
    filters?: Record<string, any>
  }
  
  // Session metadata
  sessionId: string
  lastActivity: Date
}

interface SessionContextType {
  session: SessionState
  updatePreferences: (preferences: Partial<SessionState['preferences']>) => void
  updateTempState: (key: string, value: any) => void
  getTempState: (key: string) => any
  clearTempState: () => void
  isSessionValid: () => boolean
}

const SessionContext = createContext<SessionContextType | undefined>(undefined)

const SESSION_STORAGE_KEY = 'app_session_state'
const SESSION_TIMEOUT = 30 * 60 * 1000 // 30 minutes

/**
 * Generate a unique session ID
 */
function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Load session state from localStorage
 */
function loadSessionState(): SessionState {
  if (typeof window === 'undefined') {
    return createDefaultSession()
  }

  try {
    const stored = localStorage.getItem(SESSION_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored)
      // Convert lastActivity back to Date object
      parsed.lastActivity = new Date(parsed.lastActivity)
      return parsed
    }
  } catch (error) {
    console.error('Failed to load session state:', error)
  }

  return createDefaultSession()
}

/**
 * Create default session state
 */
function createDefaultSession(): SessionState {
  return {
    preferences: {
      theme: 'system',
      language: 'zh-CN',
      notifications: true,
    },
    tempState: {
      scrollPositions: {},
      expandedSections: {},
      filters: {},
    },
    sessionId: generateSessionId(),
    lastActivity: new Date(),
  }
}

/**
 * Save session state to localStorage
 */
function saveSessionState(state: SessionState): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.error('Failed to save session state:', error)
  }
}

/**
 * SessionProvider component that wraps the app and provides session state
 * Implements requirement 7.5: Preserve state across navigation
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionState>(createDefaultSession)

  // Load session state on mount
  useEffect(() => {
    const loadedSession = loadSessionState()
    setSession(loadedSession)
  }, [])

  // Save session state whenever it changes
  useEffect(() => {
    saveSessionState(session)
  }, [session])

  // Update last activity timestamp on user interaction
  useEffect(() => {
    const updateActivity = () => {
      setSession((prev) => ({
        ...prev,
        lastActivity: new Date(),
      }))
    }

    // Listen for user interactions
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach((event) => {
      window.addEventListener(event, updateActivity)
    })

    return () => {
      events.forEach((event) => {
        window.removeEventListener(event, updateActivity)
      })
    }
  }, [])

  // Check if session is still valid (not timed out)
  const isSessionValid = useCallback((): boolean => {
    const now = new Date().getTime()
    const lastActivity = session.lastActivity.getTime()
    return now - lastActivity < SESSION_TIMEOUT
  }, [session.lastActivity])

  // Update user preferences
  const updatePreferences = useCallback((preferences: Partial<SessionState['preferences']>) => {
    setSession((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        ...preferences,
      },
      lastActivity: new Date(),
    }))
  }, [])

  // Update temporary state
  const updateTempState = useCallback((key: string, value: any) => {
    setSession((prev) => ({
      ...prev,
      tempState: {
        ...prev.tempState,
        [key]: value,
      },
      lastActivity: new Date(),
    }))
  }, [])

  // Get temporary state value
  const getTempState = useCallback((key: string): any => {
    return session.tempState[key as keyof SessionState['tempState']]
  }, [session.tempState])

  // Clear all temporary state
  const clearTempState = useCallback(() => {
    setSession((prev) => ({
      ...prev,
      tempState: {
        scrollPositions: {},
        expandedSections: {},
        filters: {},
      },
      lastActivity: new Date(),
    }))
  }, [])

  return (
    <SessionContext.Provider
      value={{
        session,
        updatePreferences,
        updateTempState,
        getTempState,
        clearTempState,
        isSessionValid,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}

/**
 * Hook to access session context
 * @throws Error if used outside SessionProvider
 */
export function useSession() {
  const context = useContext(SessionContext)
  if (context === undefined) {
    throw new Error('useSession must be used within a SessionProvider')
  }
  return context
}
