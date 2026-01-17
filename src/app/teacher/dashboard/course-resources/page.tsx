'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { 
  ArrowLeft, BookOpen, Video, FileQuestion, Layers,
  Clock, Play, HelpCircle, GraduationCap, Folder
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { apiClient } from '@/lib/api'

const COLORS = ['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#f97316', '#eab308']
const DIFFICULTY_COLORS = ['#22c55e', '#eab308', '#ef4444']

interface CourseResourcesStats {
  courses: {
    total: number
    list: { id: string; name: string; description: string | null; lessonCount: number }[]
  }
  lessons: { total: number }
  videos: {
    total: number
    totalDuration: number
    byCategory: { category: string; count: number; duration: number }[]
  }
  questions: {
    total: number
    byDifficulty: { difficulty: string; count: number }[]
    byTechnique: { technique: string; count: number }[]
  }
}

export default function CourseResourcesDetailPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<CourseResourcesStats | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'videos' | 'questions'>('overview')

  const fetchData = useCallback(async () => {
    try {
      setLoading(true)
      const res = await apiClient.get<CourseResourcesStats>('/dashboard/course-resources-stats')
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

  // 格式化时长
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    }
    return `${minutes}分钟`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">加载课程资源数据...</p>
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
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">课程资源详情</h1>
                  <p className="text-gray-600 text-sm">教学资源库管理</p>
                </div>
              </div>
            </div>

            {/* Tab 切换 */}
            <div className="flex bg-white rounded-xl p-1">
              {[
                { id: 'overview', label: '总览', icon: <Layers className="w-4 h-4" /> },
                { id: 'courses', label: '课程', icon: <GraduationCap className="w-4 h-4" /> },
                { id: 'videos', label: '视频', icon: <Video className="w-4 h-4" /> },
                { id: 'questions', label: '题库', icon: <FileQuestion className="w-4 h-4" /> },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-amber-500 text-gray-900'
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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                icon={<Video className="w-6 h-6" />}
                label="视频资源"
                value={stats.videos.total}
                color="orange"
                description={formatDuration(stats.videos.totalDuration)}
              />
              <MetricCard
                icon={<FileQuestion className="w-6 h-6" />}
                label="题库数量"
                value={stats.questions.total}
                color="red"
                description="练习题目"
              />
            </div>

            {/* 图表区域 */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* 视频分类分布 */}
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <Video className="w-5 h-5 text-orange-600" />
                  视频分类分布
                </h3>
                <div className="h-64">
                  {stats.videos.byCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.videos.byCategory}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="count"
                          nameKey="category"
                        >
                          {stats.videos.byCategory.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        />
                        <Legend formatter={(value) => <span className="text-gray-700 text-sm">{value}</span>} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-500">
                      暂无视频数据
                    </div>
                  )}
                </div>
              </div>

              {/* 题目难度分布 */}
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                  <FileQuestion className="w-5 h-5 text-red-600" />
                  题目难度分布
                </h3>
                <div className="h-64">
                  {stats.questions.byDifficulty.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.questions.byDifficulty}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="difficulty" stroke="#6b7280" fontSize={12} />
                        <YAxis stroke="#6b7280" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                        />
                        <Bar dataKey="count" name="题目数">
                          {stats.questions.byDifficulty.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={DIFFICULTY_COLORS[index % DIFFICULTY_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full flex items-center justify-center text-gray-500">
                      暂无题目数据
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 题目技术分布 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-4 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-purple-600" />
                题目技术分布
              </h3>
              <div className="h-64">
                {stats.questions.byTechnique.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.questions.byTechnique} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis type="number" stroke="#6b7280" fontSize={12} />
                      <YAxis dataKey="technique" type="category" stroke="#6b7280" fontSize={11} width={80} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                      />
                      <Bar dataKey="count" fill="#a855f7" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    暂无题目数据
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 课程 Tab */}
        {activeTab === 'courses' && stats && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">课程列表 ({stats.courses.total})</h2>
            </div>
            
            {stats.courses.list.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {stats.courses.list.map((course, i) => (
                  <div key={i} className="bg-white/50 rounded-2xl border border-gray-200 p-6 hover:border-amber-500/50 transition-colors">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-amber-600" />
                      </div>
                      <div>
                        <h3 className="text-gray-900 font-bold">{course.name}</h3>
                        <p className="text-gray-600 text-sm">{course.lessonCount} 课时</p>
                      </div>
                    </div>
                    {course.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                    )}
                    <div className="flex items-center gap-2 text-gray-500 text-xs">
                      <Folder className="w-4 h-4" />
                      <span>ID: {course.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-12 text-center">
                <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600">暂无课程数据</p>
              </div>
            )}
          </div>
        )}

        {/* 视频 Tab */}
        {activeTab === 'videos' && stats && (
          <div className="space-y-8">
            {/* 视频统计 */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Video className="w-6 h-6 text-orange-600" />
                  <span className="text-gray-600">视频总数</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.videos.total}</p>
              </div>
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-6 h-6 text-blue-600" />
                  <span className="text-gray-600">总时长</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{formatDuration(stats.videos.totalDuration)}</p>
              </div>
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Folder className="w-6 h-6 text-purple-600" />
                  <span className="text-gray-600">分类数</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.videos.byCategory.length}</p>
              </div>
            </div>

            {/* 视频分类详情 */}
            <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
              <h3 className="text-gray-900 font-bold mb-6 flex items-center gap-2">
                <Play className="w-5 h-5 text-orange-600" />
                视频分类详情
              </h3>
              {stats.videos.byCategory.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stats.videos.byCategory.map((cat, i) => (
                    <div key={i} className="bg-gray-50/50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${COLORS[i % COLORS.length]}20` }}
                        >
                          <Video className="w-5 h-5" style={{ color: COLORS[i % COLORS.length] }} />
                        </div>
                        <div>
                          <h4 className="text-gray-900 font-medium">{cat.category}</h4>
                          <p className="text-gray-600 text-sm">{cat.count} 个视频</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500 text-xs">
                        <Clock className="w-3 h-3" />
                        <span>{formatDuration(cat.duration)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  暂无视频数据
                </div>
              )}
            </div>
          </div>
        )}

        {/* 题库 Tab */}
        {activeTab === 'questions' && stats && (
          <div className="space-y-8">
            {/* 题库统计 */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <FileQuestion className="w-6 h-6 text-red-600" />
                  <span className="text-gray-600">题目总数</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.questions.total}</p>
              </div>
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Layers className="w-6 h-6 text-green-600" />
                  <span className="text-gray-600">难度级别</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.questions.byDifficulty.length}</p>
              </div>
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Folder className="w-6 h-6 text-purple-600" />
                  <span className="text-gray-600">技术分类</span>
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.questions.byTechnique.length}</p>
              </div>
            </div>

            {/* 难度分布 */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4">难度分布</h3>
                {stats.questions.byDifficulty.length > 0 ? (
                  <div className="space-y-3">
                    {stats.questions.byDifficulty.map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: DIFFICULTY_COLORS[i % DIFFICULTY_COLORS.length] }}
                        />
                        <span className="text-gray-700 flex-1">难度 {item.difficulty}</span>
                        <span className="text-gray-900 font-bold">{item.count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">暂无数据</p>
                )}
              </div>

              <div className="bg-white/50 rounded-2xl border border-gray-200 p-6">
                <h3 className="text-gray-900 font-bold mb-4">技术分类</h3>
                {stats.questions.byTechnique.length > 0 ? (
                  <div className="space-y-3">
                    {stats.questions.byTechnique.map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[i % COLORS.length] }}
                        />
                        <span className="text-gray-700 flex-1">{item.technique}</span>
                        <span className="text-gray-900 font-bold">{item.count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">暂无数据</p>
                )}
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
  color,
  description
}: { 
  icon: React.ReactNode
  label: string
  value: string | number
  color: string
  description: string
}) {
  const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/30', text: 'text-amber-600' },
    yellow: { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-600' },
    orange: { bg: 'bg-orange-500/10', border: 'border-orange-500/30', text: 'text-orange-600' },
    red: { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-600' },
  }

  const colors = colorMap[color] || colorMap.amber

  return (
    <div className={`${colors.bg} ${colors.border} border rounded-2xl p-5`}>
      <div className={`${colors.text} mb-3`}>{icon}</div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-gray-900 font-medium">{label}</div>
      <div className="text-gray-600 text-sm mt-1">{description}</div>
    </div>
  )
}
