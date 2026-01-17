'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, BookOpen, Clock, Calendar, Target, ChevronDown, CheckCircle2, Play, Star, Sparkles, Lock, Award } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

interface Course {
  id: string
  name: string
  description: string
  level: string
  totalWeeks: number
  hoursPerWeek: number
  lessonCount: { low: number; high: number } | number
}

interface Skill {
  id: string
  name: string
  level: string
  description?: string
  properties?: { id: string; name: string; level: string; description?: string }
}

interface Lesson {
  id: string
  name: string
  description: string
  week: number
  duration: number
  objectives?: string[]
}

interface LessonWithSkills {
  lesson: Lesson
  skills: Skill[]
  prerequisites: Skill[]
}

interface CoursePlan {
  courseId: string
  lessons: LessonWithSkills[]
}

export default function CoursesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null)
  const [coursePlan, setCoursePlan] = useState<CoursePlan | null>(null)
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await apiClient.get<Course[]>('/knowledge-graph/courses')
      if (res.success && res.data) {
        setCourses(res.data)
        if (res.data.length > 0) setSelectedCourse(res.data[0])
      }
    } catch (err) {
      console.error('Failed to fetch courses:', err)
      setError('加载课程失败，请刷新重试')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchCoursePlan = useCallback(async (courseId: string) => {
    try {
      const res = await apiClient.get<CoursePlan>(`/knowledge-graph/course-plan/${courseId}`)
      if (res.success && res.data) setCoursePlan(res.data)
    } catch (err) {
      console.error('Failed to fetch course plan:', err)
    }
  }, [])

  useEffect(() => { fetchCourses() }, [fetchCourses])
  useEffect(() => { if (selectedCourse) fetchCoursePlan(selectedCourse.id) }, [selectedCourse, fetchCoursePlan])

  const getLevelText = (level: string) => {
    switch (level) {
      case 'beginner': return '初级'
      case 'intermediate': return '中级'
      case 'advanced': return '高级'
      default: return level
    }
  }

  const getLessonCount = (count: Course['lessonCount']) => typeof count === 'number' ? count : count?.low || 0
  const getSkillName = (skill: Skill) => skill.properties?.name || skill.name || skill.id
  const getWeekStatus = (week: number) => week <= 4 ? 'completed' : week === 5 ? 'current' : 'locked'

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-gray-500">加载课程数据...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center p-6">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">😕</span>
          </div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button onClick={fetchCourses} className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors">
            重新加载
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 overflow-y-auto pb-8">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-gray-100">
        <div className="container mx-auto px-4 py-3 max-w-4xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button onClick={() => router.push('/student')} className="p-2 hover:bg-gray-100 rounded-xl transition-all">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <h1 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                课程计划
              </h1>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>{selectedCourse?.totalWeeks || 16}周课程</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-4 max-w-4xl">
        {/* 课程概览卡片 */}
        {selectedCourse && (
          <div className="bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-600 rounded-2xl p-5 mb-4 shadow-xl shadow-blue-500/20">
            <div className="flex items-start justify-between mb-3">
              <span className="text-xs px-2 py-1 rounded-full bg-white/20 text-white font-medium">
                {getLevelText(selectedCourse.level)}
              </span>
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🏸</span>
              </div>
            </div>
            <h2 className="text-white font-bold text-xl mb-2">{selectedCourse.name}</h2>
            <p className="text-blue-100 text-sm mb-4 line-clamp-2">{selectedCourse.description}</p>
            <div className="flex items-center gap-3 text-white/90 text-sm">
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <Calendar className="w-4 h-4" />{selectedCourse.totalWeeks}周
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <Clock className="w-4 h-4" />{selectedCourse.hoursPerWeek}h/周
              </span>
              <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-lg">
                <BookOpen className="w-4 h-4" />{getLessonCount(selectedCourse.lessonCount)}课
              </span>
            </div>
          </div>
        )}

        {/* 周课时列表 */}
        {coursePlan && coursePlan.lessons.length > 0 ? (
          <div className="space-y-3">
            {coursePlan.lessons.map((item) => {
              const status = getWeekStatus(item.lesson.week)
              const isExpanded = expandedWeek === item.lesson.week
              
              return (
                <div key={item.lesson.id} className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all ${status === 'current' ? 'border-blue-300 shadow-blue-100' : 'border-gray-100'}`}>
                  <button onClick={() => setExpandedWeek(isExpanded ? null : item.lesson.week)} className="w-full p-4 flex items-center justify-between hover:bg-gray-50/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                        status === 'completed' ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white' 
                        : status === 'current' ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white animate-pulse'
                        : 'bg-gray-100 text-gray-400'
                      }`}>
                        {status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : status === 'locked' ? <Lock className="w-5 h-5" /> : item.lesson.week}
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            status === 'current' ? 'bg-blue-100 text-blue-600' : status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                          }`}>第{item.lesson.week}周</span>
                          {status === 'current' && <span className="text-xs text-blue-500 font-medium">进行中</span>}
                        </div>
                        <h4 className={`font-bold ${status === 'locked' ? 'text-gray-400' : 'text-gray-800'}`}>{item.lesson.name}</h4>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" />{item.lesson.duration}分钟</span>
                      <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 border-t border-gray-100 bg-gray-50/50">
                      <p className="text-gray-600 text-sm mt-3 mb-4">{item.lesson.description}</p>
                      
                      {item.lesson.objectives && item.lesson.objectives.length > 0 && (
                        <div className="mb-4">
                          <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                            <Target className="w-4 h-4 text-green-500" />学习目标
                          </h5>
                          <div className="space-y-2">
                            {item.lesson.objectives.map((obj, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-gray-600 bg-white p-2 rounded-lg">
                                <CheckCircle2 className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" /><span>{obj}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {item.skills && item.skills.length > 0 && (
                        <div className="mb-4">
                          <h5 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                            <Star className="w-4 h-4 text-amber-500" />涉及技能
                          </h5>
                          <div className="flex flex-wrap gap-2">
                            {item.skills.map((skill, i) => (
                              <span key={i} className="px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-lg text-xs font-medium border border-blue-100">
                                {getSkillName(skill)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <button onClick={() => router.push('/student/learn')} disabled={status === 'locked'}
                        className={`w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                          status === 'locked' ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]'
                        }`}>
                        {status === 'locked' ? <><Lock className="w-4 h-4" />完成前置课程后解锁</> 
                        : status === 'completed' ? <><Award className="w-4 h-4" />复习本课</> 
                        : <><Play className="w-4 h-4" />开始学习</>}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">暂无课程安排</p>
          </div>
        )}
      </div>
    </div>
  )
}
