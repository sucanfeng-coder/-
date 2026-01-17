/**
 * AI Coach Hook
 * React hook for AI Coach service with loading states and error handling
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.6, 9.5
 */

import { useState, useCallback } from 'react'
import { aiCoachService } from '@/lib/services/ai-coach.service'
import { 
  MovementAnalysis, 
  TechniqueAnalysis, 
  ChatResponse, 
  TrainingPrescription 
} from '@/lib/shared-types/ai-coach'

interface UseAICoachState {
  isLoading: boolean
  error: string | null
}

export function useAICoach() {
  const [videoAnalysisState, setVideoAnalysisState] = useState<UseAICoachState>({
    isLoading: false,
    error: null,
  })

  const [imageAnalysisState, setImageAnalysisState] = useState<UseAICoachState>({
    isLoading: false,
    error: null,
  })

  const [chatState, setChatState] = useState<UseAICoachState>({
    isLoading: false,
    error: null,
  })

  const [prescriptionState, setPrescriptionState] = useState<UseAICoachState>({
    isLoading: false,
    error: null,
  })

  const [historyState, setHistoryState] = useState<UseAICoachState>({
    isLoading: false,
    error: null,
  })

  /**
   * Analyze video
   */
  const analyzeVideo = useCallback(async (
    videoFile: File, 
    studentId: string
  ): Promise<MovementAnalysis | null> => {
    setVideoAnalysisState({ isLoading: true, error: null })
    
    try {
      const result = await aiCoachService.analyzeVideo(videoFile, studentId)
      setVideoAnalysisState({ isLoading: false, error: null })
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Video analysis failed'
      setVideoAnalysisState({ isLoading: false, error: errorMessage })
      return null
    }
  }, [])

  /**
   * Analyze image
   */
  const analyzeImage = useCallback(async (
    imageFile: File, 
    studentId: string
  ): Promise<TechniqueAnalysis | null> => {
    setImageAnalysisState({ isLoading: true, error: null })
    
    try {
      const result = await aiCoachService.analyzeImage(imageFile, studentId)
      setImageAnalysisState({ isLoading: false, error: null })
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Image analysis failed'
      setImageAnalysisState({ isLoading: false, error: errorMessage })
      return null
    }
  }, [])

  /**
   * Chat with AI
   */
  const chat = useCallback(async (
    message: string, 
    studentId: string, 
    conversationId?: string
  ): Promise<ChatResponse | null> => {
    setChatState({ isLoading: true, error: null })
    
    try {
      const result = await aiCoachService.chat(message, studentId, conversationId)
      setChatState({ isLoading: false, error: null })
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Chat request failed'
      setChatState({ isLoading: false, error: errorMessage })
      return null
    }
  }, [])

  /**
   * Get training prescription
   */
  const getPrescription = useCallback(async (
    studentId: string
  ): Promise<TrainingPrescription | null> => {
    setPrescriptionState({ isLoading: true, error: null })
    
    try {
      const result = await aiCoachService.getPrescription(studentId)
      setPrescriptionState({ isLoading: false, error: null })
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get prescription'
      setPrescriptionState({ isLoading: false, error: errorMessage })
      return null
    }
  }, [])

  /**
   * Get analysis history
   */
  const getHistory = useCallback(async (
    studentId: string, 
    page?: number, 
    pageSize?: number
  ): Promise<MovementAnalysis[] | null> => {
    setHistoryState({ isLoading: true, error: null })
    
    try {
      const result = await aiCoachService.getHistory(studentId, page, pageSize)
      setHistoryState({ isLoading: false, error: null })
      return result
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to get history'
      setHistoryState({ isLoading: false, error: errorMessage })
      return null
    }
  }, [])

  return {
    // Video analysis
    analyzeVideo,
    videoAnalysisLoading: videoAnalysisState.isLoading,
    videoAnalysisError: videoAnalysisState.error,

    // Image analysis
    analyzeImage,
    imageAnalysisLoading: imageAnalysisState.isLoading,
    imageAnalysisError: imageAnalysisState.error,

    // Chat
    chat,
    chatLoading: chatState.isLoading,
    chatError: chatState.error,

    // Prescription
    getPrescription,
    prescriptionLoading: prescriptionState.isLoading,
    prescriptionError: prescriptionState.error,

    // History
    getHistory,
    historyLoading: historyState.isLoading,
    historyError: historyState.error,
  }
}
