/**
 * AI Coach Service
 * Handles all API calls for the AI Personal Coach module
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 9.5
 */

import { apiClient } from '@/lib/shared-utils/api-client'
import { 
  MovementAnalysis, 
  TechniqueAnalysis, 
  ChatResponse, 
  TrainingPrescription 
} from '@/lib/shared-types/ai-coach'
import { APIResponse } from '@/lib/shared-types'

export class AICoachService {
  private readonly baseUrl = '/api/ai-coach'

  /**
   * Analyze video for movement feedback
   * Requirements: 2.1
   */
  async analyzeVideo(videoFile: File, studentId: string): Promise<MovementAnalysis> {
    const formData = new FormData()
    formData.append('videoFile', videoFile)
    formData.append('studentId', studentId)

    const response = await apiClient.post<MovementAnalysis>(
      `${this.baseUrl}/analyze-video`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Video analysis failed')
    }

    return response.data
  }

  /**
   * Analyze image for technique feedback
   * Requirements: 2.2
   */
  async analyzeImage(imageFile: File, studentId: string): Promise<TechniqueAnalysis> {
    const formData = new FormData()
    formData.append('imageFile', imageFile)
    formData.append('studentId', studentId)

    const response = await apiClient.post<TechniqueAnalysis>(
      `${this.baseUrl}/analyze-image`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    )

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Image analysis failed')
    }

    return response.data
  }

  /**
   * Chat with AI coach
   * Requirements: 2.3
   */
  async chat(message: string, studentId: string, conversationId?: string): Promise<ChatResponse> {
    const response = await apiClient.post<ChatResponse>(
      `${this.baseUrl}/chat`,
      {
        message,
        studentId,
        conversationId,
      }
    )

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Chat request failed')
    }

    return response.data
  }

  /**
   * Get training prescription for student
   * Requirements: 2.4
   */
  async getPrescription(studentId: string): Promise<TrainingPrescription> {
    const response = await apiClient.get<TrainingPrescription>(
      `${this.baseUrl}/prescription/${studentId}`
    )

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to get prescription')
    }

    return response.data
  }

  /**
   * Get analysis history for student
   * Requirements: 2.6
   */
  async getHistory(
    studentId: string, 
    page: number = 1, 
    pageSize: number = 10
  ): Promise<MovementAnalysis[]> {
    const response = await apiClient.get<MovementAnalysis[]>(
      `${this.baseUrl}/history/${studentId}?page=${page}&pageSize=${pageSize}`
    )

    if (!response.success || !response.data) {
      throw new Error(response.error?.message || 'Failed to get history')
    }

    return response.data
  }
}

// Export singleton instance
export const aiCoachService = new AICoachService()
