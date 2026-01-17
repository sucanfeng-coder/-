/**
 * Teacher Portal API Integration
 * 
 * This module provides enhanced API integration for the teacher portal with:
 * - Automatic data refresh
 * - Real-time activity monitoring
 * - Error handling and retry logic
 * - Data caching
 */

import { apiClient } from './api'
import type {
  ClassOverview,
  HeatmapData,
  StudentAnalytics,
  LessonPlan,
  TeachingResource,
  StudentActivity,
} from './shared-types/teaching-cockpit'

export type HeatmapMetric = 'performance' | 'engagement' | 'progress'

/**
 * Fetch class overview data
 */
export async function fetchClassOverview(classId: string) {
  const response = await apiClient.get<ClassOverview>(`/teaching-cockpit/class/${classId}`)
  if (!response.success || !response.data) {
    throw new Error('Failed to fetch class overview')
  }
  return response.data
}

/**
 * Fetch class heatmap data
 */
export async function fetchClassHeatmap(
  classId: string,
  metric: HeatmapMetric = 'performance',
  studentIds?: string[]
) {
  const params = new URLSearchParams({ metric })
  if (studentIds && studentIds.length > 0) {
    params.append('studentIds', studentIds.join(','))
  }

  const response = await apiClient.get<HeatmapData>(
    `/teaching-cockpit/heatmap/${classId}?${params.toString()}`
  )

  if (!response.success || !response.data) {
    throw new Error('Failed to fetch heatmap data')
  }
  return response.data
}

/**
 * Fetch student analytics
 */
export async function fetchStudentAnalytics(studentId: string) {
  const response = await apiClient.get<StudentAnalytics>(`/teaching-cockpit/student/${studentId}`)
  if (!response.success || !response.data) {
    throw new Error('Failed to fetch student analytics')
  }
  return response.data
}

/**
 * Generate lesson plan
 */
export async function generateLessonPlan(request: {
  classId: string
  topicId: string
  duration: number
  classLevel?: string
  learningObjectives?: string[]
}) {
  const response = await apiClient.post<LessonPlan>('/teaching-cockpit/lesson-prep', request)
  if (!response.success || !response.data) {
    throw new Error('Failed to generate lesson plan')
  }
  return response.data
}

/**
 * Fetch teaching resources
 */
export async function fetchTeachingResources(filters?: {
  category?: string
  search?: string
}) {
  const params = new URLSearchParams()
  if (filters?.category) params.append('category', filters.category)
  if (filters?.search) params.append('search', filters.search)

  const url = `/teaching-cockpit/resources${params.toString() ? `?${params.toString()}` : ''}`
  const response = await apiClient.get<TeachingResource[]>(url)

  if (!response.success || !response.data) {
    throw new Error('Failed to fetch teaching resources')
  }
  return response.data
}

/**
 * Fetch real-time student activities
 */
export async function fetchRealTimeActivities(classId: string) {
  const response = await apiClient.get<StudentActivity[]>(`/teaching-cockpit/activity/${classId}`)
  if (!response.success || !response.data) {
    throw new Error('Failed to fetch real-time activities')
  }
  return response.data
}

/**
 * Auto-refresh hook for data that needs periodic updates
 */
export function useAutoRefresh<T>(
  fetchFn: () => Promise<T>,
  intervalMs: number = 30000 // Default: 30 seconds
): {
  data: T | null
  loading: boolean
  error: string | null
  refresh: () => Promise<void>
} {
  const [data, setData] = React.useState<T | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const intervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null)

  const refresh = React.useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const result = await fetchFn()
      setData(result)
    } catch (err: any) {
      console.error('Auto-refresh error:', err)
      setError(err.message || 'Failed to refresh data')
    } finally {
      setLoading(false)
    }
  }, [fetchFn])

  React.useEffect(() => {
    // Initial fetch
    refresh()

    // Set up auto-refresh interval
    intervalRef.current = setInterval(refresh, intervalMs)

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [refresh, intervalMs])

  return { data, loading, error, refresh }
}

// Note: React import needed for useAutoRefresh hook
import React from 'react'
