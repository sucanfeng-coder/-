'use client'

import { CheckCircle, Clock, BookOpen } from 'lucide-react'
import { Card } from '@/lib/shared-ui'

export interface ProgressTrackerProps {
  completedTopics: string[]
  inProgressTopics: string[]
  totalTopics: number
  completionPercentage: number
  timeSpentByTopic?: Record<string, number> // topicId -> minutes
  currentTopicId?: string
  currentTopicTimeSpent?: number
}

export function ProgressTracker({
  completedTopics,
  inProgressTopics,
  totalTopics,
  completionPercentage,
  timeSpentByTopic = {},
  currentTopicId,
  currentTopicTimeSpent = 0,
}: ProgressTrackerProps) {
  // Calculate total time spent across all topics
  const totalTimeSpent = Object.values(timeSpentByTopic).reduce((sum, time) => sum + time, 0)
  
  // Format time in hours and minutes
  const formatTime = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes}分钟`
    }
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
  }

  return (
    <Card className="mb-6">
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">学习进度</h3>
          <span className="text-2xl font-bold text-blue-600">
            {completionPercentage.toFixed(0)}%
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className="bg-blue-600 h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${completionPercentage}%` }}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Completed Topics */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">已完成</p>
              <p className="text-lg font-semibold">
                {completedTopics.length} / {totalTopics}
              </p>
            </div>
          </div>

          {/* In Progress Topics */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <BookOpen className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">进行中</p>
              <p className="text-lg font-semibold">{inProgressTopics.length}</p>
            </div>
          </div>

          {/* Total Time Spent */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">学习时长</p>
              <p className="text-lg font-semibold">{formatTime(totalTimeSpent)}</p>
            </div>
          </div>
        </div>

        {/* Current Topic Time (if viewing a topic) */}
        {currentTopicId && (
          <div className="pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">本主题学习时长</span>
              <span className="font-semibold text-gray-900">
                {formatTime(currentTopicTimeSpent)}
              </span>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
