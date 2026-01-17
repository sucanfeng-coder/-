'use client'

import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Sparkles, RefreshCw, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { apiClient } from '@/lib/api'

// 动态导入技能图谱组件
const SkillGraphVisualization = dynamic(
  () => import('@/components/student/skill-graph').then(mod => mod.SkillGraphVisualization),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[500px] flex items-center justify-center bg-gray-50 rounded-xl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-gray-500">加载技能图谱中...</p>
        </div>
      </div>
    )
  }
)

// 类型定义
interface SkillNode {
  id: string
  name: string
  level: string
  mastery: number
  status: 'mastered' | 'learning' | 'locked' | 'available'
}

interface SkillEdge {
  source: string
  target: string
  type: 'prereq' | 'related' | 'contributes'
}

interface SkillGraph {
  nodes: SkillNode[]
  edges: SkillEdge[]
}

export default function SkillGraphPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [skillGraph, setSkillGraph] = useState<SkillGraph | null>(null)
  const [selectedNode, setSelectedNode] = useState<SkillNode | null>(null)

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

  const fetchSkillGraph = useCallback(async () => {
    const studentId = getStudentId()
    if (!studentId) {
      setError('请先登录')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const res = await apiClient.get<SkillGraph>(`/knowledge-graph/skill-graph/${studentId}`)
      if (res.success && res.data) {
        setSkillGraph(res.data)
      }
    } catch (err) {
      console.error('Failed to fetch skill graph:', err)
      setError('获取技能图谱失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [getStudentId])

  useEffect(() => {
    fetchSkillGraph()
  }, [fetchSkillGraph])

  const handleNodeClick = (node: SkillNode) => {
    setSelectedNode(node)
  }

  // 统计数据
  const stats = skillGraph ? {
    total: skillGraph.nodes.length,
    mastered: skillGraph.nodes.filter(n => n.status === 'mastered').length,
    learning: skillGraph.nodes.filter(n => n.status === 'learning').length,
    available: skillGraph.nodes.filter(n => n.status === 'available').length,
    locked: skillGraph.nodes.filter(n => n.status === 'locked').length,
    avgMastery: skillGraph.nodes.length > 0
      ? Math.round(skillGraph.nodes.reduce((sum, n) => sum + n.mastery, 0) / skillGraph.nodes.length * 100)
      : 0
  } : null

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
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => router.push('/student/recommend/learning-path')}
              className="p-2 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent flex items-center gap-2">
                技能图谱
                <Sparkles className="w-5 h-5 text-blue-500" />
              </h1>
              <p className="text-gray-500 text-xs md:text-sm">可视化展示你的技能掌握情况</p>
            </div>
          </div>
          <button
            onClick={fetchSkillGraph}
            disabled={loading}
            className="p-2 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* 统计卡片 */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
            <div className="bg-white/80 backdrop-blur rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
              <p className="text-xs text-gray-500">总技能数</p>
            </div>
            <div className="bg-white/80 backdrop-blur rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-2xl font-bold text-green-600">{stats.mastered}</p>
              <p className="text-xs text-gray-500">已掌握</p>
            </div>
            <div className="bg-white/80 backdrop-blur rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-2xl font-bold text-blue-600">{stats.learning}</p>
              <p className="text-xs text-gray-500">学习中</p>
            </div>
            <div className="bg-white/80 backdrop-blur rounded-xl p-4 shadow-sm border border-gray-100">
              <p className="text-2xl font-bold text-yellow-600">{stats.available}</p>
              <p className="text-xs text-gray-500">可学习</p>
            </div>
            <div className="bg-white/80 backdrop-blur rounded-xl p-4 shadow-sm border border-gray-100 col-span-2 md:col-span-1">
              <p className="text-2xl font-bold text-purple-600">{stats.avgMastery}%</p>
              <p className="text-xs text-gray-500">平均掌握度</p>
            </div>
          </div>
        )}

        {/* 技能图谱 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="w-full h-[500px] flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
                <p className="text-gray-500">加载技能图谱中...</p>
              </div>
            </div>
          ) : skillGraph ? (
            <SkillGraphVisualization
              data={skillGraph}
              onNodeClick={handleNodeClick}
              height={500}
              className="w-full h-[500px]"
            />
          ) : (
            <div className="w-full h-[500px] flex items-center justify-center">
              <p className="text-gray-500">暂无技能数据</p>
            </div>
          )}
        </div>

        {/* 使用说明 */}
        <div className="mt-6 bg-white/80 backdrop-blur rounded-xl shadow-sm border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-800 mb-3">使用说明</h3>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• 点击节点可查看技能详情</li>
            <li>• 拖拽可移动图谱视图</li>
            <li>• 滚轮可缩放图谱</li>
            <li>• 灰色实线箭头表示前置依赖关系</li>
            <li>• 紫色点划线箭头表示技能贡献于战术</li>
            <li>• 虚线表示相关技能关系</li>
            <li>• 节点外圈绿色弧线表示掌握度进度</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
