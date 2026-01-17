'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, BookOpen, Target, CheckCircle2, Lock, Sparkles, ChevronRight, Clock, Zap, TrendingUp, AlertCircle, GitBranch } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiClient } from '@/lib/api'

// 知识图谱类型定义
interface Skill {
  id: string
  name: string
  level: '初级' | '中级' | '高级'
  description: string
}

interface SkillWithMastery extends Skill {
  mastery: number
  status: 'mastered' | 'learning' | 'locked' | 'available'
}

interface Lesson {
  id: string
  week: number
  title: string
  objectives: string
}

interface Drill {
  id: string
  name: string
  duration_min: number
  intensity: '低' | '中' | '高'
  setup: string
}

interface SkillRecommendation {
  skill: Skill
  reason: string
  prerequisitesMet: boolean
  relatedLesson?: Lesson
  estimatedDifficulty: number
}

interface LearningPath {
  currentSkills: SkillWithMastery[]
  recommendedNext: SkillRecommendation[]
  longTermPath: Skill[]
}

interface AvailableSkill {
  skill: Skill
  prerequisites: Skill[]
  relatedLessons: Lesson[]
  recommendedDrills: Drill[]
}

export default function LearningPathPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null)
  const [availableSkills, setAvailableSkills] = useState<AvailableSkill[]>([])
  const [selectedSkill, setSelectedSkill] = useState<AvailableSkill | null>(null)
  const [activeTab, setActiveTab] = useState<'recommended' | 'available' | 'mastered'>('recommended')

  // 获取当前用户ID (从localStorage)
  const getStudentId = useCallback(() => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('user')
      if (user) {
        try {
          return JSON.parse(user).id
        } catch {
          return null
        }
      }
    }
    return null
  }, [])

  const fetchLearningPath = useCallback(async () => {
    const studentId = getStudentId()
    if (!studentId) {
      setError('请先登录')
      setLoading(false)
      return
    }

    try {
      const res = await apiClient.get<LearningPath>(`/knowledge-graph/learning-path/${studentId}`)
      if (res.success && res.data) {
        setLearningPath(res.data)
      }
    } catch (err) {
      console.error('Failed to fetch learning path:', err)
      setError('获取学习路径失败，请稍后重试')
    }
  }, [getStudentId])

  const fetchAvailableSkills = useCallback(async () => {
    const studentId = getStudentId()
    if (!studentId) return

    try {
      const res = await apiClient.get<AvailableSkill[]>(`/knowledge-graph/available-skills/${studentId}`)
      if (res.success && res.data) {
        setAvailableSkills(res.data)
      }
    } catch (err) {
      console.error('Failed to fetch available skills:', err)
    }
  }, [getStudentId])

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      await Promise.all([fetchLearningPath(), fetchAvailableSkills()])
      setLoading(false)
    }
    loadData()
  }, [fetchLearningPath, fetchAvailableSkills])

  const getMasteryColor = (mastery: number) => {
    if (mastery >= 0.8) return 'text-green-600 bg-green-100'
    if (mastery >= 0.5) return 'text-blue-600 bg-blue-100'
    if (mastery >= 0.3) return 'text-yellow-600 bg-yellow-100'
    return 'text-gray-600 bg-gray-100'
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'mastered':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />
      case 'learning':
        return <TrendingUp className="w-5 h-5 text-blue-500" />
      case 'available':
        return <Zap className="w-5 h-5 text-yellow-500" />
      case 'locked':
        return <Lock className="w-5 h-5 text-gray-400" />
      default:
        return null
    }
  }

  const getLevelBadge = (level: string) => {
    const colors: Record<string, string> = {
      '初级': 'bg-green-100 text-green-700',
      '中级': 'bg-blue-100 text-blue-700',
      '高级': 'bg-purple-100 text-purple-700'
    }
    return colors[level] || 'bg-gray-100 text-gray-700'
  }

  const getIntensityColor = (intensity: string) => {
    const colors: Record<string, string> = {
      '低': 'text-green-600',
      '中': 'text-yellow-600',
      '高': 'text-red-600'
    }
    return colors[intensity] || 'text-gray-600'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">正在加载学习路径...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => router.push('/student')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6 md:mb-8">
          <div className="flex items-center space-x-3 md:space-x-4">
            <button
              onClick={() => router.push('/student')}
              className="p-2 md:p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent flex items-center gap-1 md:gap-2">
                学习路径推荐
                <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-blue-500" />
              </h1>
              <p className="text-gray-500 text-xs md:text-sm">基于知识图谱的个性化学习路径</p>
            </div>
          </div>
          <div className="bg-gradient-to-r from-blue-500 to-green-500 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-xl shadow-lg">
            <span className="text-xs md:text-sm font-medium">📊 知识图谱</span>
          </div>
        </div>

        {/* Tab 切换 */}
        <div className="bg-white/80 backdrop-blur rounded-xl shadow-sm border border-gray-100 p-1 mb-6 flex">
          <button
            onClick={() => setActiveTab('recommended')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'recommended'
                ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Target className="w-4 h-4 inline mr-1.5" />
            推荐学习
          </button>
          <button
            onClick={() => setActiveTab('available')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'available'
                ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Zap className="w-4 h-4 inline mr-1.5" />
            可学技能
          </button>
          <button
            onClick={() => setActiveTab('mastered')}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'mastered'
                ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white shadow'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
            已掌握
          </button>
        </div>

        {/* 我的技能仪表盘入口 */}
        <Link href="/student/recommend/my-skills">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl shadow-lg p-4 mb-6 cursor-pointer hover:shadow-xl transition-all">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">我的技能</h3>
                  <p className="text-xs text-white/80">查看技能掌握度和改进建议</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-white/80" />
            </div>
          </div>
        </Link>

        {/* 推荐学习 Tab */}
        {activeTab === 'recommended' && learningPath && (
          <div className="space-y-6">
            {/* 推荐技能列表 */}
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2 text-blue-500" />
                推荐下一步学习
              </h3>
              {learningPath.recommendedNext.length > 0 ? (
                <div className="space-y-4">
                  {learningPath.recommendedNext.map((rec, index) => (
                    <div
                      key={rec.skill.id}
                      className="p-4 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border border-blue-100 hover:shadow-md transition-all cursor-pointer"
                      onClick={() => {
                        const available = availableSkills.find(a => a.skill.id === rec.skill.id)
                        if (available) setSelectedSkill(available)
                      }}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <span className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                              {index + 1}
                            </span>
                            <h4 className="font-semibold text-gray-800">{rec.skill.name}</h4>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadge(rec.skill.level)}`}>
                              {rec.skill.level}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2 ml-9">{rec.skill.description}</p>
                          <div className="ml-9 flex items-center space-x-4 text-xs">
                            <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                              💡 {rec.reason}
                            </span>
                            {rec.relatedLesson && (
                              <span className="text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                📚 第{rec.relatedLesson.week}周: {rec.relatedLesson.title}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>暂无推荐技能，请继续学习当前技能</p>
                </div>
              )}
            </div>

            {/* 长期学习路径 */}
            {learningPath.longTermPath.length > 0 && (
              <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                  长期学习路径
                </h3>
                <div className="flex flex-wrap gap-2">
                  {learningPath.longTermPath.map((skill, index) => (
                    <div key={skill.id} className="flex items-center">
                      <span className="px-3 py-1.5 bg-gray-100 rounded-lg text-sm text-gray-700">
                        {skill.name}
                      </span>
                      {index < learningPath.longTermPath.length - 1 && (
                        <ChevronRight className="w-4 h-4 text-gray-400 mx-1" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 可学技能 Tab */}
        {activeTab === 'available' && (
          <div className="grid md:grid-cols-2 gap-4">
            {availableSkills.length > 0 ? (
              availableSkills.map(item => (
                <div
                  key={item.skill.id}
                  className="bg-white/80 backdrop-blur rounded-xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => setSelectedSkill(item)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                        {item.skill.name}
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadge(item.skill.level)}`}>
                          {item.skill.level}
                        </span>
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">{item.skill.description}</p>
                    </div>
                    <Zap className="w-5 h-5 text-yellow-500" />
                  </div>
                  {item.prerequisites.length > 0 && (
                    <div className="text-xs text-gray-500 mb-2">
                      前置技能: {item.prerequisites.map(p => p.name).join(', ')}
                    </div>
                  )}
                  {item.relatedLessons.length > 0 && (
                    <div className="text-xs text-blue-600">
                      📚 关联课时: {item.relatedLessons.map(l => l.title).join(', ')}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-12 text-gray-500">
                <Lock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>暂无可学习的新技能，请先完成当前技能的学习</p>
              </div>
            )}
          </div>
        )}

        {/* 已掌握技能 Tab */}
        {activeTab === 'mastered' && learningPath && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {learningPath.currentSkills.filter(s => s.status === 'mastered' || s.mastery >= 0.6).length > 0 ? (
              learningPath.currentSkills
                .filter(s => s.status === 'mastered' || s.mastery >= 0.6)
                .sort((a, b) => b.mastery - a.mastery)
                .map(skill => (
                  <div
                    key={skill.id}
                    className="bg-white/80 backdrop-blur rounded-xl shadow-sm border border-gray-100 p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(skill.status)}
                        <h4 className="font-semibold text-gray-800">{skill.name}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadge(skill.level)}`}>
                        {skill.level}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{skill.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">掌握度</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${getMasteryColor(skill.mastery)}`}>
                        {Math.round(skill.mastery * 100)}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-green-500 rounded-full transition-all"
                        style={{ width: `${skill.mastery * 100}%` }}
                      />
                    </div>
                  </div>
                ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>还没有掌握的技能，继续加油学习吧！</p>
              </div>
            )}
          </div>
        )}

        {/* 技能详情弹窗 */}
        {selectedSkill && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedSkill(null)}>
            <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                      {selectedSkill.skill.name}
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadge(selectedSkill.skill.level)}`}>
                        {selectedSkill.skill.level}
                      </span>
                    </h3>
                    <p className="text-gray-500 mt-1">{selectedSkill.skill.description}</p>
                  </div>
                  <button onClick={() => setSelectedSkill(null)} className="text-gray-400 hover:text-gray-600">
                    ✕
                  </button>
                </div>

                {/* 前置技能 */}
                {selectedSkill.prerequisites.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-700 mb-2 flex items-center">
                      <Lock className="w-4 h-4 mr-2 text-gray-500" />
                      前置技能
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedSkill.prerequisites.map(prereq => (
                        <span key={prereq.id} className="px-3 py-1 bg-gray-100 rounded-lg text-sm text-gray-700">
                          {prereq.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* 关联课时 */}
                {selectedSkill.relatedLessons.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-700 mb-2 flex items-center">
                      <BookOpen className="w-4 h-4 mr-2 text-blue-500" />
                      关联课时
                    </h4>
                    <div className="space-y-2">
                      {selectedSkill.relatedLessons.map(lesson => (
                        <div key={lesson.id} className="p-3 bg-blue-50 rounded-lg">
                          <div className="font-medium text-blue-800">第{lesson.week}周: {lesson.title}</div>
                          <div className="text-sm text-blue-600 mt-1">{lesson.objectives}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 推荐练习 */}
                {selectedSkill.recommendedDrills.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2 flex items-center">
                      <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                      推荐练习
                    </h4>
                    <div className="space-y-2">
                      {selectedSkill.recommendedDrills.map(drill => (
                        <div key={drill.id} className="p-3 bg-yellow-50 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-yellow-800">{drill.name}</span>
                            <div className="flex items-center space-x-2 text-xs">
                              <span className="flex items-center text-gray-600">
                                <Clock className="w-3 h-3 mr-1" />
                                {drill.duration_min}分钟
                              </span>
                              <span className={getIntensityColor(drill.intensity)}>
                                强度: {drill.intensity}
                              </span>
                            </div>
                          </div>
                          <div className="text-sm text-yellow-700 mt-1">{drill.setup}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setSelectedSkill(null)}
                  className="w-full mt-6 py-3 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  开始学习
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
