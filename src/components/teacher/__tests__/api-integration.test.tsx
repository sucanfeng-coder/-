/**
 * Teacher Portal API Integration Tests
 * 
 * Tests to verify all teaching cockpit endpoints are properly integrated
 * and working correctly with proper error handling and loading states.
 */

import { apiClient } from '@/lib/api'
import {
  fetchClassOverview,
  fetchClassHeatmap,
  fetchStudentAnalytics,
  generateLessonPlan,
  fetchTeachingResources,
  fetchRealTimeActivities,
} from '@/lib/teacher-portal-api'

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
  },
}))

const mockGet = apiClient.get as jest.Mock
const mockPost = apiClient.post as jest.Mock

describe('Teacher Portal API Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('fetchClassOverview', () => {
    it('should fetch class overview data successfully', async () => {
      const mockData = {
        classId: 'class-1',
        className: 'Advanced Badminton',
        teacherId: 'teacher-1',
        studentCount: 25,
        averagePerformance: 78.5,
        averageEngagement: 85.2,
        completionRate: 92.0,
        recentActivities: [],
        topPerformers: [],
        needsAttention: [],
      }

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchClassOverview('class-1')

      expect(mockGet).toHaveBeenCalledWith('/teaching-cockpit/class/class-1')
      expect(result).toEqual(mockData)
    })

    it('should throw error when API call fails', async () => {
      mockGet.mockResolvedValue({
        success: false,
        data: null,
      })

      await expect(fetchClassOverview('class-1')).rejects.toThrow('Failed to fetch class overview')
    })
  })

  describe('fetchClassHeatmap', () => {
    it('should fetch heatmap data with default metric', async () => {
      const mockData = {
        metric: 'performance',
        skills: ['Forehand', 'Backhand', 'Serve'],
        students: ['student-1', 'student-2'],
        data: [[0.8, 0.7, 0.9], [0.6, 0.8, 0.7]],
        weakSkills: [],
        skillDetails: {},
        scale: { min: 0, max: 1 },
        timestamp: new Date(),
      }

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchClassHeatmap('class-1')

      expect(mockGet).toHaveBeenCalledWith(
        '/teaching-cockpit/heatmap/class-1?metric=performance'
      )
      expect(result).toEqual(mockData)
    })

    it('should fetch heatmap data with custom metric', async () => {
      const mockData = {
        metric: 'engagement',
        skills: ['Forehand'],
        students: ['student-1'],
        data: [[0.9]],
        weakSkills: [],
        skillDetails: {},
        scale: { min: 0, max: 1 },
        timestamp: new Date(),
      }

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchClassHeatmap('class-1', 'engagement', ['student-1'])

      expect(mockGet).toHaveBeenCalled()
      expect(result.metric).toBe('engagement')
    })
  })

  describe('fetchStudentAnalytics', () => {
    it('should fetch student analytics successfully', async () => {
      const mockData = {
        studentId: 'student-1',
        studentName: 'John Doe',
        overallProgress: 75,
        performanceMetrics: [],
        learningPatterns: [],
        strengths: ['Good footwork'],
        weaknesses: ['Needs work on backhand'],
        recentActivities: [],
        recommendations: [],
      }

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchStudentAnalytics('student-1')

      expect(mockGet).toHaveBeenCalledWith('/teaching-cockpit/student/student-1')
      expect(result).toEqual(mockData)
    })
  })

  describe('generateLessonPlan', () => {
    it('should generate lesson plan successfully', async () => {
      const request = {
        classId: 'class-1',
        topicId: 'forehand-technique',
        duration: 60,
      }

      const mockData = {
        topicId: 'forehand-technique',
        duration: 60,
        objectives: ['Master forehand grip'],
        activities: [],
        resources: [],
        assessmentSuggestions: [],
      }

      mockPost.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await generateLessonPlan(request)

      expect(mockPost).toHaveBeenCalledWith('/teaching-cockpit/lesson-prep', request)
      expect(result).toEqual(mockData)
    })
  })

  describe('fetchTeachingResources', () => {
    it('should fetch all teaching resources', async () => {
      const mockData = [
        {
          id: '1',
          title: 'Forehand Tutorial',
          type: 'video' as const,
          category: 'Techniques',
          url: 'https://example.com/video1',
          description: 'Learn forehand technique',
          tags: ['forehand', 'technique'],
        },
      ]

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchTeachingResources()

      expect(mockGet).toHaveBeenCalledWith('/teaching-cockpit/resources')
      expect(result).toEqual(mockData)
    })

    it('should fetch resources with filters', async () => {
      const mockData: never[] = []

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchTeachingResources({
        category: 'Techniques',
        search: 'forehand',
      })

      expect(mockGet).toHaveBeenCalledWith(
        '/teaching-cockpit/resources?category=Techniques&search=forehand'
      )
      expect(result).toEqual(mockData)
    })
  })

  describe('fetchRealTimeActivities', () => {
    it('should fetch real-time activities successfully', async () => {
      const mockData = [
        {
          studentId: 'student-1',
          studentName: 'John Doe',
          activityType: 'practice',
          status: 'active' as const,
          startedAt: new Date(),
        },
      ]

      mockGet.mockResolvedValue({
        success: true,
        data: mockData,
      })

      const result = await fetchRealTimeActivities('class-1')

      expect(mockGet).toHaveBeenCalledWith('/teaching-cockpit/activity/class-1')
      expect(result).toEqual(mockData)
    })
  })
})
