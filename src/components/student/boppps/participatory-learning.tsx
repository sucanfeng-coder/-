'use client'

import { useState } from 'react'
import { Card, Button } from '@/lib/shared-ui'
import { BookOpen, Video, FileText, CheckCircle } from 'lucide-react'

interface LearningActivity {
  id: string
  type: 'video' | 'text' | 'interactive'
  title: string
  content: string
  videoUrl?: string
  duration?: number
  completed?: boolean
}

interface ParticipatoryLearningProps {
  content: {
    title: string
    description: string
    activities: LearningActivity[]
  }
  onComplete: () => void
}

/**
 * ParticipatoryLearning Component - Fourth stage of BOPPPS model
 * Provides interactive learning activities
 */
export function ParticipatoryLearning({ content, onComplete }: ParticipatoryLearningProps) {
  const [completedActivities, setCompletedActivities] = useState<Set<string>>(new Set())
  const [currentActivity, setCurrentActivity] = useState(0)

  const handleActivityComplete = (activityId: string) => {
    setCompletedActivities(prev => {
      const newSet = new Set(prev)
      newSet.add(activityId)
      return newSet
    })
  }

  const handleNext = () => {
    if (currentActivity < content.activities.length - 1) {
      setCurrentActivity(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentActivity > 0) {
      setCurrentActivity(prev => prev - 1)
    }
  }

  const allCompleted = completedActivities.size === content.activities.length
  const activity = content.activities[currentActivity]

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-6 h-6" />
      case 'text':
        return <FileText className="w-6 h-6" />
      case 'interactive':
        return <BookOpen className="w-6 h-6" />
      default:
        return <BookOpen className="w-6 h-6" />
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <BookOpen className="w-8 h-8 text-green-500" />
          <h2 className="text-2xl font-bold text-gray-900">参与式学习 Participatory Learning</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-2">{content.title}</h3>
            <p className="text-gray-600">{content.description}</p>
          </div>

          {/* Progress indicator */}
          <div className="flex items-center space-x-2">
            {content.activities.map((act, index) => (
              <div
                key={act.id}
                className={`flex-1 h-2 rounded-full ${
                  completedActivities.has(act.id)
                    ? 'bg-green-500'
                    : index === currentActivity
                    ? 'bg-blue-500'
                    : 'bg-gray-200'
                }`}
              />
            ))}
          </div>

          {/* Activity navigation */}
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>活动 {currentActivity + 1} / {content.activities.length}</span>
            <span>{completedActivities.size} / {content.activities.length} 已完成</span>
          </div>

          {/* Current activity */}
          <Card className="bg-gray-50">
            <div className="flex items-center space-x-3 mb-4">
              {getActivityIcon(activity.type)}
              <h4 className="text-lg font-semibold">{activity.title}</h4>
              {completedActivities.has(activity.id) && (
                <CheckCircle className="w-5 h-5 text-green-500" />
              )}
            </div>

            {activity.type === 'video' && activity.videoUrl && (
              <div className="aspect-video bg-gray-200 rounded-lg mb-4">
                <video
                  src={activity.videoUrl}
                  controls
                  className="w-full h-full rounded-lg"
                  onEnded={() => handleActivityComplete(activity.id)}
                >
                  您的浏览器不支持视频播放
                </video>
              </div>
            )}

            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{activity.content}</p>
            </div>

            {!completedActivities.has(activity.id) && (
              <div className="mt-4">
                <Button
                  onClick={() => handleActivityComplete(activity.id)}
                  variant="outline"
                  size="sm"
                >
                  标记为已完成
                </Button>
              </div>
            )}
          </Card>

          {/* Navigation buttons */}
          <div className="flex justify-between">
            <Button
              onClick={handlePrevious}
              disabled={currentActivity === 0}
              variant="outline"
            >
              上一个
            </Button>
            <Button
              onClick={handleNext}
              disabled={currentActivity === content.activities.length - 1}
            >
              下一个
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button
          onClick={onComplete}
          size="lg"
          disabled={!allCompleted}
        >
          {allCompleted ? '进入后测' : '完成所有活动后继续'}
        </Button>
      </div>
    </div>
  )
}
