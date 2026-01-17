/**
 * Unit tests for SessionContext
 * Tests session state management functionality
 */

import { renderHook, act, waitFor } from '@testing-library/react'
import { SessionProvider, useSession } from '../session-context'
import { ReactNode } from 'react'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString()
    },
    removeItem: (key: string) => {
      delete store[key]
    },
    clear: () => {
      store = {}
    },
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

describe('SessionContext', () => {
  beforeEach(() => {
    localStorageMock.clear()
    jest.clearAllMocks()
  })

  const wrapper = ({ children }: { children: ReactNode }) => (
    <SessionProvider>{children}</SessionProvider>
  )

  describe('Session initialization', () => {
    it('should create a default session on mount', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      expect(result.current.session).toBeDefined()
      expect(result.current.session.sessionId).toBeDefined()
      expect(result.current.session.preferences).toBeDefined()
      expect(result.current.session.tempState).toBeDefined()
    })

    it('should have default preferences', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      expect(result.current.session.preferences.theme).toBe('system')
      expect(result.current.session.preferences.language).toBe('zh-CN')
      expect(result.current.session.preferences.notifications).toBe(true)
    })

    it('should load session from localStorage if available', () => {
      const mockSession = {
        preferences: { theme: 'dark', language: 'en', notifications: false },
        tempState: { lastVisitedModule: 'ai-coach' },
        sessionId: 'test-session-id',
        lastActivity: new Date().toISOString(),
      }

      localStorageMock.setItem('app_session_state', JSON.stringify(mockSession))

      const { result } = renderHook(() => useSession(), { wrapper })

      waitFor(() => {
        expect(result.current.session.preferences.theme).toBe('dark')
        expect(result.current.session.tempState.lastVisitedModule).toBe('ai-coach')
      })
    })
  })

  describe('updatePreferences', () => {
    it('should update user preferences', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updatePreferences({ theme: 'dark' })
      })

      expect(result.current.session.preferences.theme).toBe('dark')
    })

    it('should merge preferences without overwriting others', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updatePreferences({ theme: 'dark' })
      })

      expect(result.current.session.preferences.theme).toBe('dark')
      expect(result.current.session.preferences.language).toBe('zh-CN')
      expect(result.current.session.preferences.notifications).toBe(true)
    })

    it('should update lastActivity when preferences change', () => {
      const { result } = renderHook(() => useSession(), { wrapper })
      const initialActivity = result.current.session.lastActivity

      act(() => {
        result.current.updatePreferences({ theme: 'dark' })
      })

      expect(result.current.session.lastActivity.getTime()).toBeGreaterThanOrEqual(
        initialActivity.getTime()
      )
    })
  })

  describe('updateTempState', () => {
    it('should update temporary state', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updateTempState('testKey', 'testValue')
      })

      expect(result.current.getTempState('testKey')).toBe('testValue')
    })

    it('should handle complex objects in temp state', () => {
      const { result } = renderHook(() => useSession(), { wrapper })
      const complexData = { nested: { value: 123 }, array: [1, 2, 3] }

      act(() => {
        result.current.updateTempState('complexKey', complexData)
      })

      expect(result.current.getTempState('complexKey')).toEqual(complexData)
    })

    it('should update lastActivity when temp state changes', () => {
      const { result } = renderHook(() => useSession(), { wrapper })
      const initialActivity = result.current.session.lastActivity

      act(() => {
        result.current.updateTempState('testKey', 'testValue')
      })

      expect(result.current.session.lastActivity.getTime()).toBeGreaterThanOrEqual(
        initialActivity.getTime()
      )
    })
  })

  describe('getTempState', () => {
    it('should retrieve stored temp state', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updateTempState('key1', 'value1')
        result.current.updateTempState('key2', 'value2')
      })

      expect(result.current.getTempState('key1')).toBe('value1')
      expect(result.current.getTempState('key2')).toBe('value2')
    })

    it('should return undefined for non-existent keys', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      expect(result.current.getTempState('nonExistentKey')).toBeUndefined()
    })
  })

  describe('clearTempState', () => {
    it('should clear all temporary state', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updateTempState('key1', 'value1')
        result.current.updateTempState('key2', 'value2')
      })

      act(() => {
        result.current.clearTempState()
      })

      expect(result.current.getTempState('key1')).toBeUndefined()
      expect(result.current.getTempState('key2')).toBeUndefined()
    })

    it('should preserve default temp state structure', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.clearTempState()
      })

      expect(result.current.session.tempState.scrollPositions).toEqual({})
      expect(result.current.session.tempState.expandedSections).toEqual({})
      expect(result.current.session.tempState.filters).toEqual({})
    })
  })

  describe('isSessionValid', () => {
    it('should return true for a fresh session', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      expect(result.current.isSessionValid()).toBe(true)
    })

    it('should return false for an expired session', () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      // Manually set lastActivity to 31 minutes ago
      act(() => {
        const expiredDate = new Date(Date.now() - 31 * 60 * 1000)
        result.current.session.lastActivity = expiredDate
      })

      expect(result.current.isSessionValid()).toBe(false)
    })
  })

  describe('localStorage persistence', () => {
    it('should save session to localStorage on changes', async () => {
      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updatePreferences({ theme: 'dark' })
      })

      await waitFor(() => {
        const stored = localStorageMock.getItem('app_session_state')
        expect(stored).toBeDefined()
        
        if (stored) {
          const parsed = JSON.parse(stored)
          expect(parsed.preferences.theme).toBe('dark')
        }
      })
    })
  })

  describe('Error handling', () => {
    it('should throw error when useSession is used outside provider', () => {
      // Suppress console.error for this test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation()

      expect(() => {
        renderHook(() => useSession())
      }).toThrow('useSession must be used within a SessionProvider')

      consoleSpy.mockRestore()
    })

    it('should handle localStorage errors gracefully', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation()
      
      // Mock localStorage.setItem to throw an error
      const originalSetItem = localStorageMock.setItem
      localStorageMock.setItem = jest.fn(() => {
        throw new Error('Storage quota exceeded')
      })

      const { result } = renderHook(() => useSession(), { wrapper })

      act(() => {
        result.current.updatePreferences({ theme: 'dark' })
      })

      // Should not crash, just log error
      expect(consoleErrorSpy).toHaveBeenCalled()

      // Restore
      localStorageMock.setItem = originalSetItem
      consoleErrorSpy.mockRestore()
    })
  })
})
