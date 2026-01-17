'use client'

import { useState, useEffect, useCallback } from 'react'
import { AlertTriangle, CheckCircle2, Play, Clock, ChevronDown, ChevronUp, Lightbulb, Target, Zap } from 'lucide-react'
import { apiClient } from '@/lib/api'

// 类型定义
interface Mistake {
  id: string
  name: string
  category: string
  description: string
}

interface Correction {
  id: string
  name: string
  method: string
}

interface Drill {
  id: string
  name: string
  duration_min: number
  intensity: '低' | '中' | '高'
  setup: string
}

interface CorrectionSuggestion {
  mistake: Mistake
  correction: Correction
  recommendedDrills: Drill[]
  priority: number
}

interface CorrectionCardProps {
  errorTags: string[]
  skillId?: string
  onDrillClick?: (drill: Drill) => void
  className?: string
}

// 获取优先级颜色
const getPriorityColor = (priority: number): string => {
  if (priority >= 3) return 'border-red-400 bg-red-50'
  if (priority >= 2) return 'border-orange-400 bg-orange-50'
  return 'border-yellow-400 bg-yellow-50'
}

const getPriorityBadge = (priority: number): { text: string; color: string } => {
  if (priority >= 3) return { text: '高优先', color: 'bg-red-100 text-red-700' }
  if (priority >= 2) return { text: '中优先', color: 'bg-orange-100 text-orange-700' }
  return { text: '低优先', color: 'bg-yellow-100 text-yellow-700' }
}

const getIntensityColor = (intensity: string): string => {
  switch (intensity) {
    case '高': return 'text-red-600'
    case '中': return 'text-yellow-600'
    case '低': return 'text-green-600'
    default: return 'text-gray-600'
  }
}

