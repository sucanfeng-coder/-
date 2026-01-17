'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Target, AlertTriangle, Sparkles, RefreshCw, LayoutGrid, Globe2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { apiClient } from '@/lib/api'
import { sortSkillsByMastery } from '@/lib/mastery-utils'
import { MasteryCard } from '@/components/student/mastery-card'
import { RecommendationCard } from '@/components/student/recommendation-card'
import { SimpleCorrectionCard } from '@/components/student/simple-correction-card'
import { SkillDetailModal } from '@/components/student/skill-detail-modal'

// 动态导入知识星球组件
const KnowledgeGalaxy = dynamic(
  () => import('@/components/student/knowledge-galaxy'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 rounded-2xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500/30 border-t-purple-500 mx-auto mb-4"></div>
          <p className="text-purple-300">正在构建知识星球...</p>
        </div>
      </div>
    )
  }
)

// 类型定义
interface DashboardSkill {
  id: string
  name: string
  level: string
  description: string
  mastery: number
}

interface DashboardRecommendation {
  skill: DashboardSkill
  mastery: number
  reason: string
}

interface DashboardMistake {
  mistake: {
    id: string
    name: string
    description: string
    category?: string
  }
  correction: {
    id: string
    method: string
    steps: string[]
  } | null
  relatedSkill: {
    id: string
    name: string
  }
}

interface StudentDashboard {
  skills: DashboardSkill[]
  recommendations: DashboardRecommendation[]
  recentMistakes: DashboardMistake[]
}

interface SkillGraphData {
  nodes: Array<{
    id: string
    name: string
    level: string
    mastery: number
    status: 'mastered' | 'learning' | 'locked' | 'available'
    description?: string
  }>
  edges: Array<{
    source: string
    target: string
    type: 'prereq' | 'related' | 'contributes'
  }>
}

type ViewMode = 'cards' | 'galaxy'

