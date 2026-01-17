'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, Users, TrendingUp, Activity, Target, Award,
  BarChart3, PieChart as PieChartIcon, Calendar, Zap
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line, Area, AreaChart
} from 'recharts'
import { apiClient } from '@/lib/api'

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981']
const SKILL_COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6']

interface StudentLearningStats {
  totalStudents: number
  avgMastery: number
  totalSkillRecords: number
  totalPracticeAttempts: number
  avgPracticeScore: number
  activeStudentsLast7Days: number
  masteryDistribution: { range: string; count: number }[]
  skillMasteryStats: { skillId: string; skillName: string; avgMastery: number; studentCount: number }[]
  topStudents: any[]
}

export default function StudentLearningDetailPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<StudentLearningStats | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'progress'>('overview')

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const res = await apiClient.get<StudentLearningStats>('/dashboard/student-learning-stats')
      if (res.success && res.data) {
        setStats(res.data)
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
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载学情数据...</p>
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
                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                  <Users className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">学生学情详情</h1>
                  <p className="text-gray-600 text-sm">技能掌握度分析</p>
                </div>
              </div>
            </div>

            {/* Tab 切换 */}
            <div className="flex bg-white rounded-xl p-1">
              {[
                { id: 'overview', label: '总览', icon: <BarChart3 className="w-4 h-4" /> },
                { id: 'skills', label: '技能', icon: <Target className="w-4 h-4" /> },
                { id: 'progress', label: '进度', icon: <TrendingUp className="w-4 h-4" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-emerald-500 text-gray-900'
                      : 'text-gray-600 hover:text-gray-900'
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
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <MetricCard
                icon={<Users className="w-6 h-6" />}
                label="学生总数"
                value={stats.totalStudents}
                color="emerald"
              />
              <MetricCard
                icon={<TrendingUp className="w-6 h-6" />}
                label="平均掌握度"
                value={`${stats.avgMastery}%`}
                color="green"
              />
              <MetricCard
                icon={<Target className="w-6 h-6" />}
                label="技能记录"
                value={stats.totalSkillRecords}
                color="teal"
              />
              <MetricCard
                icon={<Activity className="w-6 h-6" />}
                label="练习次数"
                value={stats.totalPracticeAttempts}
                color="cyan"
              />
              <MetricCard
                icon={<Award className="w-6 h-6" />}
                label="平均得分"
                value={stats.avgPracticeScore}
                color="blue"
              />
              <MetricCard
                icon={<Calendar className="w-6 h-6" />}
                label="7日活跃"
                value={stats.activeStudentsLast7Days}
                color="indigo"
              />
            </div>

            {/* 图表区域 */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* 掌握度分布 */}
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5 text-emerald-600" />
                  掌握度分布
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.masteryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="count"
                        nameKey="range"
                      >
                        {stats.masteryDistribution.map((_, index) => (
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

              {/* 技能掌握排行 */}
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-teal-600" />
                  技能掌握排行
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.skillMasteryStats.slice(0, 8)} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" stroke="#6b7280" fontSize={12} domain={[0, 100]} />
                      <YAxis dataKey="skillName" type="category" stroke="#6b7280" fontSize={10} width={80} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        formatter={(value: number) => [`${value}%`, '平均掌握度']}
                      />
                      <Bar dataKey="avgMastery" fill="#10b981" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* 学情分析说明 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-600" />
                学情分析说明
              </h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h4 className="text-emerald-600 font-bold mb-2">数据来源</h4>
                  <p className="text-gray-600 text-sm">
                    学生技能掌握度数据来自 SQLite 数据库，记录每位学生对各项羽毛球技能的掌握情况。
                  </p>
                </div>
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h4 className="text-blue-600 font-bold mb-2">计算方式</h4>
                  <p className="text-gray-600 text-sm">
                    掌握度 = 命中数 / 总尝试数，通过多次练习记录累计计算，反映学生真实水平。
                  </p>
                </div>
                <div className="bg-gray-50/50 rounded-xl p-4">
                  <h4 className="text-purple-600 font-bold mb-2">应用场景</h4>
                  <p className="text-gray-600 text-sm">
                    用于个性化学习路径推荐、班级学情分析、教学效果评估等场景。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 技能 Tab */}
        {activeTab === 'skills' && stats && (
          <div className="space-y-8">
            {/* 技能掌握详情 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-emerald-600" />
                各技能掌握情况
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.skillMasteryStats.map((skill, i) => (
                  <div key={i} className="bg-gray-50/50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: SKILL_COLORS[i % SKILL_COLORS.length] }}
                        />
                        <span className="text-gray-900 font-medium">{skill.skillName}</span>
                      </div>
                      <span className="text-gray-600 text-sm">{skill.studentCount} 人</span>
                    </div>
                    <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${skill.avgMastery}%`,
                          backgroundColor: SKILL_COLORS[i % SKILL_COLORS.length]
                        }}
                      />
                    </div>
                    <div className="flex justify-between mt-2">
                      <span className="text-gray-500 text-xs">{skill.skillId}</span>
                      <span className="text-gray-900 font-bold">{skill.avgMastery}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 技能雷达图 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-4">技能掌握雷达图</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.skillMasteryStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="skillName" stroke="#6b7280" fontSize={10} angle={-30} textAnchor="end" height={60} />
                    <YAxis stroke="#6b7280" fontSize={12} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      formatter={(value: number) => [`${value}%`, '平均掌握度']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="avgMastery" 
                      stroke="#10b981" 
                      fill="#10b981" 
                      fillOpacity={0.3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* 进度 Tab */}
        {activeTab === 'progress' && stats && (
          <div className="space-y-8">
            {/* 学习进度概览 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                学习进度概览
              </h3>
              
              <div className="grid md:grid-cols-2 gap-6">
                {/* 掌握度分布柱状图 */}
                <div>
                  <h4 className="text-gray-700 text-sm mb-4">掌握度分布</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.masteryDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="range" stroke="#6b7280" fontSize={11} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        />
                        <Bar dataKey="count" name="学生数">
                          {stats.masteryDistribution.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 学习统计 */}
                <div className="space-y-4">
                  <h4 className="text-gray-700 text-sm">学习统计</h4>
                  <div className="space-y-3">
                    <StatRow label="总学生数" value={stats.totalStudents} color="emerald" />
                    <StatRow label="平均掌握度" value={`${stats.avgMastery}%`} color="green" />
                    <StatRow label="技能记录数" value={stats.totalSkillRecords} color="teal" />
                    <StatRow label="练习尝试数" value={stats.totalPracticeAttempts} color="cyan" />
                    <StatRow label="平均练习得分" value={stats.avgPracticeScore} color="blue" />
                    <StatRow label="7日活跃学生" value={stats.activeStudentsLast7Days} color="indigo" />
                  </div>
                </div>
              </div>
            </div>

            {/* 教学建议 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-600" />
                教学建议
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                  <h4 className="text-emerald-600 font-bold mb-2">优势技能</h4>
                  <p className="text-gray-700 text-sm">
                    {stats.skillMasteryStats.length > 0 
                      ? `${stats.skillMasteryStats[0].skillName} 掌握度最高 (${stats.skillMasteryStats[0].avgMastery}%)，可作为示范教学重点。`
                      : '暂无数据'}
                  </p>
                </div>
                <div className="bg-orange-500/10 border border-orange-500/30 rounded-xl p-4">
                  <h4 className="text-orange-600 font-bold mb-2">待提升技能</h4>
                  <p className="text-gray-700 text-sm">
                    {stats.skillMasteryStats.length > 0 
                      ? `${stats.skillMasteryStats[stats.skillMasteryStats.length - 1].skillName} 掌握度较低 (${stats.skillMasteryStats[stats.skillMasteryStats.length - 1].avgMastery}%)，建议加强练习。`
                      : '暂无数据'}
                  </p>
                </div>
              </div>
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
  color 
}: { 
  icon: React.ReactNode
  label: string
  value: string | number
  color: string
}) {
  const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', text: 'text-emerald-600' },
    green: { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-600' },
    teal: { bg: 'bg-teal-500/10', border: 'border-teal-500/30', text: 'text-teal-600' },
    cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/30', text: 'text-cyan-600' },
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/30', text: 'text-blue-600' },
    indigo: { bg: 'bg-indigo-500/10', border: 'border-indigo-500/30', text: 'text-indigo-600' },
  }

  const colors = colorMap[color] || colorMap.emerald

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-2xl p-4`}>
      <div className={`${colors.text} mb-2`}>{icon}</div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-gray-600 text-sm">{label}</div>
    </div>
  )
}

// 统计行组件
function StatRow({ label, value, color }: { label: string; value: string | number; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: 'bg-emerald-500',
    green: 'bg-green-500',
    teal: 'bg-teal-500',
    cyan: 'bg-cyan-500',
    blue: 'bg-blue-500',
    indigo: 'bg-indigo-500',
  }

  return (
    <div className="flex items-center justify-between bg-gray-50/50 rounded-lg p-3">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${colorMap[color] || 'bg-gray-500'}`} />
        <span className="text-gray-700 text-sm">{label}</span>
      </div>
      <span className="text-gray-900 font-bold">{value}</span>
    </div>
  )
}
