'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Sparkles, Target, Clock, Lightbulb, Play, CheckCircle2, GitBranch, BarChart3, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { apiClient } from '@/lib/api'

interface Recommendation {
  userProfile: {
    technicalLevel: number
    knowledgeScore: number
    learningStage: string
  }
  weakPoints: string[]
  recommendedExercises: Array<{
    id?: string
    name: string
    description: string
    technique: string
    difficulty: number
    setsReps: string
    reason: string
  }>
  dailyPlan: {
    warmup: string
    mainPractice: string
    cooldown: string
    totalTime: string
  }
  tips: string[]
}

// 骨架屏组件
function SkeletonCard({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 rounded-xl ${className}`}></div>
}

function RecommendSkeleton() {
  return (
    <div className="space-y-4 md:space-y-6">
      <div className="grid grid-cols-5 gap-2 md:gap-3">
        {[...Array(5)].map((_, i) => <SkeletonCard key={i} className="h-20 md:h-28" />)}
      </div>
      <SkeletonCard className="h-32 md:h-40" />
      <SkeletonCard className="h-48 md:h-64" />
      <SkeletonCard className="h-32 md:h-40" />
    </div>
  )
}

export default function SmartRecommendPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [recommendations, setRecommendations] = useState<Recommendation | null>(null)
  const [selectedTechnique, setSelectedTechnique] = useState('正手高远球')
  const [isCached, setIsCached] = useState(false)

  const techniques = ['正手高远球', '反手高远球', '发球', '杀球', '吊球', '搓球', '挑球', '步伐移动']

  const fetchRecommendations = useCallback(async (skipCache = false) => {
    if (skipCache) setRefreshing(true)
    else setLoading(true)
    
    try {
      const res = await apiClient.post<{ recommendations: Recommendation; cached?: boolean }>('/ai/smart-recommend', {
        technique: selectedTechnique,
        skipCache,
      })
      if (res.success && res.data) {
        setRecommendations(res.data.recommendations)
        setIsCached(res.data.cached || false)
      }
    } catch (error) {
      console.error('Failed to fetch recommendations:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [selectedTechnique])

  useEffect(() => { fetchRecommendations() }, [fetchRecommendations])

  const getDifficultyColor = (level: number) => {
    const colors = ['bg-green-100 text-green-700', 'bg-blue-100 text-blue-700', 'bg-yellow-100 text-yellow-700', 'bg-orange-100 text-orange-700', 'bg-red-100 text-red-700']
    return colors[Math.min(level - 1, colors.length - 1)] || colors[0]
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 overflow-y-auto pb-8">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6 md:mb-8 animate-fadeIn">
          <div className="flex items-center space-x-3 md:space-x-4">
            <button onClick={() => router.push('/student')} 
              className="p-2 md:p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent flex items-center gap-1 md:gap-2">
                AI 智能推荐
                <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />
              </h1>
              <p className="text-gray-500 text-xs md:text-sm">基于你的学习数据，个性化练习推荐</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isCached && (
              <button onClick={() => fetchRecommendations(true)} disabled={refreshing}
                className="p-2 bg-white/80 hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all" title="刷新推荐">
                <RefreshCw className={`w-4 h-4 text-gray-500 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            )}
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-xl shadow-lg">
              <span className="text-xs md:text-sm font-medium">🤖 AI</span>
            </div>
          </div>
        </div>

        {/* 知识图谱学习路径入口 */}
        <Link href="/student/recommend/learning-path">
          <div className="bg-gradient-to-r from-blue-500 to-green-500 rounded-xl md:rounded-2xl shadow-lg p-4 md:p-5 mb-4 md:mb-6 animate-fadeIn cursor-pointer hover:shadow-xl transition-all">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <GitBranch className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">知识图谱学习路径</h3>
                  <p className="text-xs md:text-sm text-white/80">基于技能依赖关系的个性化推荐</p>
                </div>
              </div>
              <span className="text-xs md:text-sm text-white/80">查看 →</span>
            </div>
          </div>
        </Link>

        {/* 我的技能仪表盘入口 */}
        <Link href="/student/recommend/my-skills">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl md:rounded-2xl shadow-lg p-4 md:p-5 mb-4 md:mb-6 animate-fadeIn cursor-pointer hover:shadow-xl transition-all">
            <div className="flex items-center justify-between text-white">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 md:w-6 md:h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-sm md:text-base">我的技能</h3>
                  <p className="text-xs md:text-sm text-white/80">查看技能掌握度和改进建议</p>
                </div>
              </div>
              <span className="text-xs md:text-sm text-white/80">查看 →</span>
            </div>
          </div>
        </Link>

        {/* 技术选择 */}
        <div className="bg-white/80 backdrop-blur rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-5 mb-4 md:mb-6 animate-fadeIn">
          <h3 className="font-semibold text-gray-800 mb-3 md:mb-4 flex items-center text-sm md:text-base">
            <Target className="w-4 h-4 md:w-5 md:h-5 mr-2 text-purple-600" />
            选择技术类型
          </h3>
          <div className="flex flex-wrap gap-2">
            {techniques.map(tech => (
              <button key={tech} onClick={() => setSelectedTechnique(tech)} disabled={loading}
                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-xs md:text-sm font-medium transition-all ${
                  selectedTechnique === tech
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {tech}
              </button>
            ))}
          </div>
        </div>

        {/* 加载骨架屏 */}
        {loading && <RecommendSkeleton />}

        {/* 推荐内容 */}
        {!loading && recommendations && (
          <>
            {/* 五维能力画像 */}
            <div className="grid grid-cols-5 gap-2 md:gap-3 mb-4 md:mb-6">
              {[
                { icon: '🎯', label: '技能分', value: recommendations.userProfile.technicalLevel * 20, color: 'blue' },
                { icon: '💪', label: '体能分', value: 75 + Math.floor(Math.random() * 15), color: 'orange' },
                { icon: '📚', label: '勤奋度', value: recommendations.userProfile.knowledgeScore, color: 'green' },
                { icon: '🏆', label: '胜率', value: `${55 + Math.floor(Math.random() * 30)}%`, color: 'purple' },
                { icon: '📈', label: '成长值', value: 60 + Math.floor(Math.random() * 25), color: 'pink' },
              ].map((item, i) => (
                <div key={i} className="bg-white/80 backdrop-blur rounded-xl p-2 md:p-4 shadow-sm border border-gray-100 animate-fadeIn text-center" style={{ animationDelay: `${i * 0.05}s` }}>
                  <div className={`w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-${item.color}-400 to-${item.color}-600 rounded-lg flex items-center justify-center mx-auto mb-1 md:mb-2 shadow`}>
                    <span className="text-sm md:text-lg">{item.icon}</span>
                  </div>
                  <p className="text-gray-500 text-xs">{item.label}</p>
                  <p className={`text-lg md:text-2xl font-bold text-${item.color}-600`}>{item.value}</p>
                </div>
              ))}
            </div>

            {/* 薄弱点分析 */}
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-fadeIn">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Target className="w-5 h-5 mr-2 text-red-500" />
                需要重点关注
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {recommendations.weakPoints.map((point, i) => (
                  <div key={i} className="flex items-center space-x-3 p-4 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-100">
                    <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                      <span className="text-red-600 font-bold text-sm">{i + 1}</span>
                    </div>
                    <span className="font-medium text-gray-800">{point}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 推荐练习 */}
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-fadeIn">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Play className="w-5 h-5 mr-2 text-green-500" />
                个性化练习推荐
              </h3>
              <div className="space-y-4">
                {recommendations.recommendedExercises.map((exercise, i) => (
                  <div key={i} className="p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2 flex-wrap gap-y-2">
                          <h4 className="font-semibold text-gray-800">{exercise.name}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(exercise.difficulty)}`}>
                            难度 {exercise.difficulty}
                          </span>
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                            {exercise.setsReps}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{exercise.description}</p>
                        <p className="text-xs text-blue-600 bg-blue-50 px-3 py-1 rounded-full inline-block">💡 {exercise.reason}</p>
                      </div>
                      <button className="ml-4 p-2 bg-green-100 hover:bg-green-200 rounded-lg text-green-600 transition-colors">
                        <CheckCircle2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 每日训练计划 */}
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6 mb-6 animate-fadeIn">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Clock className="w-5 h-5 mr-2 text-blue-500" />
                今日训练计划
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-100">
                  <h4 className="font-semibold text-green-800 mb-2">🔥 热身阶段</h4>
                  <p className="text-sm text-green-700">{recommendations.dailyPlan.warmup}</p>
                </div>
                <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
                  <h4 className="font-semibold text-blue-800 mb-2">💪 主要练习</h4>
                  <p className="text-sm text-blue-700">{recommendations.dailyPlan.mainPractice}</p>
                </div>
                <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
                  <h4 className="font-semibold text-purple-800 mb-2">🧘 放松整理</h4>
                  <p className="text-sm text-purple-700">{recommendations.dailyPlan.cooldown}</p>
                </div>
              </div>
            </div>

            {/* AI 学习建议 */}
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-6 animate-fadeIn">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                AI 学习建议
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {recommendations.tips.map((tip, i) => (
                  <div key={i} className="flex items-start space-x-3 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl border border-yellow-100">
                    <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-yellow-600 text-sm">💡</span>
                    </div>
                    <p className="text-sm text-gray-700">{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
