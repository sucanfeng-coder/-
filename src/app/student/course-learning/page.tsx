'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Card, Button } from '@/lib/shared-ui'
import { BookOpen, Video, FileText, CheckCircle, ArrowLeft, Play, AlertCircle, RefreshCw } from 'lucide-react'
import { ContentViewer, ProgressTracker, RelatedTopics } from '@/components/student/course-learning'
import type { Resource, TopicDetails, CourseProgress, TopicRecommendation } from '@/lib/shared-types/course-learning'

export default function CourseLearningPage() {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null)
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
  const [topicDetails, setTopicDetails] = useState<TopicDetails | null>(null)
  const [courseProgress, setCourseProgress] = useState<CourseProgress | null>(null)
  const [recommendations, setRecommendations] = useState<TopicRecommendation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [topicTimeSpent, setTopicTimeSpent] = useState<Record<string, number>>({})
  const [currentTopicStartTime, setCurrentTopicStartTime] = useState<Date | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // TODO: Replace with actual student ID from auth context
  const studentId = 'student-1'

  // Fetch course progress
  const fetchCourseProgress = useCallback(async () => {
    try {
      const response = await fetch(`/api/course-learning/progress/${studentId}`)
      if (!response.ok) {
        throw new Error(`Failed to fetch course progress: ${response.status}`)
      }
      
      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to fetch course progress')
      }
      
      setCourseProgress(result.data)
      return result.data
    } catch (error) {
      console.error('Failed to fetch course progress:', error)
      throw error
    }
  }, [studentId])

  // Fetch topic details
  const fetchTopicDetails = useCallback(async (topicId: string) => {
    try {
      const response = await fetch(`/api/course-learning/topic/${topicId}`)
      if (!response.ok) {
        throw new Error(`Failed to fetch topic details: ${response.status}`)
      }
      
      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to fetch topic details')
      }
      
      setTopicDetails(result.data)
      return result.data
    } catch (error) {
      console.error('Failed to fetch topic details:', error)
      throw error
    }
  }, [])

  // Fetch recommendations
  const fetchRecommendations = useCallback(async () => {
    try {
      const response = await fetch(`/api/course-learning/recommendations/${studentId}`)
      if (!response.ok) {
        throw new Error(`Failed to fetch recommendations: ${response.status}`)
      }
      
      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to fetch recommendations')
      }
      
      setRecommendations(result.data)
      return result.data
    } catch (error) {
      console.error('Failed to fetch recommendations:', error)
      // Don't throw - recommendations are optional
      return []
    }
  }, [studentId])

  // Record progress to backend
  const recordProgress = useCallback(async (topicId: string, completed: boolean) => {
    try {
      const response = await fetch('/api/course-learning/progress', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          topicId,
          completed,
        }),
      })
      
      if (!response.ok) {
        throw new Error(`Failed to record progress: ${response.status}`)
      }
      
      const result = await response.json()
      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to record progress')
      }
      
      // Refresh course progress after recording
      await fetchCourseProgress()
    } catch (error) {
      console.error('Failed to record progress:', error)
      // Don't throw - allow user to continue even if progress recording fails
    }
  }, [studentId, fetchCourseProgress])

  // Initial data fetch
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true)
        setError(null)
        await Promise.all([
          fetchCourseProgress(),
          fetchRecommendations(),
        ])
      } catch (error) {
        console.error('Failed to load initial data:', error)
        setError(error instanceof Error ? error.message : '加载数据失败，请稍后重试')
      } finally {
        setLoading(false)
      }
    }

    loadInitialData()
  }, [fetchCourseProgress, fetchRecommendations])

  // Track time spent on current topic
  useEffect(() => {
    if (selectedTopic && !selectedResource) {
      // Start timer when viewing topic resources
      setCurrentTopicStartTime(new Date())
      
      timerRef.current = setInterval(() => {
        setTopicTimeSpent(prev => ({
          ...prev,
          [selectedTopic]: (prev[selectedTopic] || 0) + 1,
        }))
      }, 60000) // Update every minute

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
      }
    } else if (!selectedTopic) {
      // Clear timer when leaving topic
      setCurrentTopicStartTime(null)
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [selectedTopic, selectedResource])

  const topics = [
    { id: '1', title: '羽毛球基础知识', completed: false, resources: 5 },
    { id: '2', title: '正手高远球', completed: false, resources: 8 },
    { id: '3', title: '反手技术', completed: false, resources: 6 },
  ]

  // Mock resources for demonstration
  const mockResources: Record<string, Resource[]> = {
    '1': [
      {
        id: '1-1',
        type: 'video',
        title: '羽毛球运动简介',
        url: 'https://example.com/video1.mp4',
        duration: 10,
      },
      {
        id: '1-2',
        type: 'text',
        title: '羽毛球场地规则',
        content: `
          <h3>羽毛球场地标准</h3>
          <p>羽毛球场地是一个长方形场地，长度为13.40米，双打宽度为6.10米，单打宽度为5.18米。</p>
          <h4>场地划分</h4>
          <ul>
            <li><strong>发球区：</strong>场地被中线分为左右两个发球区</li>
            <li><strong>前发球线：</strong>距离球网1.98米</li>
            <li><strong>后发球线：</strong>双打后发球线距离端线0.76米</li>
          </ul>
          <h4>球网规格</h4>
          <p>球网中央高度为1.524米，双打边线处高度为1.55米。</p>
        `,
        duration: 5,
      },
      {
        id: '1-3',
        type: 'interactive',
        title: '基础知识测验',
        metadata: {
          interactive: {
            id: '1-3',
            type: 'quiz',
            title: '羽毛球基础知识测验',
            description: '测试你对羽毛球基础知识的掌握程度',
            questions: [
              {
                id: 'q1',
                question: '标准羽毛球场地的长度是多少？',
                options: ['12.40米', '13.40米', '14.40米', '15.40米'],
                correctAnswer: 1,
                explanation: '标准羽毛球场地长度为13.40米。',
              },
              {
                id: 'q2',
                question: '球网中央的高度是多少？',
                options: ['1.424米', '1.524米', '1.624米', '1.724米'],
                correctAnswer: 1,
                explanation: '球网中央高度为1.524米。',
              },
              {
                id: 'q3',
                question: '双打场地的宽度是多少？',
                options: ['5.18米', '5.68米', '6.10米', '6.60米'],
                correctAnswer: 2,
                explanation: '双打场地宽度为6.10米，单打场地宽度为5.18米。',
              },
            ],
          },
        },
      },
    ],
    '2': [
      {
        id: '2-1',
        type: 'video',
        title: '正手高远球技术讲解',
        url: 'https://example.com/video2.mp4',
        duration: 15,
      },
      {
        id: '2-2',
        type: 'text',
        title: '正手高远球要点',
        content: `
          <h3>正手高远球技术要点</h3>
          <p>正手高远球是羽毛球运动中最基本也是最重要的技术之一。</p>
          <h4>准备姿势</h4>
          <ul>
            <li>侧身站立，左脚在前，右脚在后</li>
            <li>重心放在右脚上</li>
            <li>持拍手臂自然放松</li>
          </ul>
          <h4>击球动作</h4>
          <ol>
            <li><strong>引拍：</strong>持拍手向后上方引拍，肘部抬高</li>
            <li><strong>转体：</strong>以腰部为轴心，带动手臂向前挥动</li>
            <li><strong>击球：</strong>在身体右前上方最高点击球</li>
            <li><strong>随挥：</strong>击球后手臂自然向前下方随挥</li>
          </ol>
          <h4>常见错误</h4>
          <ul>
            <li>击球点过低或过后</li>
            <li>手臂发力不充分，只用手腕</li>
            <li>身体重心转移不到位</li>
          </ul>
        `,
        duration: 8,
      },
    ],
    '3': [
      {
        id: '3-1',
        type: 'video',
        title: '反手技术基础',
        url: 'https://example.com/video3.mp4',
        duration: 12,
      },
    ],
  }

  const handleTopicClick = async (topicId: string) => {
    setSelectedTopic(topicId)
    setSelectedResource(null)
    
    // Fetch topic details when selecting a topic
    try {
      await fetchTopicDetails(topicId)
    } catch (error) {
      console.error('Failed to load topic details:', error)
      // Continue anyway with mock data
    }
  }

  const handleResourceClick = (resource: Resource) => {
    setSelectedResource(resource)
  }

  const handleBack = () => {
    if (selectedResource) {
      setSelectedResource(null)
    } else {
      setSelectedTopic(null)
    }
  }

  const handleProgress = (progress: number) => {
    console.log('Progress:', progress)
    // Progress is tracked automatically via timer
  }

  const handleComplete = async (score?: number) => {
    console.log('Completed with score:', score)
    
    // Record completion to backend
    if (selectedTopic) {
      await recordProgress(selectedTopic, true)
    }
  }

  const handleRetry = () => {
    setError(null)
    setLoading(true)
    fetchCourseProgress()
      .then(() => fetchRecommendations())
      .catch((err) => {
        setError(err instanceof Error ? err.message : '加载数据失败，请稍后重试')
      })
      .finally(() => {
        setLoading(false)
      })
  }

  // Error state
  if (error && !courseProgress) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <div className="text-center py-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">加载失败</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              重试
            </button>
          </div>
        </Card>
      </div>
    )
  }

  // Loading state
  if (loading && !courseProgress) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <div className="text-gray-600">加载中...</div>
        </div>
      </div>
    )
  }

  // Resource view
  if (selectedResource) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={handleBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回资源列表</span>
          </button>

          <ContentViewer
            resource={selectedResource}
            onProgress={handleProgress}
            onComplete={handleComplete}
          />
        </div>
      </div>
    )
  }

  // Topic resources view
  if (selectedTopic !== null) {
    const topic = topics.find(t => t.id === selectedTopic)
    const resources = mockResources[selectedTopic] || []
    const currentTopicTimeSpent = topicTimeSpent[selectedTopic] || 0

    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={handleBack}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>返回主题列表</span>
          </button>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{topic?.title}</h1>
            <p className="text-gray-600">选择一个资源开始学习</p>
          </div>

          {/* Progress Tracker for current topic */}
          {courseProgress && (
            <ProgressTracker
              completedTopics={courseProgress.completedTopics}
              inProgressTopics={courseProgress.inProgressTopics}
              totalTopics={courseProgress.totalTopics}
              completionPercentage={courseProgress.completionPercentage}
              timeSpentByTopic={topicTimeSpent}
              currentTopicId={selectedTopic}
              currentTopicTimeSpent={currentTopicTimeSpent}
            />
          )}

          <div className="grid gap-4 mb-6">
            {resources.map((resource) => (
              <Card
                key={resource.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleResourceClick(resource)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      resource.type === 'video' ? 'bg-red-100' :
                      resource.type === 'text' ? 'bg-blue-100' :
                      'bg-green-100'
                    }`}>
                      {resource.type === 'video' && <Video className="w-6 h-6 text-red-600" />}
                      {resource.type === 'text' && <FileText className="w-6 h-6 text-blue-600" />}
                      {(resource.type === 'interactive' || resource.type === 'quiz') && (
                        <Play className="w-6 h-6 text-green-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{resource.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span className="capitalize">{resource.type === 'interactive' ? '互动练习' : resource.type === 'quiz' ? '测验' : resource.type === 'video' ? '视频' : '文本'}</span>
                        {resource.duration && <span>{resource.duration} 分钟</span>}
                      </div>
                    </div>
                  </div>
                  <Button variant="outline">
                    开始学习
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Related Topics and Recommendations */}
          {topicDetails && (
            <RelatedTopics
              recommendations={recommendations.filter(rec => rec.topic.id !== selectedTopic)}
              prerequisites={topicDetails.prerequisites}
              onTopicClick={handleTopicClick}
            />
          )}
        </div>
      </div>
    )
  }

  // Topic list view
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">课程学习</h1>
          <p className="text-gray-600">系统化学习羽毛球知识和技能</p>
        </div>

        {/* Progress Tracker */}
        {courseProgress && (
          <ProgressTracker
            completedTopics={courseProgress.completedTopics}
            inProgressTopics={courseProgress.inProgressTopics}
            totalTopics={courseProgress.totalTopics}
            completionPercentage={courseProgress.completionPercentage}
            timeSpentByTopic={topicTimeSpent}
          />
        )}

        {/* Topic List */}
        <div className="grid gap-4 mb-6">
          {topics.map((topic) => {
            const isCompleted = courseProgress?.completedTopics.includes(topic.id)
            const isInProgress = courseProgress?.inProgressTopics.includes(topic.id)
            
            return (
              <Card
                key={topic.id}
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleTopicClick(topic.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isCompleted ? 'bg-green-100' : isInProgress ? 'bg-yellow-100' : 'bg-blue-100'
                    }`}>
                      {isCompleted ? (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      ) : (
                        <BookOpen className="w-6 h-6 text-blue-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{topic.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span className="flex items-center">
                          <Video className="w-4 h-4 mr-1" />
                          {topic.resources} 个资源
                        </span>
                        {topicTimeSpent[topic.id] && (
                          <span className="flex items-center text-purple-600">
                            已学习 {topicTimeSpent[topic.id]} 分钟
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button variant={isCompleted ? 'outline' : 'primary'}>
                    {isCompleted ? '复习' : isInProgress ? '继续学习' : '开始学习'}
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <RelatedTopics
            recommendations={recommendations}
            onTopicClick={handleTopicClick}
          />
        )}
      </div>
    </div>
  )
}
