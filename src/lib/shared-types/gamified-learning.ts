/**
 * Gamified Learning module types
 */

export interface LearningProgress {
  studentId: string
  currentLevel: number
  completedLevels: number[]
  availableLevels: number[]
  totalPoints: number
  achievements: Achievement[]
}

export interface LevelDetails {
  id: string
  levelNumber: number
  title: string
  description: string
  difficulty: number
  estimatedDuration: number
  prerequisites: string[]
  learningObjectives: string[]
  stages: BOPPPSStageConfig[]
}

export type BOPPPSStageType = 
  | 'bridge-in' 
  | 'objective' 
  | 'pre-assessment' 
  | 'participatory' 
  | 'post-assessment' 
  | 'summary'

export interface BOPPPSStageConfig {
  type: BOPPPSStageType
  content: any
  duration?: number
}

export interface LevelSession {
  id: string
  studentId: string
  levelId: string
  startedAt: Date
  currentStage: number
  stageProgress: Record<string, any>
}

export interface AssessmentResult {
  score: number
  totalQuestions: number
  correctAnswers: number
  feedback: string[]
  areasForImprovement: string[]
}

export interface LevelCompletion {
  sessionId: string
  completedAt: Date
  finalScore: number
  pointsEarned: number
  achievementsUnlocked: Achievement[]
  nextLevelUnlocked: boolean
}

export interface Achievement {
  id: string
  title: string
  description: string
  iconUrl: string
  unlockedAt: Date
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}
