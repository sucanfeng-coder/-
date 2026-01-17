import { useState, useCallback } from 'react'
import type { 
  LearningProgress, 
  LevelDetails, 
  LevelSession,
  AssessmentResult,
  LevelCompletion,
  BOPPPSStageType
} from '@/lib/shared-types'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

/**
 * Custom hook for gamified learning API integration
 */
export function useGamifiedLearning() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  /**
   * Get student's learning progress
   */
  const getProgress = useCallback(async (studentId: string): Promise<LearningProgress | null> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/api/gamified-learning/progress/${studentId}`)
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to fetch progress')
      }
      
      return data.data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch progress'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Get level details
   */
  const getLevelDetails = useCallback(async (levelId: string): Promise<LevelDetails | null> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/api/gamified-learning/level/${levelId}`)
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to fetch level details')
      }
      
      return data.data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch level details'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Start a new level session
   */
  const startLevel = useCallback(async (
    studentId: string, 
    levelId: string
  ): Promise<LevelSession | null> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/api/gamified-learning/start-level`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, levelId })
      })
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to start level')
      }
      
      return data.data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to start level'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Complete a BOPPPS stage
   */
  const completeStage = useCallback(async (
    sessionId: string,
    stageType: BOPPPSStageType,
    stageData: any
  ): Promise<boolean> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/api/gamified-learning/complete-stage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, stageType, stageData })
      })
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to complete stage')
      }
      
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to complete stage'
      setError(message)
      return false
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Submit assessment answers
   */
  const submitAssessment = useCallback(async (
    sessionId: string,
    assessmentType: 'pre' | 'post',
    answers: Record<string, number>
  ): Promise<AssessmentResult | null> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/api/gamified-learning/submit-assessment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, assessmentType, answers })
      })
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to submit assessment')
      }
      
      return data.data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit assessment'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  /**
   * Complete a level
   */
  const completeLevel = useCallback(async (
    sessionId: string
  ): Promise<LevelCompletion | null> => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${API_BASE}/api/gamified-learning/complete-level`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      })
      const data = await response.json()
      
      if (!data.success) {
        throw new Error(data.error?.message || 'Failed to complete level')
      }
      
      return data.data
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to complete level'
      setError(message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    getProgress,
    getLevelDetails,
    startLevel,
    completeStage,
    submitAssessment,
    completeLevel
  }
}
