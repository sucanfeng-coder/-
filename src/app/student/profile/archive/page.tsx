'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Download, TrendingUp, Award, Target, BookOpen } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { apiClient } from '@/lib/api'

export default function ArchivePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState<any>(null)

  useEffect(() => {
    fetchProfileData()
  }, [])

  const fetchProfileData = async () => {
    try {
      const res = await apiClient.get<{ profile: any }>('/users/profile')
      if (res.success && res.data) setProfileData(res.data.profile)
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  // 五维能力数据
  const radarData = [
    { subject: '技能分', value: (profileData?.avgTechnicalLevel || 0) * 20, fullMark: 100 },
    { subject: '体能分', value: profileData?.fitnessScore || 75, fullMark: 100 },
    { subject: '勤奋度', value: profileData?.participationRate || 80, fullMark: 100 },
    { subject: '胜率', value: profileData?.winRate || 60, fullMark: 100 },
    { subject: '成长值', value: profileData?.growthScore || 70, fullMark: 100 },
  ]

  const progressData = profileData?.weeklyProgress || []
  const skillHistory = profileData?.skillHistory || []

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* 顶部导航 */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => router.back()} className="p-2 -ml-2">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="font-bold text-gray-800">学习档案</h1>
          <button className="p-2 -mr-2 text-blue-600">
            <Download className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* 数据卡片 */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: '完成课时', value: profileData?.completedLessons || 0, unit: '节', icon: BookOpen, color: 'from-blue-400 to-blue-600' },
            { label: '平均分数', value: profileData?.avgKnowledgeScore || 0, unit: '分', icon: Target, color: 'from-green-400 to-green-600' },
            { label: '技能等级', value: profileData?.avgTechnicalLevel || 0, unit: '级', icon: Award, color: 'from-orange-400 to-orange-600' },
            { label: '参与度', value: profileData?.participationRate || 0, unit: '%', icon: TrendingUp, color: 'from-purple-400 to-purple-600' },
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs">{item.label}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">
                    {item.value}<span className="text-sm text-gray-500">{item.unit}</span>
                  </p>
                </div>
                <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center shadow-md`}>
                  <item.icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 五维能力评估 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">🎯 五维能力评估</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 11 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <Radar name="当前水平" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.5} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          {/* 五维数值展示 */}
          <div className="grid grid-cols-5 gap-2 mt-4">
            {radarData.map((item, i) => (
              <div key={i} className="text-center">
                <p className="text-xs text-gray-500">{item.subject}</p>
                <p className="text-lg font-bold text-gray-800">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 分数变化 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">📈 分数变化趋势</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: 'none', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="knowledge" stroke="#3b82f6" name="知识分数" strokeWidth={2} dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 技能等级成长 */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">🏆 技能等级成长</h3>
          <div className="flex items-center justify-start space-x-4 overflow-x-auto pb-2">
            {skillHistory.length > 0 ? skillHistory.map((item: any, i: number) => (
              <div key={i} className="flex flex-col items-center flex-shrink-0">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold shadow-md ${
                  item.level >= 3 ? 'bg-gradient-to-br from-green-400 to-green-600' : 
                  item.level >= 2 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 
                  'bg-gradient-to-br from-gray-400 to-gray-500'
                }`}>
                  {item.level}级
                </div>
                <p className="text-xs text-gray-600 mt-2 font-medium">{item.week}</p>
                <p className="text-xs text-gray-400">{item.technique}</p>
              </div>
            )) : (
              <p className="text-gray-400 text-sm py-4">暂无技能记录</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
