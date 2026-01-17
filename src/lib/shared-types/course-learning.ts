/**
 * Course Learning module types
 */

export interface CourseStructure {
  nodes: TopicNode[]
  edges: TopicRelation[]
  rootTopics: string[]
}

export interface TopicNode {
  id: string
  title: string
  description: string
  category: string
  difficulty: number
  estimatedDuration: number
  completed?: boolean
}

export interface TopicRelation {
  from: string
  to: string
  relationType: 'prerequisite' | 'related' | 'advanced' | 'alternative'
}

export interface TopicDetails {
  id: string
  title: string
  description: string
  learningObjectives: string[]
  prerequisites: TopicNode[]
  relatedTopics: TopicNode[]
  resources: Resource[]
}

export interface Resource {
  id: string
  type: 'video' | 'text' | 'interactive' | 'quiz'
  title: string
  url?: string
  content?: string
  duration?: number
  metadata?: Record<string, any>
}

export interface CourseProgress {
  studentId: string
  completedTopics: string[]
  inProgressTopics: string[]
  totalTopics: number
  completionPercentage: number
  lastAccessedTopic?: string
  lastAccessedAt?: Date
}

export interface TopicRecommendation {
  topic: TopicNode
  reason: string
  relevanceScore: number
}
