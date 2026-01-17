'use client'

import { useState, useEffect } from 'react'
import { 
  User, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Target, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Award,
  BookOpen,
  BarChart3,
  ArrowLeft,
  RefreshCw,
  Lightbulb,
  AlertTriangle,
  ThumbsUp
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  RadarChart, 
  Radar, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts'
import { apiClient } from '@/lib/api'
import type { 
  StudentAnalytics, 
  PerformanceMetric, 
  LearningPattern, 
  ActivityDetail, 
  TeacherRecommendation 
} from '@/lib/shared-types/teaching-cockpit'

interface StudentDetailViewProps {
  studentId: string
  onBack?: () => void
  className?: string
}

export function StudentDetailView({ studentId, onBack, className = '' }: StudentDetailViewProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<StudentAnalytics | null>(null)

  useEffect(() => {
    fetchStudentAnalytics()
  }, [studentId])

  const fetchStudentAnalytics = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.get<StudentAnalytics>(`/teaching-cockpit/student/${studentId}`)
      
      if (response.success && response.data) {
        setData(response.data)
      } else {
        setError('Failed to load student analytics')
      }
    } catch (err: any) {
      console.error('Failed to fetch student analytics:', err)
      setError(err.message || 'Failed to load student analytics')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className={`bg-white rounded-2xl p-6 ${className}`}>
        <div className="animate-pulse space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
            <div className="flex-1">
              <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl"></div>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className={`bg-white rounded-2xl p-6 ${className}`}>
        <div className="text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-700 font-medium mb-4">{error || 'No data available'}</p>
          <div className="flex gap-3 justify-center">
            {onBack && (
              <button 
                onClick={onBack}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Go Back
              </button>
            )}
            <button 
              onClick={fetchStudentAnalytics}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onBack && (
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Go back"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            )}
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
              {data.studentName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                {data.studentName}
              </h2>
              <p className="text-gray-500 text-sm mt-1">Student ID: {data.studentId}</p>
            </div>
          </div>
          <button 
            onClick={fetchStudentAnalytics}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
            <span className="text-sm font-bold text-blue-600">{data.overallProgress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${data.overallProgress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      {data.performanceMetrics.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-purple-600" />
            Performance Metrics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {data.performanceMetrics.map((metric, index) => (
              <MetricCard key={index} metric={metric} />
            ))}
          </div>

          {/* Performance Trends Chart */}
          {data.performanceMetrics.some(m => m.history.length > 0) && (
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Performance Trends</h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="date" 
                      type="category"
                      allowDuplicatedCategory={false}
                      tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    />
                    <YAxis domain={[0, 100]} />
                    <Tooltip 
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                      formatter={(value: number) => [`${value.toFixed(1)}%`, '']}
                    />
                    <Legend />
                    {data.performanceMetrics.filter(m => m.history.length > 0).map((metric, index) => (
                      <Line
                        key={metric.name}
                        data={metric.history}
                        type="monotone"
                        dataKey="value"
                        name={metric.name}
                        stroke={getChartColor(index)}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Strengths and Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <ThumbsUp className="w-5 h-5 text-green-600" />
            Strengths
          </h3>
          {data.strengths.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Target className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No strengths identified yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.strengths.map((strength, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">{strength}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weaknesses */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            Areas for Improvement
          </h3>
          {data.weaknesses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">🎉</div>
              <p className="font-medium text-gray-700">Excellent!</p>
              <p className="text-sm mt-1">No major weaknesses identified</p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.weaknesses.map((weakness, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-gray-700">{weakness}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Learning Patterns */}
      {data.learningPatterns.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Learning Patterns
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.learningPatterns.map((pattern, index) => (
              <LearningPatternCard key={index} pattern={pattern} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Activities */}
      {data.recentActivities.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            Recent Activities
          </h3>
          <div className="space-y-3">
            {data.recentActivities.map((activity, index) => (
              <ActivityCard key={activity.id || index} activity={activity} />
            ))}
          </div>
        </div>
      )}

      {/* Teacher Recommendations */}
      {data.recommendations.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-600" />
            Teacher Recommendations
          </h3>
          <div className="space-y-4">
            {data.recommendations.map((recommendation, index) => (
              <RecommendationCard key={index} recommendation={recommendation} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Metric Card Component
interface MetricCardProps {
  metric: PerformanceMetric
}

function MetricCard({ metric }: MetricCardProps) {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />
      default: return <Activity className="w-4 h-4 text-gray-600" />
    }
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600 bg-green-50'
      case 'down': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  return (
    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-600">{metric.name}</span>
        <div className={`p-1.5 rounded-lg ${getTrendColor(metric.trend)}`}>
          {getTrendIcon(metric.trend)}
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-800">
        {metric.value.toFixed(1)}
        <span className="text-sm text-gray-500 ml-1">%</span>
      </p>
    </div>
  )
}

// Learning Pattern Card Component
interface LearningPatternCardProps {
  pattern: LearningPattern
}

function LearningPatternCard({ pattern }: LearningPatternCardProps) {
  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'positive': return 'bg-green-100 text-green-700 border-green-300'
      case 'negative': return 'bg-red-100 text-red-700 border-red-300'
      default: return 'bg-gray-100 text-gray-700 border-gray-300'
    }
  }

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive': return '✓'
      case 'negative': return '✗'
      default: return '•'
    }
  }

  return (
    <div className={`p-4 rounded-lg border-2 ${getImpactColor(pattern.impact)}`}>
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm">{pattern.pattern}</h4>
        <span className="text-xs font-bold px-2 py-1 rounded-full bg-white">
          {getImpactIcon(pattern.impact)} {pattern.frequency}x
        </span>
      </div>
      <p className="text-xs opacity-90">{pattern.description}</p>
    </div>
  )
}

// Activity Card Component
interface ActivityCardProps {
  activity: ActivityDetail
}

function ActivityCard({ activity }: ActivityCardProps) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'assessment': return '📝'
      case 'lesson': return '📚'
      case 'practice': return '🏸'
      case 'video': return '🎥'
      case 'quiz': return '❓'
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
    <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200">
      <div className="text-2xl">{getActivityIcon(activity.type)}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800">{activity.description}</p>
        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatTimestamp(activity.timestamp)}
          </span>
          {activity.duration && (
            <span className="flex items-center gap-1">
              <Activity className="w-3 h-3" />
              {activity.duration} min
            </span>
          )}
          {activity.score !== undefined && (
            <span className={`font-medium ${
              activity.score >= 80 ? 'text-green-600' : 
              activity.score >= 60 ? 'text-yellow-600' : 
              'text-red-600'
            }`}>
              Score: {activity.score}%
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// Recommendation Card Component
interface RecommendationCardProps {
  recommendation: TeacherRecommendation
}

function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'intervention':
        return { 
          icon: AlertCircle, 
          color: 'red', 
          bgColor: 'bg-red-50', 
          borderColor: 'border-red-200',
          textColor: 'text-red-700',
          label: 'Intervention Needed'
        }
      case 'encouragement':
        return { 
          icon: Award, 
          color: 'green', 
          bgColor: 'bg-green-50', 
          borderColor: 'border-green-200',
          textColor: 'text-green-700',
          label: 'Encouragement'
        }
      case 'challenge':
        return { 
          icon: Target, 
          color: 'blue', 
          bgColor: 'bg-blue-50', 
          borderColor: 'border-blue-200',
          textColor: 'text-blue-700',
          label: 'Challenge Opportunity'
        }
      default:
        return { 
          icon: Lightbulb, 
          color: 'gray', 
          bgColor: 'bg-gray-50', 
          borderColor: 'border-gray-200',
          textColor: 'text-gray-700',
          label: 'Recommendation'
        }
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-bold rounded-full">HIGH</span>
      case 'medium':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-bold rounded-full">MEDIUM</span>
      case 'low':
        return <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">LOW</span>
      default:
        return null
    }
  }

  const config = getTypeConfig(recommendation.type)
  const Icon = config.icon

  return (
    <div className={`p-4 rounded-xl border-2 ${config.bgColor} ${config.borderColor}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${config.textColor}`} />
          <span className={`font-semibold text-sm ${config.textColor}`}>{config.label}</span>
        </div>
        {getPriorityBadge(recommendation.priority)}
      </div>
      
      <p className="text-sm text-gray-700 mb-3">{recommendation.description}</p>
      
      {recommendation.suggestedActions.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-600 mb-2">Suggested Actions:</p>
          <ul className="space-y-1">
            {recommendation.suggestedActions.map((action, index) => (
              <li key={index} className="text-xs text-gray-600 flex items-start gap-2">
                <span className={`${config.textColor} font-bold`}>•</span>
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// Helper function for chart colors
function getChartColor(index: number): string {
  const colors = [
    '#3b82f6', // blue
    '#10b981', // green
    '#f59e0b', // amber
    '#8b5cf6', // purple
    '#ef4444', // red
    '#06b6d4', // cyan
  ]
  return colors[index % colors.length]
}

export default StudentDetailView
