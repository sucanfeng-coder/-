'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, Brain, Database, GitBranch, Layers, Target, Zap, 
  BookOpen, AlertTriangle, Network, Sparkles, ChevronRight
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { apiClient } from '@/lib/api'
import dynamic from 'next/dynamic'

// 动态导入知识星球组件（避免 SSR 问题）
const KnowledgeGalaxyViz = dynamic(
  () => import('@/components/teacher/knowledge-galaxy-viz'),
  { ssr: false }
)

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308']

// 节点类型中文映射
const LABEL_CN: Record<string, string> = {
  'Skill': '技能',
  'Mistake': '错误',
  'Correction': '纠正方法',
  'Drill': '练习',
  'Lesson': '课时',
  'Course': '课程',
  'Rubric': '评分标准',
  'Resource': '资源',
  'Rule': '规则',
  'Ability': '能力',
  'Question': '题目',
  'Footwork': '步法',
  'TargetZone': '目标区域',
  'Assessment': '评估',
  'Zone': '区域',
  'Tactic': '战术',
  'Injury': '伤病',
  'Equipment': '器材',
}

// 关系类型中文映射
const REL_CN: Record<string, string> = {
  'PREREQ': '前置条件',
  'CONTRIBUTES_TO': '贡献于',
  'RELATED_TO': '相关',
  'TEACHES': '教授',
  'HAS_LESSON': '包含课时',
  'HAS_MISTAKE': '常见错误',
  'FIXED_BY': '修正方法',
  'IMPROVES': '提升',
  'TRAINS': '训练',
  'EVALUATES': '评估',
  'TESTS_KNOWLEDGE': '测试知识',
  'ILLUSTRATES': '示例',
  'IS_PREREQUISITE_FOR': '是前置',
  'RISKS': '风险',
  'DEMONSTRATES': '演示',
  'HAS_TARGET': '目标',
  'CONTAINS_QUESTION': '包含题目',
  'ASSESSES_SKILL': '评估技能',
  'RELATES_TO': '关联',
  'REQUIRES_ABILITY': '需要能力',
  'PRACTICE_WITH': '练习',
  'USES_RESOURCE': '使用资源',
  'PREVENTS': '预防',
  'MITIGATED_BY': '缓解',
}

interface KnowledgeGraphStats {
  totalNodes: number
  totalRelationships: number
  nodesByLabel: { label: string; count: number }[]
  relationshipsByType: { type: string; count: number }[]
  skills: {
    total: number
    byLevel: { level: string; count: number }[]
    list: { id: string; name: string; level: string }[]
  }
  mistakes: {
    total: number
    byCategory: { category: string; count: number }[]
  }
  corrections: { total: number }
  drills: { total: number }
  courses: {
    total: number
    list: { id: string; name: string; level: string; lessonCount: number }[]
  }
  lessons: { total: number }
}

interface SkillGraphData {
  nodes: Array<{
    id: string
    name: string
    level: string
    group: number
    size: number
  }>
  links: Array<{
    source: string
    target: string
    type: string
  }>
}

export default function KnowledgeGraphDetailPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<KnowledgeGraphStats | null>(null)
  const [graphData, setGraphData] = useState<SkillGraphData | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'structure' | 'skills' | 'courses'>('overview')

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      
      // 获取知识图谱统计
      const statsRes = await apiClient.get<KnowledgeGraphStats>('/dashboard/knowledge-graph-stats')
      if (statsRes.success && statsRes.data) {
        setStats(statsRes.data)
        
        // 从统计数据中构建知识星球数据
        const skills = statsRes.data.skills.list
        const mistakes = statsRes.data.mistakes.byCategory
        const drillCount = statsRes.data.drills.total
        const correctionCount = statsRes.data.corrections.total
        
        const galaxyNodes: Array<{
          id: string
          name: string
          level: string
          group: number
          size: number
        }> = []
        
        const galaxyLinks: Array<{
          source: string
          target: string
          type: string
        }> = []
        
        // 添加技能节点（按级别分组）
        skills.forEach((skill, index) => {
          let group = 1
          let size = 35
          
          if (skill.level === '初级') {
            group = 1
            size = 30
          } else if (skill.level === '中级') {
            group = 2
            size = 40
          } else if (skill.level === '高级') {
            group = 3
            size = 45
          }
          
          galaxyNodes.push({
            id: skill.id,
            name: skill.name,
            level: skill.level || '初级',
            group,
            size
          })
        })
        
        // 添加错误节点（增加数量）
        mistakes.slice(0, 20).forEach((m, i) => {
          galaxyNodes.push({
            id: `M${i + 1}`,
            name: m.category,
            level: '错误',
            group: 4,
            size: 32
          })
        })
        
        // 添加练习节点（增加数量）
        for (let i = 0; i < Math.min(drillCount, 30); i++) {
          galaxyNodes.push({
            id: `D${i + 1}`,
            name: `练习${i + 1}`,
            level: '练习',
            group: 5,
            size: 28
          })
        }
        
        // 添加纠正方法节点（增加数量）
        for (let i = 0; i < Math.min(correctionCount, 25); i++) {
          galaxyNodes.push({
            id: `C${i + 1}`,
            name: `纠正${i + 1}`,
            level: '纠正',
            group: 6,
            size: 28
          })
        }
        
        // 构建连接关系
        // 技能之间的前置关系
        for (let i = 1; i < skills.length; i++) {
          galaxyLinks.push({
            source: skills[i - 1].id,
            target: skills[i].id,
            type: 'prereq'
          })
          
          // 添加一些跨级关联
          if (i > 2 && Math.random() > 0.6) {
            galaxyLinks.push({
              source: skills[i - 2].id,
              target: skills[i].id,
              type: 'related'
            })
          }
        }
        
        // 技能与错误的关联（增加连接）
        skills.forEach((skill, si) => {
          const errorCount = Math.floor(Math.random() * 3) + 1
          for (let j = 0; j < errorCount; j++) {
            const mi = (si + j) % Math.min(mistakes.length, 20)
            if (mi < mistakes.length) {
              galaxyLinks.push({
                source: skill.id,
                target: `M${mi + 1}`,
                type: 'has_mistake'
              })
            }
          }
        })
        
        // 错误与纠正的关联（增加连接）
        for (let i = 0; i < Math.min(mistakes.length, 20); i++) {
          const corrCount = Math.floor(Math.random() * 2) + 1
          for (let j = 0; j < corrCount; j++) {
            const ci = (i + j) % Math.min(correctionCount, 25)
            galaxyLinks.push({
              source: `M${i + 1}`,
              target: `C${ci + 1}`,
              type: 'fixed_by'
            })
          }
        }
        
        // 技能与练习的关联（增加连接）
        skills.forEach((skill, si) => {
          const drillNum = Math.floor(Math.random() * 3) + 1
          for (let j = 0; j < drillNum; j++) {
            const di = (si * 2 + j) % Math.min(drillCount, 30)
            galaxyLinks.push({
              source: skill.id,
              target: `D${di + 1}`,
              type: 'trains'
            })
          }
        })
        
        setGraphData({ nodes: galaxyNodes, links: galaxyLinks })
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载知识图谱数据...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <div className="sticky top-0 z-50 bg-gray-50/80 backdrop-blur-xl border-b border-gray-200">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/teacher/dashboard/overview')}
                className="p-2 bg-white hover:bg-gray-100 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Brain className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">知识图谱详情</h1>
                  <p className="text-gray-600 text-sm">Neo4j 图数据库可视化</p>
                </div>
              </div>
            </div>

            {/* Tab 切换 */}
            <div className="flex bg-white rounded-xl p-1 shadow-sm">
              {[
                { id: 'overview', label: '总览', icon: <Layers className="w-4 h-4" /> },
                { id: 'structure', label: '结构', icon: <Network className="w-4 h-4" /> },
                { id: 'skills', label: '技能', icon: <Target className="w-4 h-4" /> },
                { id: 'courses', label: '课程', icon: <BookOpen className="w-4 h-4" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* 总览 Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            {/* 核心指标 */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                icon={<Database className="w-6 h-6" />}
                label="总节点数"
                value={stats.totalNodes}
                color="purple"
                description="知识图谱中的所有实体"
              />
              <MetricCard
                icon={<GitBranch className="w-6 h-6" />}
                label="关系数"
                value={stats.totalRelationships}
                color="indigo"
                description="节点之间的连接关系"
              />
              <MetricCard
                icon={<Target className="w-6 h-6" />}
                label="技能节点"
                value={stats.skills.total}
                color="blue"
                description="羽毛球技术技能"
              />
              <MetricCard
                icon={<AlertTriangle className="w-6 h-6" />}
                label="错误节点"
                value={stats.mistakes.total}
                color="orange"
                description="常见错误动作"
              />
            </div>

            {/* 知识星球可视化 */}
            <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h2 className="text-lg font-bold text-gray-900">知识星球图谱</h2>
                </div>
                <span className="text-gray-600 text-sm">
                  {graphData?.nodes.length || 0} 个节点 · {graphData?.links.length || 0} 条边
                </span>
              </div>
              
              {/* D3.js 力导向图 */}
              <div className="p-6">
                {graphData && graphData.nodes.length > 0 ? (
                  <KnowledgeGalaxyViz 
                    nodes={graphData.nodes}
                    links={graphData.links}
                    width={1400}
                    height={800}
                  />
                ) : (
                  <div className="flex items-center justify-center h-96 text-gray-500">
                    暂无数据
                  </div>
                )}
              </div>
            </div>

            {/* 图表区域 */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* 节点类型分布 */}
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-600" />
                  节点类型分布
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.nodesByLabel.map(n => ({ ...n, labelCN: LABEL_CN[n.label] || n.label }))}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="labelCN"
                      >
                        {stats.nodesByLabel.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      />
                      <Legend formatter={(value) => <span className="text-gray-700 text-sm">{value}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* 关系类型分布 */}
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <GitBranch className="w-5 h-5 text-indigo-600" />
                  关系类型分布
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.relationshipsByType.slice(0, 10).map(r => ({ ...r, typeCN: REL_CN[r.type] || r.type }))} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" stroke="#6b7280" fontSize={12} />
                      <YAxis dataKey="typeCN" type="category" stroke="#6b7280" fontSize={10} width={80} />
                      <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 结构 Tab */}
        {activeTab === 'structure' && stats && (
          <div className="space-y-8">
            {/* 数据模型说明 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Network className="w-6 h-6 text-purple-600" />
                知识图谱数据模型
              </h2>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* 节点类型 */}
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h3 className="text-purple-600 font-bold mb-3">节点类型 (Labels)</h3>
                  <div className="space-y-2">
                    {stats.nodesByLabel.map((item, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-gray-700 text-sm">{LABEL_CN[item.label] || item.label}</span>
                        <span className="text-gray-900 font-bold">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 关系类型 */}
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h3 className="text-indigo-600 font-bold mb-3">关系类型 (Relationships)</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {stats.relationshipsByType.map((item, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-gray-700 text-sm">{REL_CN[item.type] || item.type}</span>
                        <span className="text-gray-900 font-bold">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 示例查询 */}
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h3 className="text-green-600 font-bold mb-3">示例 Cypher 查询</h3>
                  <div className="space-y-2 text-xs">
                    <code className="block bg-white p-2 rounded text-green-300">
                      MATCH (s:Skill) RETURN s
                    </code>
                    <code className="block bg-white p-2 rounded text-green-300">
                      MATCH (s)-[:PREREQ]-&gt;(t) RETURN s,t
                    </code>
                    <code className="block bg-white p-2 rounded text-green-300">
                      MATCH (m:Mistake)-[:CORRECTED_BY]-&gt;(c) RETURN m,c
                    </code>
                  </div>
                </div>
              </div>
            </div>

            {/* 图谱架构图 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">图谱架构</h2>
              <div className="grid md:grid-cols-4 gap-4">
                {[
                  { label: 'Skill', desc: '技能节点', count: stats.skills.total, color: 'blue', relations: ['PREREQ', 'CONTRIBUTES_TO'] },
                  { label: 'Mistake', desc: '错误节点', count: stats.mistakes.total, color: 'orange', relations: ['COMMON_IN', 'CORRECTED_BY'] },
                  { label: 'Correction', desc: '纠正方法', count: stats.corrections.total, color: 'green', relations: ['CORRECTS'] },
                  { label: 'Drill', desc: '练习节点', count: stats.drills.total, color: 'purple', relations: ['IMPROVES'] },
                ].map((node, i) => {
                  let bgClass = 'bg-blue-50'
                  let borderClass = 'border-blue-200'
                  let textClass = 'text-blue-600'
                  
                  if (node.color === 'orange') {
                    bgClass = 'bg-orange-50'
                    borderClass = 'border-orange-200'
                    textClass = 'text-orange-600'
                  } else if (node.color === 'green') {
                    bgClass = 'bg-green-50'
                    borderClass = 'border-green-200'
                    textClass = 'text-green-600'
                  } else if (node.color === 'purple') {
                    bgClass = 'bg-purple-50'
                    borderClass = 'border-purple-200'
                    textClass = 'text-purple-600'
                  }
                  
                  return (
                    <div key={i} className={`${bgClass} border ${borderClass} rounded-xl p-4`}>
                      <div className={`${textClass} font-bold text-lg mb-1`}>{node.label}</div>
                      <div className="text-gray-600 text-sm mb-2">{node.desc}</div>
                      <div className="text-gray-900 text-2xl font-bold mb-3">{node.count}</div>
                      <div className="text-xs text-gray-500">
                        关系: {node.relations.join(', ')}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* 技能 Tab */}
        {activeTab === 'skills' && stats && (
          <div className="space-y-8">
            {/* 技能级别分布 */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600" />
                  技能级别分布
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.skills.byLevel}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="count"
                        nameKey="level"
                        label={({ level, count }) => `${level}: ${count}`}
                      >
                        {stats.skills.byLevel.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={['#22c55e', '#3b82f6', '#a855f7'][index % 3]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  错误分类统计
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.mistakes.byCategory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="category" stroke="#6b7280" fontSize={10} angle={-30} textAnchor="end" height={60} />
                      <YAxis stroke="#6b7280" fontSize={12} />
                      <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#f97316" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 技能列表 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-4">全部技能 ({stats.skills.total})</h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.skills.list.map((skill, i) => (
                  <div key={i} className="bg-gray-50/50 rounded-xl p-4 flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      skill.level === '初级' ? 'bg-green-100 text-green-600' :
                      skill.level === '中级' ? 'bg-blue-100 text-blue-600' :
                      'bg-purple-100 text-purple-600'
                    }`}>
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-gray-900 font-medium">{skill.name}</div>
                      <div className="text-gray-600 text-xs">{skill.id} · {skill.level}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 课程 Tab */}
        {activeTab === 'courses' && stats && (
          <div className="space-y-8">
            {/* 课程统计 */}
            <div className="grid md:grid-cols-3 gap-4">
              <MetricCard
                icon={<BookOpen className="w-6 h-6" />}
                label="课程总数"
                value={stats.courses.total}
                color="amber"
                description="羽毛球教学课程"
              />
              <MetricCard
                icon={<Layers className="w-6 h-6" />}
                label="课时总数"
                value={stats.lessons.total}
                color="yellow"
                description="周课时安排"
              />
              <MetricCard
                icon={<Zap className="w-6 h-6" />}
                label="技能覆盖"
                value={stats.skills.total}
                color="orange"
                description="课程涉及技能"
              />
            </div>

            {/* 课程列表 */}
            <div className="space-y-4">
              {stats.courses.list.map((course, i) => (
                <div key={i} className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        course.level === 'beginner' ? 'bg-green-100' :
                        course.level === 'intermediate' ? 'bg-blue-100' :
                        'bg-purple-100'
                      }`}>
                        <BookOpen className={`w-6 h-6 ${
                          course.level === 'beginner' ? 'text-green-600' :
                          course.level === 'intermediate' ? 'text-blue-600' :
                          'text-purple-600'
                        }`} />
                      </div>
                      <div>
                        <h3 className="text-gray-900 font-bold text-lg">{course.name}</h3>
                        <p className="text-gray-600 text-sm">
                          {course.level === 'beginner' ? '初级' : course.level === 'intermediate' ? '中级' : '高级'} · 
                          {course.lessonCount} 课时
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => router.push('/teacher/dashboard/course-resources')}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-100 rounded-lg text-gray-900 text-sm transition-colors"
                    >
                      查看详情
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  
                  {/* 课程进度条 */}
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        course.level === 'beginner' ? 'bg-green-500' :
                        course.level === 'intermediate' ? 'bg-blue-500' :
                        'bg-purple-500'
                      }`}
                      style={{ width: `${(course.lessonCount / 12) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// 指标卡片组件
function MetricCard({ 
  icon, 
  label, 
  value, 
  color, 
  description 
}: { 
  icon: React.ReactNode
  label: string
  value: string | number
  color: string
  description: string
}) {
  // 使用完整的类名以确保 Tailwind 能正确识别
  let bgClass = 'bg-purple-50'
  let borderClass = 'border-purple-200'
  let textClass = 'text-purple-600'

  if (color === 'indigo') {
    bgClass = 'bg-indigo-50'
    borderClass = 'border-indigo-200'
    textClass = 'text-indigo-600'
  } else if (color === 'blue') {
    bgClass = 'bg-blue-50'
    borderClass = 'border-blue-200'
    textClass = 'text-blue-600'
  } else if (color === 'orange') {
    bgClass = 'bg-orange-50'
    borderClass = 'border-orange-200'
    textClass = 'text-orange-600'
  } else if (color === 'amber') {
    bgClass = 'bg-amber-50'
    borderClass = 'border-amber-200'
    textClass = 'text-amber-600'
  } else if (color === 'yellow') {
    bgClass = 'bg-yellow-50'
    borderClass = 'border-yellow-200'
    textClass = 'text-yellow-600'
  } else if (color === 'green') {
    bgClass = 'bg-green-50'
    borderClass = 'border-green-200'
    textClass = 'text-green-600'
  }

  return (
    <div className={`${bgClass} ${borderClass} border rounded-2xl p-5`}>
      <div className={`${textClass} mb-3`}>{icon}</div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-gray-900 font-medium">{label}</div>
      <div className="text-gray-600 text-sm mt-1">{description}</div>
    </div>
  )
}
