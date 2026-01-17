'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { apiClient } from '@/lib/api'

interface ClassOverviewProps {
  classId: string
}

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
  skillLevelDistribution: { level: number; count: number }[]
  focusStudents: FocusStudent[]
}

export function ClassOverview({ classId }: ClassOverviewProps) {
  const [loading, setLoading] = useState(true)
  const [skillLevelData, setSkillLevelData] = useState([
    { level: '1级', count: 0 },
    { level: '2级', count: 0 },
    { level: '3级', count: 0 },
    { level: '4级', count: 0 },
    { level: '5级', count: 0 },
  ])
  const [focusStudents, setFocusStudents] = useState<FocusStudent[]>([])

  useEffect(() => {
    fetchAnalytics()
  }, [classId])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      const res = await apiClient.get<AnalyticsData>(`/analytics/class/${classId}`)
      if (res.success && res.data) {
        // 转换技能等级分布数据
        const distribution = res.data.skillLevelDistribution || []
        const levelData = [1, 2, 3, 4, 5].map(level => {
          const found = distribution.find(d => d.level === level)
          return { level: `${level}级`, count: found?.count || 0 }
        })
        setSkillLevelData(levelData)
        
        // 设置重点关注学生
        setFocusStudents(res.data.focusStudents || [])
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50'
      case 'medium': return 'text-yellow-600 bg-yellow-50'
      case 'low': return 'text-blue-600 bg-blue-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'high': return '高'
      case 'medium': return '中'
      case 'low': return '低'
      default: return '未知'
    }
  }

  if (loading) {
    return (
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="h-64 bg-gray-100 rounded"></div>
        </div>
        <div className="card animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-100 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* 技能等级分布 */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">技能等级分布</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={skillLevelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="level" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 重点关注学生 */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">重点关注学生</h3>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {focusStudents.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>🎉 太棒了！</p>
              <p className="text-sm mt-1">目前没有需要特别关注的学生</p>
            </div>
          ) : (
            focusStudents.map((student, index) => (
              <div key={student.userId || index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">{student.userName}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(student.priority)}`}>
                    {getPriorityText(student.priority)}优先级
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-1">{student.reason}</p>
                <p className="text-sm text-blue-600">{student.recommendation}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
