'use client'

import { Card } from '@/lib/shared-ui'
import { ArrowRight, Lock, Star, TrendingUp } from 'lucide-react'
import type { TopicNode, TopicRecommendation } from '@/lib/shared-types/course-learning'

export interface RelatedTopicsProps {
  recommendations: TopicRecommendation[]
  prerequisites?: TopicNode[]
  onTopicClick: (topicId: string) => void
}

export function RelatedTopics({
  recommendations,
  prerequisites = [],
  onTopicClick,
}: RelatedTopicsProps) {
  // Get icon based on relation type
  const getRelationIcon = (reason: string) => {
    if (reason.includes('prerequisite') || reason.includes('前置')) {
      return <Lock className="w-4 h-4" />
    }
    if (reason.includes('recommended') || reason.includes('推荐')) {
      return <Star className="w-4 h-4" />
    }
    if (reason.includes('advanced') || reason.includes('进阶')) {
      return <TrendingUp className="w-4 h-4" />
    }
    return <ArrowRight className="w-4 h-4" />
  }

  // Get color based on relation type
  const getRelationColor = (reason: string) => {
    if (reason.includes('prerequisite') || reason.includes('前置')) {
      return 'text-orange-600 bg-orange-100'
    }
    if (reason.includes('recommended') || reason.includes('推荐')) {
      return 'text-blue-600 bg-blue-100'
    }
    if (reason.includes('advanced') || reason.includes('进阶')) {
      return 'text-purple-600 bg-purple-100'
    }
    return 'text-gray-600 bg-gray-100'
  }

  // Format difficulty level
  const formatDifficulty = (difficulty: number): string => {
    if (difficulty <= 3) return '初级'
    if (difficulty <= 6) return '中级'
    return '高级'
  }

  // Get difficulty color
  const getDifficultyColor = (difficulty: number): string => {
    if (difficulty <= 3) return 'text-green-600 bg-green-50'
    if (difficulty <= 6) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  if (recommendations.length === 0 && prerequisites.length === 0) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Prerequisites Section */}
      {prerequisites.length > 0 && (
        <Card>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-orange-600" />
              <h3 className="text-lg font-semibold">前置知识</h3>
            </div>
            <p className="text-sm text-gray-600">
              建议先学习以下主题，以便更好地理解当前内容
            </p>
            <div className="space-y-3">
              {prerequisites.map((topic) => (
                <div
                  key={topic.id}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200 hover:bg-orange-100 transition-colors cursor-pointer"
                  onClick={() => onTopicClick(topic.id)}
                >
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{topic.title}</h4>
                    <div className="flex items-center space-x-3 mt-1">
                      <span className={`text-xs px-2 py-0.5 rounded ${getDifficultyColor(topic.difficulty)}`}>
                        {formatDifficulty(topic.difficulty)}
                      </span>
                      <span className="text-xs text-gray-600">
                        约 {topic.estimatedDuration} 分钟
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-orange-600 flex-shrink-0 ml-3" />
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Recommendations Section */}
      {recommendations.length > 0 && (
        <Card>
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold">推荐学习</h3>
            </div>
            <p className="text-sm text-gray-600">
              根据你的学习进度，我们为你推荐以下相关主题
            </p>
            <div className="space-y-3">
              {recommendations
                .sort((a, b) => b.relevanceScore - a.relevanceScore)
                .map((recommendation) => {
                  const { topic, reason, relevanceScore } = recommendation
                  const colorClass = getRelationColor(reason)
                  
                  return (
                    <div
                      key={topic.id}
                      className="flex items-start justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 hover:border-gray-300 transition-all cursor-pointer"
                      onClick={() => onTopicClick(topic.id)}
                    >
                      <div className="flex-1">
                        <div className="flex items-start space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${colorClass}`}>
                            {getRelationIcon(reason)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">
                              {topic.title}
                            </h4>
                            <p className="text-sm text-gray-600 mb-2">
                              {topic.description}
                            </p>
                            <div className="flex items-center space-x-3">
                              <span className={`text-xs px-2 py-0.5 rounded ${getDifficultyColor(topic.difficulty)}`}>
                                {formatDifficulty(topic.difficulty)}
                              </span>
                              <span className="text-xs text-gray-600">
                                约 {topic.estimatedDuration} 分钟
                              </span>
                              <span className="text-xs text-gray-500">
                                {reason}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Relevance Score Bar */}
                        {relevanceScore > 0 && (
                          <div className="mt-3 ml-11">
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-500">相关度</span>
                              <div className="flex-1 bg-gray-200 rounded-full h-1.5 max-w-[120px]">
                                <div
                                  className="bg-blue-600 h-full rounded-full"
                                  style={{ width: `${relevanceScore}%` }}
                                />
                              </div>
                              <span className="text-xs text-gray-600 font-medium">
                                {relevanceScore}%
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-3 mt-1" />
                    </div>
                  )
                })}
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
