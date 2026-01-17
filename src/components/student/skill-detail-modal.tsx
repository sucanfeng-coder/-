'use client'

import { useState, useEffect, useCallback } from 'react'
import { X, BookOpen, Zap, AlertTriangle, Clock, Play, CheckCircle2 } from 'lucide-react'
import { apiClient } from '@/lib/api'
import { 
  getMasteryColor, 
  getMasteryLabel, 
  formatMasteryPercent,
  getLevelBadgeClass,
  MASTERY_COLORS 
} from '@/lib/mastery-utils'

// 类型定义
interface Skill {
  id: string
  name: string
  level?: string
  description?: string
}

interface Drill {
  id: string
  name: string
  duration_min: number
  intensity: '低' | '中' | '高'
  setup: string
}

interface Lesson {
  id: string
  week: number
  title: string
  objectives: string
}

interface Mistake {
  id: string
  name: string
  description: string
  category?: string
}

export interface SkillDetailModalProps {
  skill: Skill & { mastery: number }
  onClose: () => void
  onStartPractice?: (skillId: string) => void
}

/**
 * 技能详情弹窗组件
 * 显示技能描述、相关练习、相关课时、常见错误
 */
export function SkillDetailModal({ skill, onClose, onStartPractice }: SkillDetailModalProps) {
  const [loading, setLoading] = useState(true)
  const [drills, setDrills] = useState<Drill[]>([])
  const [lessons, setLessons] = useState<Lesson[]>([])
  const [mistakes, setMistakes] = useState<Mistake[]>([])

  const colorKey = getMasteryColor(skill.mastery)
  const colors = MASTERY_COLORS[colorKey]

  const fetchSkillDetails = useCallback(async () => {
    try {
      setLoading(true)
      
      // 并行获取相关数据
      const [lessonsRes, mistakesRes] = await Promise.all([
        apiClient.get<{ skills: Skill[], lessons: Lesson[] }>(`/knowledge-graph/skill-lessons/${skill.id}`).catch(() => null),
        apiClient.get<Mistake[]>(`/knowledge-graph/mistakes/${skill.id}`).catch(() => null),
      ])

      if (lessonsRes?.success && lessonsRes.data) {
        setLessons(lessonsRes.data.lessons || [])
      }
      
      if (mistakesRes?.success && mistakesRes.data) {
        setMistakes(mistakesRes.data)
      }
    } catch (err) {
      console.error('Failed to fetch skill details:', err)
    } finally {
      setLoading(false)
    }
  }, [skill.id])

  useEffect(() => {
    fetchSkillDetails()
  }, [fetchSkillDetails])

  const getIntensityColor = (intensity: string): string => {
    switch (intensity) {
      case '高': return 'text-red-600'
      case '中': return 'text-yellow-600'
      case '低': return 'text-green-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[85vh] overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className={`p-6 ${colors.bg}`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-xl font-bold text-gray-800">
                  {skill.name}
                </h2>
                {skill.level && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadgeClass(skill.level)}`}>
                    {skill.level}
                  </span>
                )}
              </div>
              {skill.description && (
                <p className="text-sm text-gray-600">{skill.description}</p>
              )}
            </div>
            <button 
              onClick={onClose}
              className="p-1 hover:bg-white/50 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* 掌握度 */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">掌握度</span>
              <span className={`font-bold ${colors.text}`}>
                {formatMasteryPercent(skill.mastery)} - {getMasteryLabel(skill.mastery)}
              </span>
            </div>
            <div className="h-3 bg-white/50 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${colors.progress}`}
                style={{ width: `${Math.min(skill.mastery * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="p-6 overflow-y-auto max-h-[50vh] space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              {/* 相关课时 */}
              {lessons.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <BookOpen className="w-4 h-4 mr-2 text-blue-500" />
                    相关课时
                  </h3>
                  <div className="space-y-2">
                    {lessons.slice(0, 3).map(lesson => (
                      <div key={lesson.id} className="p-3 bg-blue-50 rounded-lg">
                        <div className="font-medium text-blue-800 text-sm">
                          第{lesson.week}周: {lesson.title}
                        </div>
                        <div className="text-xs text-blue-600 mt-1 line-clamp-2">
                          {lesson.objectives}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 推荐练习 */}
              {drills.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <Zap className="w-4 h-4 mr-2 text-yellow-500" />
                    推荐练习
                  </h3>
                  <div className="space-y-2">
                    {drills.slice(0, 3).map(drill => (
                      <div key={drill.id} className="p-3 bg-yellow-50 rounded-lg">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-yellow-800 text-sm">{drill.name}</span>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="flex items-center text-gray-600">
                              <Clock className="w-3 h-3 mr-1" />
                              {drill.duration_min}分钟
                            </span>
                            <span className={getIntensityColor(drill.intensity)}>
                              {drill.intensity}
                            </span>
                          </div>
                        </div>
                        <div className="text-xs text-yellow-700 mt-1">{drill.setup}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 常见错误 */}
              {mistakes.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-2 text-orange-500" />
                    常见错误
                  </h3>
                  <div className="space-y-2">
                    {mistakes.slice(0, 3).map(mistake => (
                      <div key={mistake.id} className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                        <div className="font-medium text-orange-800 text-sm">{mistake.name}</div>
                        <div className="text-xs text-orange-600 mt-1 line-clamp-2">
                          {mistake.description}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 空状态 */}
              {lessons.length === 0 && drills.length === 0 && mistakes.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <BookOpen className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>暂无更多详情</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="p-4 border-t bg-gray-50">
          <button
            onClick={() => {
              onStartPractice?.(skill.id)
              onClose()
            }}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-green-500 text-white rounded-xl font-medium hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5" />
            开始练习
          </button>
        </div>
      </div>
    </div>
  )
}

export default SkillDetailModal
