/**
 * AI Personal Coach module types
 */

export interface MovementAnalysis {
  id: string
  studentId: string
  videoUrl: string
  timestamp: Date
  issues: MovementIssue[]
  overallScore: number
  recommendations: string[]
}

export interface MovementIssue {
  type: 'posture' | 'footwork' | 'swing' | 'timing'
  severity: 'low' | 'medium' | 'high'
  description: string
  correctionTips: string[]
  videoTimestamp?: number
}

export interface TechniqueAnalysis {
  id: string
  studentId: string
  imageUrl: string
  timestamp: Date
  feedback: string
  recommendations: string[]
}

export interface TrainingPrescription {
  id: string
  studentId: string
  generatedAt: Date
  focusAreas: string[]
  exercises: Exercise[]
  duration: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}

export interface Exercise {
  name: string
  description: string
  videoUrl?: string
  duration: number
  repetitions?: number
  focusPoints: string[]
}

export interface ChatResponse {
  message: string
  conversationId: string
  timestamp: Date
  relatedResources?: AICoachResource[]
}

export interface AICoachResource {
  id: string
  type: 'video' | 'text' | 'interactive' | 'quiz'
  title: string
  url?: string
  content?: string
  duration?: number
  metadata?: Record<string, any>
}
