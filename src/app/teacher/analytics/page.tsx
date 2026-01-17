'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Users, AlertTriangle, TrendingUp, BookOpen, Sparkles, Target, Lightbulb } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { ClassCompareChart, SkillDistributionChart } from '@/components/charts/bar-chart'
import { ScoreTrendChart } from '@/components/charts/line-chart'
import { CompareRadarChart } from '@/components/charts/radar-chart'

interface ClassData { id: string; name: string; _count?: { students: number } }

interface FocusStudent {
  userId: string
  userName: string
  reason: string
  recommendation: string
  priority: 'high' | 'medium' | 'low'
  avgScore: number
  skillLevel: number
  participation: number
}

interface AnalyticsData {
  totalStudents: number
  averageKnowledgeScore: number
  skillLevelDistribution: { level: number; count: number }[]
  participationRate: number
  focusStudents: FocusStudent[]
  summary: {
    highPerformers: number
    needsSupport: number
    activeParticipants: number
  }
  studentScores?: { name: string; preScore: number; postScore: number }[]
  weeklyTrend?: { week: string; preScore: number; postScore: number }[]
  radarData?: {
    preTest: { subject: string; value: number }[]
    postTest: { subject: string; value: number }[]
  }
  weakPoints?: { name: string; percentage: number; icon: string }[]
}

