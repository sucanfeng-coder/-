'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { 
  Brain, Users, BookOpen, Database, GitBranch, Video, 
  FileQuestion, GraduationCap, Activity, TrendingUp,
  Layers, Target, Zap, ChevronRight
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts'
import { apiClient } from '@/lib/api'

interface DashboardData {
  knowledgeGraph: {
    totalNodes: number
    totalRelationships: number
    skills: number
    scenarios: number
    categories: number
    skillDistribution: { name: string; value: number }[]
  }
  studentLearning: {
    totalStudents: number
    avgMastery: number
    activeStudents: number
    totalSkillRecords: number
    masteryDistribution: { range: string; count: number }[]
  }
  courseResources: {
    totalCourses: number
    totalLessons: number
    totalVideos: number
    totalQuestions: number
    resourceDistribution: { category: string; videos: number; questions: number }[]
  }
  generatedAt: string
}

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e']
const MASTERY_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981']

export default function DashboardOverviewPage() {
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await apiClient.get<DashboardData>('/dashboard/overview')
      if (res.success && res.data) {
        setData(res.data)
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载数据中...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">数据加载失败</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* 标题 */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-3">
          <Database className="w-8 h-8 text-indigo-600" />
          智羽平台数据总览
        </h1>
        <p className="text-gray-600">知识图谱 · 学生学情 · 课程资源</p>
      </div>

      {/* 三大数据卡片 */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* 知识图谱 */}
        <Link 
          href="/teacher/dashboard/knowledge-graph"
          className="bg-white rounded-2xl p-6 border border-indigo-200 shadow-lg hover:border-indigo-300 hover:shadow-xl transition-all group block"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                <Brain className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">知识图谱</h2>
                <p className="text-gray-600 text-sm">Neo4j 图数据库</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <StatItem icon={<Layers />} label="总节点" value={data.knowledgeGraph.totalNodes} color="indigo" />
            <StatItem icon={<GitBranch />} label="关系数" value={data.knowledgeGraph.totalRelationships} color="purple" />
            <StatItem icon={<Target />} label="技能" value={data.knowledgeGraph.skills} color="violet" />
            <StatItem icon={<Zap />} label="场景" value={data.knowledgeGraph.scenarios} color="fuchsia" />
          </div>

          <div className="h-48">
            <p className="text-gray-600 text-sm mb-2 text-center">技能分类分布</p>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.knowledgeGraph.skillDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.knowledgeGraph.skillDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  labelStyle={{ color: '#111827' }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(value) => <span className="text-gray-700">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Link>

        {/* 学生学情 */}
        <Link 
          href="/teacher/dashboard/student-learning"
          className="bg-white rounded-2xl p-6 border border-emerald-200 shadow-lg hover:border-emerald-300 hover:shadow-xl transition-all group block"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">学生学情</h2>
                <p className="text-gray-600 text-sm">技能掌握度分析</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <StatItem icon={<Users />} label="学生总数" value={data.studentLearning.totalStudents} color="emerald" />
            <StatItem icon={<TrendingUp />} label="平均掌握" value={`${data.studentLearning.avgMastery}%`} color="green" />
            <StatItem icon={<Activity />} label="活跃学生" value={data.studentLearning.activeStudents} color="teal" />
            <StatItem icon={<Target />} label="技能记录" value={data.studentLearning.totalSkillRecords} color="cyan" />
          </div>

          <div className="h-48">
            <p className="text-gray-600 text-sm mb-2 text-center">掌握度分布</p>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.studentLearning.masteryDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" stroke="#6b7280" fontSize={12} />
                <YAxis dataKey="range" type="category" stroke="#6b7280" fontSize={11} width={60} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  labelStyle={{ color: '#111827' }}
                />
                <Bar dataKey="count" name="学生数">
                  {data.studentLearning.masteryDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={MASTERY_COLORS[index]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Link>

        {/* 课程资源 */}
        <Link 
          href="/teacher/dashboard/course-resources"
          className="bg-white rounded-2xl p-6 border border-amber-200 shadow-lg hover:border-amber-300 hover:shadow-xl transition-all group block"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">课程资源</h2>
                <p className="text-gray-600 text-sm">教学资源库</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-amber-600 group-hover:translate-x-1 transition-all" />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <StatItem icon={<BookOpen />} label="课程" value={data.courseResources.totalCourses} color="amber" />
            <StatItem icon={<GraduationCap />} label="课时" value={data.courseResources.totalLessons} color="yellow" />
            <StatItem icon={<Video />} label="视频" value={data.courseResources.totalVideos} color="orange" />
            <StatItem icon={<FileQuestion />} label="题库" value={data.courseResources.totalQuestions} color="red" />
          </div>

          <div className="h-48">
            <p className="text-gray-600 text-sm mb-2 text-center">资源分类统计</p>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.courseResources.resourceDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="category" stroke="#6b7280" fontSize={10} angle={-20} textAnchor="end" height={50} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  labelStyle={{ color: '#111827' }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: '12px' }}
                  formatter={(value) => <span className="text-gray-700">{value}</span>}
                />
                <Bar dataKey="videos" name="视频" fill="#f59e0b" />
                <Bar dataKey="questions" name="题目" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Link>
      </div>

      {/* 底部信息 */}
      <div className="text-center text-gray-500 text-sm">
        <p>数据更新时间: {new Date(data.generatedAt).toLocaleString('zh-CN')}</p>
        <p className="mt-1">智羽羽毛球 AI 伴学平台 © 2025</p>
      </div>
    </div>
  )
}

// 统计项组件
function StatItem({ 
  icon, 
  label, 
  value, 
  color 
}: { 
  icon: React.ReactNode
  label: string
  value: string | number
  color: string 
}) {
  const colorClasses: Record<string, string> = {
    indigo: 'text-indigo-600 bg-indigo-50',
    purple: 'text-purple-600 bg-purple-50',
    violet: 'text-violet-600 bg-violet-50',
    fuchsia: 'text-fuchsia-600 bg-fuchsia-50',
    emerald: 'text-emerald-600 bg-emerald-50',
    green: 'text-green-600 bg-green-50',
    teal: 'text-teal-600 bg-teal-50',
    cyan: 'text-cyan-600 bg-cyan-50',
    amber: 'text-amber-600 bg-amber-50',
    yellow: 'text-yellow-600 bg-yellow-50',
    orange: 'text-orange-600 bg-orange-50',
    red: 'text-red-600 bg-red-50',
  }

  return (
    <div className={`p-3 rounded-xl ${colorClasses[color]?.split(' ')[1] || 'bg-gray-100'}`}>
      <div className={`w-5 h-5 mb-1 ${colorClasses[color]?.split(' ')[0] || 'text-gray-600'}`}>
        {icon}
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-gray-600 text-xs">{label}</p>
    </div>
  )
}