export default function MySkillsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dashboard, setDashboard] = useState<StudentDashboard | null>(null)
  const [selectedSkill, setSelectedSkill] = useState<DashboardSkill | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('galaxy')
  const [graphData, setGraphData] = useState<SkillGraphData | null>(null)

  // 获取当前用户ID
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

  const fetchDashboard = useCallback(async () => {
    const studentId = getStudentId()
    if (!studentId) {
      setError('请先登录')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      // 并行获取仪表盘数据和图谱数据
      const [dashboardRes, graphRes] = await Promise.all([
        apiClient.get<StudentDashboard>(`/knowledge-graph/dashboard/${studentId}`),
        apiClient.get<SkillGraphData>(`/knowledge-graph/skill-graph/${studentId}`)
      ])
      
      if (dashboardRes.success && dashboardRes.data) {
        setDashboard(dashboardRes.data)
      }
      
      if (graphRes.success && graphRes.data) {
        setGraphData(graphRes.data)
      }
      
      if (!dashboardRes.success) {
        setError('获取数据失败')
      }
    } catch (err) {
      console.error('Failed to fetch dashboard:', err)
      setError('获取数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [getStudentId])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  const handleSkillClick = (skill: DashboardSkill) => {
    setSelectedSkill(skill)
  }

  const handleGalaxyNodeClick = (node: any) => {
    const skill = dashboard?.skills.find(s => s.id === node.id)
    if (skill) {
      setSelectedSkill(skill)
    }
  }

  const handleStartPractice = (skillId: string) => {
    router.push(`/student/practice?skill=${skillId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-500/30 border-t-purple-500 mx-auto"></div>
            <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-purple-400 animate-pulse" />
          </div>
          <p className="text-purple-300 mt-4">正在加载技能数据...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-700 mb-4">{error}</p>
          <div className="space-x-3">
            <button
              onClick={fetchDashboard}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              重试
            </button>
            <button
              onClick={() => router.push('/student')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              返回首页
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`min-h-screen ${viewMode === 'galaxy' ? 'bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900' : 'bg-gradient-to-br from-blue-50 via-white to-green-50'}`}>
      <div className={`container mx-auto px-4 py-6 ${viewMode === 'cards' ? 'max-w-2xl' : 'max-w-6xl'}`}>
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => router.push('/student')}
              className={`p-2 rounded-xl shadow-sm border transition-all hover:shadow-md ${
                viewMode === 'galaxy' 
                  ? 'bg-white/10 backdrop-blur border-white/20 hover:bg-white/20' 
                  : 'bg-white/80 backdrop-blur border-gray-100 hover:bg-white'
              }`}
            >
              <ArrowLeft className={`w-5 h-5 ${viewMode === 'galaxy' ? 'text-white' : 'text-gray-600'}`} />
            </button>
            <div>
              <h1 className={`text-lg md:text-xl font-bold flex items-center gap-2 ${
                viewMode === 'galaxy' 
                  ? 'text-white' 
                  : 'bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent'
              }`}>
                我的技能
                <Sparkles className={`w-4 h-4 ${viewMode === 'galaxy' ? 'text-purple-400' : 'text-blue-500'}`} />
              </h1>
              <p className={`text-xs ${viewMode === 'galaxy' ? 'text-purple-300' : 'text-gray-500'}`}>
                {viewMode === 'galaxy' ? '探索你的知识星球' : '查看技能掌握情况'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* 视图切换 */}
            <div className={`flex rounded-xl p-1 ${
              viewMode === 'galaxy' 
                ? 'bg-white/10 backdrop-blur border border-white/20' 
                : 'bg-white/80 backdrop-blur border border-gray-100'
            }`}>
              <button
                onClick={() => setViewMode('galaxy')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'galaxy'
                    ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                title="知识星球"
              >
                <Globe2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`p-2 rounded-lg transition-all ${
                  viewMode === 'cards'
                    ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                    : viewMode === 'galaxy' ? 'text-white/60 hover:text-white' : 'text-gray-500 hover:text-gray-700'
                }`}
                title="卡片视图"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
            
            <button
              onClick={fetchDashboard}
              className={`p-2 rounded-xl shadow-sm border transition-all ${
                viewMode === 'galaxy' 
                  ? 'bg-white/10 backdrop-blur border-white/20 hover:bg-white/20' 
                  : 'bg-white/80 backdrop-blur border-gray-100 hover:bg-white'
              }`}
              title="刷新"
            >
              <RefreshCw className={`w-5 h-5 ${viewMode === 'galaxy' ? 'text-white' : 'text-gray-600'}`} />
            </button>
          </div>
        </div>

        {/* 知识星球视图 */}
        {viewMode === 'galaxy' && graphData && (
          <div className="mb-6">
            <KnowledgeGalaxy
              data={graphData}
              onNodeClick={handleGalaxyNodeClick}
              className="w-full"
            />
          </div>
        )}

        {/* 卡片视图 */}
        {viewMode === 'cards' && dashboard && (
          <div className="space-y-6">
            {/* 推荐练习区 */}
            {dashboard.recommendations.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-gray-800 mb-3 flex items-center">
                  <Target className="w-5 h-5 mr-2 text-blue-500" />
                  推荐练习
                </h2>
                <div className="space-y-3">
                  {dashboard.recommendations.map((rec, index) => (
                    <RecommendationCard
                      key={rec.skill.id}
                      skill={rec.skill}
                      mastery={rec.mastery}
                      reason={rec.reason}
                      index={index}
                      onClick={() => handleSkillClick(rec.skill)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 常见错误区 */}
            {dashboard.recentMistakes.length > 0 && (
              <section>
                <h2 className="text-base font-bold text-gray-800 mb-3 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                  需要改进
                </h2>
                <div className="grid gap-3">
                  {dashboard.recentMistakes.slice(0, 3).map((item) => (
                    <SimpleCorrectionCard
                      key={item.mistake.id}
                      mistake={item.mistake}
                      correction={item.correction}
                      relatedSkill={item.relatedSkill}
                      onClick={() => {
                        const skill = dashboard.skills.find(s => s.id === item.relatedSkill.id)
                        if (skill) handleSkillClick(skill)
                      }}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* 我的技能区 */}
            <section>
              <h2 className="text-base font-bold text-gray-800 mb-3 flex items-center">
                <Sparkles className="w-5 h-5 mr-2 text-green-500" />
                全部技能
                <span className="ml-2 text-sm font-normal text-gray-500">
                  ({dashboard.skills.length}个)
                </span>
              </h2>
              
              {dashboard.skills.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {sortSkillsByMastery(dashboard.skills).map((skill) => (
                    <MasteryCard
                      key={skill.id}
                      skill={skill}
                      mastery={skill.mastery}
                      onClick={() => handleSkillClick(skill)}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Sparkles className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>暂无技能数据</p>
                </div>
              )}
            </section>
          </div>
        )}

        {/* 星球视图下的推荐和错误提示 */}
        {viewMode === 'galaxy' && dashboard && (
          <div className="grid md:grid-cols-2 gap-4">
            {/* 推荐练习 */}
            {dashboard.recommendations.length > 0 && (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4">
                <h3 className="text-white font-bold mb-3 flex items-center">
                  <Target className="w-4 h-4 mr-2 text-blue-400" />
                  推荐练习
                </h3>
                <div className="space-y-2">
                  {dashboard.recommendations.slice(0, 3).map((rec) => (
                    <button
                      key={rec.skill.id}
                      onClick={() => handleSkillClick(rec.skill)}
                      className="w-full text-left p-3 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-white font-medium">{rec.skill.name}</span>
                        <span className="text-blue-400 text-sm">{Math.round(rec.mastery * 100)}%</span>
                      </div>
                      <p className="text-white/50 text-xs mt-1">{rec.reason}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 需要改进 */}
            {dashboard.recentMistakes.length > 0 && (
              <div className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4">
                <h3 className="text-white font-bold mb-3 flex items-center">
                  <AlertTriangle className="w-4 h-4 mr-2 text-orange-400" />
                  需要改进
                </h3>
                <div className="space-y-2">
                  {dashboard.recentMistakes.slice(0, 3).map((item) => (
                    <button
                      key={item.mistake.id}
                      onClick={() => {
                        const skill = dashboard.skills.find(s => s.id === item.relatedSkill.id)
                        if (skill) handleSkillClick(skill)
                      }}
                      className="w-full text-left p-3 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-orange-300 font-medium">{item.mistake.name}</span>
                        <span className="text-white/50 text-xs">{item.relatedSkill.name}</span>
                      </div>
                      {item.correction && (
                        <p className="text-white/50 text-xs mt-1 truncate">{item.correction.method}</p>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 技能详情弹窗 */}
        {selectedSkill && (
          <SkillDetailModal
            skill={selectedSkill}
            onClose={() => setSelectedSkill(null)}
            onStartPractice={handleStartPractice}
          />
        )}
      </div>
    </div>
  )
}
