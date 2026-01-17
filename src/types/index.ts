// 用户相关类型
export interface User {
  id: string
  username: string
  email: string
  name: string
  role: 'student' | 'teacher'
  classId?: string
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthResult {
  user: User
  token: string
  refreshToken: string
}

// 课程相关类型
export interface Course {
  id: string
  name: string
  description: string
  totalWeeks: number
  createdAt: Date
}

export interface Lesson {
  id: string
  courseId: string
  weekNumber: number
  title: string
  technique: string
  objectives: LearningObjective[]
  createdAt: Date
}

export interface LearningObjective {
  id: string
  lessonId: string
  dimension: 'knowledge' | 'skill' | 'attitude'
  description: string
  weight: number
}

export type LessonStep = 'introduction' | 'objectives' | 'pretest' | 'practice' | 'posttest' | 'summary'

export interface LessonInfo {
  id: string
  title: string
  week: number
  technique: string
  currentStep: LessonStep
  objectives: LearningObjective[]
}

// 评价相关类型
export interface TestAnswer {
  questionId: string
  answer: string | string[]
  isCorrect?: boolean
}

export interface TestResult {
  id: string
  userId: string
  lessonId: string
  testType: 'pretest' | 'posttest'
  answers: TestAnswer[]
  score: number
  completedAt: Date
}

export interface LessonSummary {
  knowledge: { preScore: number; postScore: number }
  skill: { level: number; improvements: string[] }
  attitude: { participation: number; engagement: number }
  radarChart: RadarChartData
}

export interface RadarChartData {
  knowledge: number
  skill: number
  attitude: number
}

// AI分析相关类型
export interface MotionReportData {
  technique: string
  score: number
  errors: string[]
  recommendations: string[]
  timestamp: Date
}

export interface MotionAnalysis {
  technicalLevel: number
  keyIssues: string[]
  strengths: string[]
  improvementAreas: string[]
}

export interface PrescriptionCard {
  technicalLevel: number
  keyIssues: string[]
  exercises: Exercise[]
  learningStage: 'generalization' | 'differentiation' | 'automation'
  estimatedPracticeTime: number
}

export interface Exercise {
  id: string
  name: string
  description: string
  sets: number
  reps: number
  keyPoints: string[]
  difficulty: number
}

// 班级和统计相关类型
export interface Class {
  id: string
  name: string
  teacherId: string
  semester: string
  studentCount: number
  createdAt: Date
}

export interface StudentProgress {
  userId: string
  userName: string
  currentLesson: string
  completedLessons: number
  averageScore: number
  skillLevel: number
  participationRate: number
  lastActivity: Date
}

export interface ClassAnalytics {
  classId: string
  className: string
  totalStudents: number
  averageKnowledgeScore: number
  skillLevelDistribution: { level: number; count: number }[]
  participationRate: number
  focusStudents: FocusStudent[]
}

export interface FocusStudent {
  userId: string
  userName: string
  reason: 'low_performance' | 'stagnant_progress' | 'missing_assignments'
  recommendation: 'remedial_support' | 'advanced_challenge' | 'engagement_boost'
  priority: 'high' | 'medium' | 'low'
}

// API响应类型
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasNext: boolean
  hasPrev: boolean
}

// 错误类型
export interface ErrorResponse {
  code: string
  message: string
  details?: any
  timestamp: string
  requestId: string
}