export function CorrectionCard({
  errorTags,
  skillId,
  onDrillClick,
  className = ''
}: CorrectionCardProps) {
  const [loading, setLoading] = useState(true)
  const [suggestions, setSuggestions] = useState<CorrectionSuggestion[]>([])
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0)
  const [completedDrills, setCompletedDrills] = useState<Set<string>>(new Set())

  const fetchSuggestions = useCallback(async () => {
    if (errorTags.length === 0) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      let res
      if (skillId) {
        res = await apiClient.post<CorrectionSuggestion[]>(
          `/knowledge-graph/skill-corrections/${skillId}`,
          { errorTags }
        )
      } else {
        res = await apiClient.post<CorrectionSuggestion[]>(
          '/knowledge-graph/corrections',
          { errorTags }
        )
      }
      
      if (res.success && res.data) {
        // 按优先级排序
        const sorted = [...res.data].sort((a, b) => b.priority - a.priority)
        setSuggestions(sorted)
      }
    } catch (err) {
      console.error('Failed to fetch correction suggestions:', err)
    } finally {
      setLoading(false)
    }
  }, [errorTags, skillId])

  useEffect(() => {
    fetchSuggestions()
  }, [fetchSuggestions])

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index)
  }

  const handleDrillComplete = (drillId: string) => {
    setCompletedDrills(prev => {
      const newSet = new Set(prev)
      if (newSet.has(drillId)) {
        newSet.delete(drillId)
      } else {
        newSet.add(drillId)
      }
      return newSet
    })
  }

  if (loading) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-500 text-sm">分析纠错建议...</p>
          </div>
        </div>
      </div>
    )
  }

  if (errorTags.length === 0) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-32 text-center">
          <div>
            <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-2" />
            <p className="text-gray-600">动作标准，没有检测到错误</p>
          </div>
        </div>
      </div>
    )
  }

  if (suggestions.length === 0) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-32 text-center">
          <div>
            <Lightbulb className="w-10 h-10 text-yellow-500 mx-auto mb-2" />
            <p className="text-gray-600">暂无针对性纠错建议</p>
            <p className="text-gray-400 text-sm mt-1">请继续练习，系统会持续分析</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-gray-800 flex items-center">
          <Target className="w-5 h-5 mr-2 text-orange-500" />
          纠错建议
        </h3>
        <span className="text-sm text-gray-500">
          检测到 {suggestions.length} 个问题
        </span>
      </div>

      {/* 错误标签 */}
      <div className="flex flex-wrap gap-2">
        {errorTags.map((tag, idx) => (
          <span
            key={idx}
            className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium"
          >
            <AlertTriangle className="w-3 h-3 inline mr-1" />
            {tag}
          </span>
        ))}
      </div>

      {/* 建议列表 */}
      <div className="space-y-3">
        {suggestions.map((suggestion, index) => {
          const isExpanded = expandedIndex === index
          const priorityBadge = getPriorityBadge(suggestion.priority)
          
          return (
            <div
              key={suggestion.mistake.id}
              className={`rounded-xl border-l-4 overflow-hidden transition-all ${getPriorityColor(suggestion.priority)}`}
            >
              {/* 头部 */}
              <div
                className="p-4 cursor-pointer hover:bg-white/50 transition-colors"
                onClick={() => toggleExpand(index)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-800">{suggestion.mistake.name}</h4>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityBadge.color}`}>
                        {priorityBadge.text}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{suggestion.mistake.description}</p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </div>
              </div>

              {/* 展开内容 */}
              {isExpanded && (
                <div className="px-4 pb-4 space-y-4">
                  {/* 纠正方法 */}
                  <div className="bg-white rounded-lg p-3">
                    <h5 className="font-medium text-green-700 mb-2 flex items-center text-sm">
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      纠正方法：{suggestion.correction.name}
                    </h5>
                    <p className="text-sm text-gray-600">{suggestion.correction.method}</p>
                  </div>

                  {/* 推荐练习 */}
                  {suggestion.recommendedDrills.length > 0 && (
                    <div>
                      <h5 className="font-medium text-blue-700 mb-2 flex items-center text-sm">
                        <Zap className="w-4 h-4 mr-1" />
                        推荐练习
                      </h5>
                      <div className="space-y-2">
                        {suggestion.recommendedDrills.map(drill => {
                          const isCompleted = completedDrills.has(drill.id)
                          return (
                            <div
                              key={drill.id}
                              className={`bg-white rounded-lg p-3 border transition-all ${
                                isCompleted ? 'border-green-300 bg-green-50' : 'border-gray-200'
                              }`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-gray-800 text-sm">{drill.name}</span>
                                    <span className="flex items-center text-xs text-gray-500">
                                      <Clock className="w-3 h-3 mr-0.5" />
                                      {drill.duration_min}分钟
                                    </span>
                                    <span className={`text-xs ${getIntensityColor(drill.intensity)}`}>
                                      强度: {drill.intensity}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-500">{drill.setup}</p>
                                </div>
                                <div className="flex items-center gap-2 ml-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      onDrillClick?.(drill)
                                    }}
                                    className="p-1.5 bg-blue-100 hover:bg-blue-200 rounded-lg text-blue-600 transition-colors"
                                    title="开始练习"
                                  >
                                    <Play className="w-4 h-4" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      handleDrillComplete(drill.id)
                                    }}
                                    className={`p-1.5 rounded-lg transition-colors ${
                                      isCompleted
                                        ? 'bg-green-100 text-green-600'
                                        : 'bg-gray-100 hover:bg-gray-200 text-gray-400'
                                    }`}
                                    title={isCompleted ? '已完成' : '标记完成'}
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* 完成进度 */}
      {completedDrills.size > 0 && (
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center justify-between">
            <span className="text-green-700 font-medium text-sm">
              已完成 {completedDrills.size} 个练习
            </span>
            <button
              onClick={() => setCompletedDrills(new Set())}
              className="text-xs text-green-600 hover:text-green-800"
            >
              重置
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default CorrectionCard
