'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, BookOpen, Target, ClipboardCheck, Dumbbell, BarChart3, FileText, Play, CheckCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

interface Lesson {
  id: string
  weekNumber: number
  title: string
  technique: string
}

interface Course {
  id: string
  name: string
  lessons: Lesson[]
}

interface Progress {
  lessonId: string
  completedSteps: string[]
  currentStep: string
}

export default function LearnPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null)
  const [progressMap, setProgressMap] = useState<Record<string, Progress>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCourses()
    fetchProgress()
  }, [])

  const fetchCourses = async () => {
    try {
      const res = await apiClient.get<{ courses: Course[] }>('/courses')
      if (res.success && res.data) {
        setCourses(res.data.courses)
        if (res.data.courses.length > 0 && res.data.courses[0].lessons.length > 0) {
          setCurrentLesson(res.data.courses[0].lessons[0])
        }
      }
    } catch (error) {
      console.error('Failed to fetch courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchProgress = async () => {
    try {
      const res = await apiClient.get<{ progress: Progress[] }>('/learning/progress')
      if (res.success && res.data) {
        const map: Record<string, Progress> = {}
        res.data.progress.forEach(p => { map[p.lessonId] = p })
        setProgressMap(map)
      }
    } catch (error) {
      console.error('Failed to fetch progress:', error)
    }
  }

  const isLessonCompleted = (lessonId: string) => {
    const p = progressMap[lessonId]
    if (!p) return false
    const steps = typeof p.completedSteps === 'string' ? JSON.parse(p.completedSteps) : p.completedSteps
    return steps.length >= 6 // BOPPPS 6步骤
  }

  const getLessonProgress = (lessonId: string) => {
    const p = progressMap[lessonId]
    if (!p) return 0
    const steps = typeof p.completedSteps === 'string' ? JSON.parse(p.completedSteps) : p.completedSteps
    return Math.round((steps.length / 6) * 100)
  }

  const isStepCompleted = (stepId: string) => {
    if (!currentLesson) return false
    const p = progressMap[currentLesson.id]
    if (!p) return false
    const steps = typeof p.completedSteps === 'string' ? JSON.parse(p.completedSteps) : p.completedSteps
    return steps.includes(stepId.toUpperCase())
  }

  const bopppsSteps = [
    { id: 'introduction', name: '导入', desc: '课程引入与背景', icon: BookOpen, color: 'from-blue-400 to-blue-600' },
    { id: 'objectives', name: '目标', desc: '学习目标设定', icon: Target, color: 'from-emerald-400 to-emerald-600' },
    { id: 'pretest', name: '前测', desc: '知识水平测试', icon: ClipboardCheck, color: 'from-amber-400 to-orange-500' },
    { id: 'practice', name: '训练', desc: '技能练习与实践', icon: Dumbbell, color: 'from-violet-400 to-violet-600' },
    { id: 'posttest', name: '后测', desc: '学习效果检验', icon: BarChart3, color: 'from-rose-400 to-rose-600' },
    { id: 'summary', name: '总结', desc: '知识点回顾', icon: FileText, color: 'from-cyan-400 to-cyan-600' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8 overflow-y-auto">
      {/* 顶部导航 */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => router.push('/student')} className="p-2 -ml-2">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="font-bold text-gray-800">我的学习</h1>
          <div className="w-9" />
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* 周课时选择 */}
        {courses.length > 0 && courses[0].lessons.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-3">📅 选择课时</h3>
            <div className="grid grid-cols-4 gap-2">
              {courses[0].lessons.map((lesson) => (
                <button 
                  key={lesson.id} 
                  onClick={() => setCurrentLesson(lesson)}
                  className={`p-3 rounded-xl text-center transition-all relative ${
                    currentLesson?.id === lesson.id 
                      ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30' 
                      : isLessonCompleted(lesson.id)
                        ? 'bg-green-100 text-green-700 border border-green-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {isLessonCompleted(lesson.id) && currentLesson?.id !== lesson.id && (
                    <CheckCircle className="w-4 h-4 absolute top-1 right-1 text-green-500" />
                  )}
                  <p className="text-lg font-bold">{lesson.weekNumber}</p>
                  <p className="text-xs mt-0.5 opacity-80">周</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 当前课程信息 */}
        {currentLesson && (
          <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                  第{currentLesson.weekNumber}周
                </span>
                <h2 className="text-xl font-bold text-white mt-2">{currentLesson.title}</h2>
                <p className="text-blue-200 text-sm mt-1">{currentLesson.technique}</p>
              </div>
              <button 
                onClick={() => router.push(`/student/lesson/${currentLesson.id}`)}
                className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
              >
                <Play className="w-7 h-7 text-blue-600 ml-0.5" />
              </button>
            </div>
          </div>
        )}

        {/* BOPPPS学习流程 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-800">📚 学习流程</h3>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">BOPPPS模式</span>
          </div>
          <div className="space-y-3">
            {bopppsSteps.map((step, i) => {
              const completed = isStepCompleted(step.id)
              return (
                <div 
                  key={step.id}
                  onClick={() => currentLesson && router.push(`/student/lesson/${currentLesson.id}?step=${step.id}`)}
                  className={`flex items-center p-3 rounded-xl cursor-pointer transition-colors group ${
                    completed ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100 active:bg-gray-200'
                  }`}
                >
                  <div className={`w-12 h-12 bg-gradient-to-br ${step.color} rounded-xl flex items-center justify-center shadow-md mr-4 group-hover:scale-105 transition-transform`}>
                    <step.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-800">{step.name}</h4>
                    <p className="text-xs text-gray-500">{step.desc}</p>
                  </div>
                  {completed ? (
                    <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-white" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <span className="text-xs text-gray-500 font-medium">{i + 1}</span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* 全部课时列表 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-3">📖 全部课时</h3>
          <div className="space-y-2">
            {courses[0]?.lessons.map((lesson) => {
              const completed = isLessonCompleted(lesson.id)
              const progress = getLessonProgress(lesson.id)
              return (
                <div 
                  key={lesson.id}
                  onClick={() => {
                    setCurrentLesson(lesson)
                    router.push(`/student/lesson/${lesson.id}`)
                  }}
                  className={`flex items-center p-3 rounded-xl cursor-pointer transition-all ${
                    currentLesson?.id === lesson.id 
                      ? 'bg-blue-50 border border-blue-200' 
                      : completed
                        ? 'bg-green-50 border border-green-100'
                        : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center mr-3 ${
                    completed
                      ? 'bg-green-500 text-white'
                      : currentLesson?.id === lesson.id 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-200 text-gray-600'
                  }`}>
                    {completed ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="font-bold text-sm">{lesson.weekNumber}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800 text-sm">{lesson.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-gray-500">{lesson.technique}</p>
                      {progress > 0 && !completed && (
                        <span className="text-xs text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">{progress}%</span>
                      )}
                    </div>
                  </div>
                  {currentLesson?.id === lesson.id && !completed && (
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">当前</span>
                  )}
                  {completed && (
                    <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">已完成</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
