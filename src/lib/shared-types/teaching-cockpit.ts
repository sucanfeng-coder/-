/**
 * Teaching Cockpit module types
 */

export interface ClassOverview {
  classId: string
  className: string
  teacherId: string
  studentCount: number
  averagePerformance: number
  averageEngagement: number
  completionRate: number
  recentActivities: ActivitySummary[]
  topPerformers: StudentSummary[]
  needsAttention: StudentSummary[]
}

export interface ActivitySummary {
  id: string
  type: string
  description: string
  timestamp: Date
  studentCount: number
}

export interface StudentSummary {
  studentId: string
  studentName: string
  avatar?: string
  score: number
  trend: 'up' | 'down' | 'stable'
}

export interface HeatmapData {
  metric: string
  data: HeatmapCell[]
  scale: { min: number; max: number }
  timestamp: Date
}

export interface HeatmapCell {
  studentId: string
  studentName: string
  value: number
  category?: string
  details?: string
}

export interface StudentAnalytics {
  studentId: string
  studentName: string
  overallProgress: number
  performanceMetrics: PerformanceMetric[]
  learningPatterns: LearningPattern[]
  strengths: string[]
  weaknesses: string[]
  recentActivities: ActivityDetail[]
  recommendations: TeacherRecommendation[]
}

export interface PerformanceMetric {
  name: string
  value: number
  trend: 'up' | 'down' | 'stable'
  history: { date: Date; value: number }[]
}

export interface LearningPattern {
  pattern: string
  description: string
  frequency: number
  impact: 'positive' | 'negative' | 'neutral'
}

export interface ActivityDetail {
  id: string
  type: string
  description: string
  timestamp: Date
  score?: number
  duration?: number
}

export interface TeacherRecommendation {
  type: 'intervention' | 'encouragement' | 'challenge'
  priority: 'high' | 'medium' | 'low'
  description: string
  suggestedActions: string[]
}

export interface LessonPlan {
  topicId: string
  duration: number
  objectives: string[]
  activities: LessonActivity[]
  resources: TeachingResource[]
  assessmentSuggestions: string[]
}

export interface LessonActivity {
  name: string
  duration: number
  description: string
  materials: string[]
}

export interface TeachingResource {
  id: string
  title: string
  type: 'video' | 'document' | 'presentation' | 'exercise'
  category: string
  url: string
  description: string
  tags: string[]
}

export interface StudentActivity {
  studentId: string
  studentName: string
  activityType: string
  status: 'active' | 'idle' | 'completed'
  startedAt: Date
  progress?: number
}
