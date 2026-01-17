/**
 * Growth Portfolio module types
 */

import type { Achievement } from './gamified-learning'

export type { Achievement }

export interface PortfolioData {
  studentId: string
  summary: PortfolioSummary
  recentReports: LearningReport[]
  skillMastery: SkillMastery[]
  achievements: Achievement[]
  pointsHistory: PointsHistory[]
}

export interface PortfolioSummary {
  totalPoints: number
  totalAchievements: number
  levelsCompleted: number
  hoursLearned: number
  averageScore: number
  improvementRate: number
}

export interface LearningReport {
  id: string
  studentId: string
  period: { start: Date; end: Date }
  activitiesCompleted: number
  timeSpent: number
  topSkills: string[]
  areasForImprovement: string[]
  highlights: string[]
}

export interface SkillMastery {
  skillName: string
  category: string
  masteryLevel: number // 0-100
  practiceCount: number
  lastPracticed: Date
  trend: 'improving' | 'stable' | 'declining'
}

export interface PerformanceData {
  date: Date
  score: number
  activitiesCompleted: number
  timeSpent: number
  skillsImproved: string[]
}

export interface PointsHistory {
  date: Date
  points: number
  source: string
  description: string
}