export default function TeacherAnalyticsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [classes, setClasses] = useState<ClassData[]>([])
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)

  useEffect(() => { fetchClasses() }, [])

  useEffect(() => {
    if (selectedClass) {
      fetchAnalytics(selectedClass.id)
    }
  }, [selectedClass])

  const fetchClasses = async () => {
    try {
      const res = await apiClient.get<{ classes: ClassData[] }>('/classes')
      if (res.success && res.data && res.data.classes.length > 0) {
        setClasses(res.data.classes)
        setSelectedClass(res.data.classes[0])
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnalytics = async (classId: string) => {
    try {
      const res = await apiClient.get<AnalyticsData>(`/analytics/class/${classId}`)
      if (res.success && res.data) {
        setAnalytics(res.data)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    }
  }

  // 使用API返回的数据，如果没有则使用默认值
  const studentScores = analytics?.studentScores || [
    { name: '暂无数据', preScore: 0, postScore: 0 },
  ]

  const weeklyTrend = analytics?.weeklyTrend || [
    { week: '第1周', preScore: 0, postScore: 0 },
  ]

  const preTestData = analytics?.radarData?.preTest || [
    { subject: '基础知识', value: 0 },
    { subject: '技术理解', value: 0 },
    { subject: '规则掌握', value: 0 },
    { subject: '战术意识', value: 0 },
    { subject: '安全意识', value: 0 },
  ]
  
  const postTestData = analytics?.radarData?.postTest || [
    { subject: '基础知识', value: 0 },
    { subject: '技术理解', value: 0 },
    { subject: '规则掌握', value: 0 },
    { subject: '战术意识', value: 0 },
    { subject: '安全意识', value: 0 },
  ]

  const weakPoints = analytics?.weakPoints || [
    { name: '击球点位置', percentage: 45, icon: '🎯' },
    { name: '身体转体', percentage: 38, icon: '🔄' },
    { name: '步伐移动', percentage: 32, icon: '👟' },
  ]

  // 转换技能等级分布数据
  const skillDistribution = analytics?.skillLevelDistribution 
    ? [1, 2, 3, 4, 5].map(level => {
        const found = analytics.skillLevelDistribution.find(d => d.level === level)
        return { level: `${level}级`, count: found?.count || 0 }
      })
    : [
        { level: '1级', count: 0 },
        { level: '2级', count: 0 },
        { level: '3级', count: 0 },
        { level: '4级', count: 0 },
        { level: '5级', count: 0 },
      ]

  // 计算平均技能等级
  const avgSkillLevel = analytics?.skillLevelDistribution 
    ? (analytics.skillLevelDistribution.reduce((sum, d) => sum + d.level * d.count, 0) / 
       Math.max(1, analytics.skillLevelDistribution.reduce((sum, d) => sum + d.count, 0))).toFixed(1)
    : '0'

  const suggestions = [
    { icon: '⏱️', title: '时间分配建议', content: '建议本节课增加15分钟基础动作讲解', color: 'from-blue-500 to-cyan-500' },
    { icon: '📚', title: '推荐练习资源', content: '门框挥拍练习、定点高远球练习', color: 'from-purple-500 to-pink-500' },
    { icon: '👥', title: '分层教学建议', content: '将学生分为基础组和提高组', color: 'from-orange-500 to-red-500' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">加载学情数据...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push('/teacher')} 
              className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">课前学情分析</h1>
              <p className="text-gray-500 text-sm">{selectedClass?.name || '选择班级'} · 数据驱动教学决策</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-xl shadow-lg">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">AI 分析</span>
          </div>
        </div>

        {/* 班级选择 */}
        {classes.length > 1 && (
          <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 animate-fadeIn">
            <div className="flex flex-wrap gap-2">
              {classes.map((cls) => (
                <button key={cls.id} onClick={() => setSelectedClass(cls)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedClass?.id === cls.id 
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}>
                  {cls.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 数据卡片 */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: Users, label: '班级人数', value: analytics?.totalStudents || selectedClass?._count?.students || 0, color: 'from-blue-400 to-blue-600', trend: '+2' },
            { icon: BookOpen, label: '平均知识分', value: analytics?.averageKnowledgeScore?.toFixed(0) || '0', color: 'from-green-400 to-green-600', trend: '+8' },
            { icon: TrendingUp, label: '平均技能等级', value: avgSkillLevel, color: 'from-orange-400 to-orange-600', trend: '+0.3' },
            { icon: AlertTriangle, label: '需关注学生', value: analytics?.focusStudents?.length || 0, color: 'from-red-400 to-red-600', trend: '-1' },
          ].map((item, i) => (
            <div key={i} className="bg-white/80 backdrop-blur rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 animate-fadeIn" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm">{item.label}</p>
                  <p className="text-3xl font-bold text-gray-800 mt-1">{item.value}</p>
                  <p className={`text-xs mt-2 ${item.trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {item.trend.startsWith('+') ? '↑' : '↓'} 较上周 {item.trend}
                  </p>
                </div>
                <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center shadow-lg`}>
                  <item.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 图表区域 */}
        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-fadeIn" style={{ animationDelay: '0.2s' }}>
            <SkillDistributionChart data={skillDistribution} title="📊 技能等级分布" />
          </div>
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-fadeIn" style={{ animationDelay: '0.3s' }}>
            <CompareRadarChart preData={preTestData} postData={postTestData} title="🎯 班级前后测对比" />
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-fadeIn" style={{ animationDelay: '0.4s' }}>
            <ClassCompareChart data={studentScores} title="👥 学生成绩对比" />
          </div>
          <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all animate-fadeIn" style={{ animationDelay: '0.5s' }}>
            <ScoreTrendChart data={weeklyTrend} title="📈 周次成绩趋势" />
          </div>
        </div>

        {/* 薄弱点分析 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 mb-6 animate-fadeIn" style={{ animationDelay: '0.6s' }}>
          <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center">
            <Target className="w-5 h-5 mr-2 text-red-500" />
            班级薄弱点 TOP3
          </h3>
          <div className="space-y-5">
            {weakPoints.map((point, i) => (
              <div key={i} className="group">
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-gray-700 flex items-center">
                    <span className="text-xl mr-2">{point.icon}</span>
                    {i + 1}. {point.name}
                  </span>
                  <span className="text-sm text-gray-500 bg-red-50 px-3 py-1 rounded-full">{point.percentage}% 学生存在问题</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-red-400 to-red-600 h-3 rounded-full transition-all duration-1000 group-hover:opacity-80" 
                    style={{ width: `${point.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 教学建议 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 mb-6 animate-fadeIn" style={{ animationDelay: '0.7s' }}>
          <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center">
            <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
            AI 教学建议
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {suggestions.map((s, i) => (
              <div key={i} className={`bg-gradient-to-br ${s.color} rounded-xl p-5 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
                <div className="text-3xl mb-3">{s.icon}</div>
                <h4 className="font-semibold mb-2">{s.title}</h4>
                <p className="text-sm text-white/90">{s.content}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 重点关注学生 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-6 shadow-sm border border-gray-100 animate-fadeIn" style={{ animationDelay: '0.8s' }}>
          <h3 className="text-lg font-bold text-gray-800 mb-5 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
            重点关注学生
          </h3>
          <div className="space-y-4">
            {analytics?.focusStudents && analytics.focusStudents.length > 0 ? (
              analytics.focusStudents.map((student, i) => (
                <div key={student.userId || i} className="p-5 bg-gradient-to-r from-gray-50 to-white rounded-xl border border-gray-100 flex items-center justify-between hover:shadow-md transition-all duration-300">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center text-lg font-medium text-gray-600">
                      {student.userName?.charAt(0) || '?'}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-gray-800">{student.userName}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          student.priority === 'high' 
                            ? 'bg-red-100 text-red-600' 
                            : student.priority === 'medium'
                            ? 'bg-yellow-100 text-yellow-600'
                            : 'bg-blue-100 text-blue-600'
                        }`}>
                          {student.priority === 'high' ? '🔴 高优先级' : student.priority === 'medium' ? '🟡 中优先级' : '🔵 低优先级'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{student.reason}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">{student.recommendation}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p className="text-2xl mb-2">🎉</p>
                <p>太棒了！目前没有需要特别关注的学生</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
