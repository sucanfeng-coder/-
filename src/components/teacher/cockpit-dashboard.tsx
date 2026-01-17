'use client'

import { useState, useEffect } from 'react'
import { Users, TrendingUp, Target, AlertCircle, Activity, Clock } from 'lucide-react'
import { apiClient } from '@/lib/api'

interface CockpitDashboardProps {
  classId: string
}

interface StudentSummary {
  userId: string
  userName: string
  avgScore?: number
  skillLevel?: number
  participation?: number
}

interface ActivitySummary {
  id: string
  type: string
  description: string
  timestamp: Date
  studentCount?: number
}

interface ClassOverviewData {
  classId: string
  className: string
  teacherId: string
  studentCount: number
  averagePerformance: number
  averageEngagement: number
  completionRate: number
  recentActivities: ActivitySummary[]
  topPerformers: StudentSummary[]
  needsAttention: StudentSummary[]
}

export function CockpitDashboard({ classId }: CockpitDashboardProps) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ClassOverviewData | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchClassOverview()
  }, [classId])

  const fetchClassOverview = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<ClassOverviewData>(`/teaching-cockpit/class/${classId}`)
      
      if (response.success && response.data) {
        setData(response.data)
      } else {
        setError('Failed to load class overview')
      }
    } catch (err: any) {
      console.error('Failed to fetch class overview:', err)
      setError(err.message || 'Failed to load class overview')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-100 rounded-2xl"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-gray-100 rounded-2xl"></div>
            <div className="h-64 bg-gray-100 rounded-2xl"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-red-700 font-medium">{error || 'No data available'}</p>
        <button 
          onClick={fetchClassOverview}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            📊 Class Overview
          </h2>
          <p className="text-gray-500 text-sm mt-1">{data.className}</p>
        </div>
        <button 
          onClick={fetchClassOverview}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
        >
          <Activity className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          icon={Users}
          label="Total Students"
          value={data.studentCount}
          color="from-blue-400 to-blue-600"
          suffix=""
        />
        <MetricCard
          icon={TrendingUp}
          label="Avg Performance"
          value={data.averagePerformance}
          color="from-green-400 to-green-600"
          suffix="%"
        />
        <MetricCard
          icon={Target}
          label="Completion Rate"
          value={data.completionRate}
          color="from-purple-400 to-purple-600"
          suffix="%"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" />
            Recent Activities
          </h3>
          <div className="space-y-3">
            {data.recentActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Activity className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No recent activities</p>
              </div>
            ) : (
              data.recentActivities.map((activity, index) => (
                <ActivityItem key={activity.id || index} activity={activity} />
              ))
            )}
          </div>
        </div>

        {/* Students Needing Attention */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            Students Needing Attention
          </h3>
          <div className="space-y-3">
            {data.needsAttention.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <div className="text-4xl mb-2">🎉</div>
                <p className="font-medium text-gray-700">Great job!</p>
                <p className="text-sm mt-1">All students are on track</p>
              </div>
            ) : (
              data.needsAttention.map((student, index) => (
                <StudentCard 
                  key={student.userId || index} 
                  student={student}
                  variant="attention"
                />
              ))
            )}
          </div>
        </div>

        {/* Top Performers */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-600" />
            Top Performers
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.topPerformers.length === 0 ? (
              <div className="col-span-3 text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No performance data yet</p>
              </div>
            ) : (
              data.topPerformers.map((student, index) => (
                <StudentCard 
                  key={student.userId || index} 
                  student={student}
                  variant="performer"
                  rank={index + 1}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// Metric Card Component
interface MetricCardProps {
  icon: React.ElementType
  label: string
  value: number
  color: string
  suffix: string
}

function MetricCard({ icon: Icon, label, value, color, suffix }: MetricCardProps) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-800">
            {value.toFixed(value % 1 === 0 ? 0 : 1)}{suffix}
          </p>
        </div>
        <div className={`w-12 h-12 bg-gradient-to-br ${color} rounded-xl flex items-center justify-center shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  )
}

// Activity Item Component
interface ActivityItemProps {
  activity: ActivitySummary
}

function ActivityItem({ activity }: ActivityItemProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'assessment': return '📝'
      case 'lesson': return '📚'
      case 'practice': return '🏸'
      default: return '📌'
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`
    return `${Math.floor(diffMins / 1440)}d ago`
  }

  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <div className="text-2xl">{getActivityIcon(activity.type)}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{activity.description}</p>
        <p className="text-xs text-gray-500 mt-0.5">
          {formatTimestamp(activity.timestamp)}
          {activity.studentCount && ` • ${activity.studentCount} students`}
        </p>
      </div>
    </div>
  )
}

// Student Card Component
interface StudentCardProps {
  student: StudentSummary
  variant: 'attention' | 'performer'
  rank?: number
}

function StudentCard({ student, variant, rank }: StudentCardProps) {
  const isAttention = variant === 'attention'
  
  return (
    <div className={`p-4 rounded-lg border-2 ${
      isAttention 
        ? 'bg-red-50 border-red-200' 
        : 'bg-green-50 border-green-200'
    }`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {rank && (
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
              rank === 1 ? 'bg-yellow-400 text-yellow-900' :
              rank === 2 ? 'bg-gray-300 text-gray-700' :
              'bg-orange-300 text-orange-900'
            }`}>
              {rank}
            </div>
          )}
          <span className="font-medium text-gray-800">{student.userName}</span>
        </div>
        {isAttention && (
          <AlertCircle className="w-4 h-4 text-red-600" />
        )}
      </div>
      
      <div className="space-y-1 text-sm">
        {student.avgScore !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600">Avg Score:</span>
            <span className="font-medium">{student.avgScore.toFixed(1)}%</span>
          </div>
        )}
        {student.skillLevel !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600">Skill Level:</span>
            <span className="font-medium">Level {student.skillLevel}</span>
          </div>
        )}
        {student.participation !== undefined && (
          <div className="flex justify-between">
            <span className="text-gray-600">Participation:</span>
            <span className="font-medium">{student.participation}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
