'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { Card } from '@/lib/shared-ui'
import { TrendingUp, Award, Clock, Target, AlertCircle, RefreshCw } from 'lucide-react'
import { ProgressChart, SkillRadar, HistoricalData, PointsDisplay, FilterControls } from '@/components/student/growth-portfolio'
import type { PortfolioData, PerformanceData } from '@/lib/shared-types/growth-portfolio'
import type { FilterOptions } from '@/components/student/growth-portfolio'

// Real-time update interval (30 seconds)
const REFRESH_INTERVAL = 30000

export default function GrowthPortfolioPage() {
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null)
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filters, setFilters] = useState<FilterOptions>({ period: 'month' })
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const refreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Extract unique skill categories from portfolio data
  const skillCategories = portfolioData?.skillMastery
    ? Array.from(new Set(portfolioData.skillMastery.map(skill => skill.category)))
    : []

  // Fetch portfolio data with error handling and retry logic
  const fetchData = useCallback(async (isBackgroundRefresh = false) => {
    try {
      if (!isBackgroundRefresh) {
        setLoading(true)
        setError(null)
      }
      
      // TODO: Replace with actual student ID from auth context
      const studentId = 'student-1'
      
      // Build query parameters for filtering
      const queryParams = new URLSearchParams()
      if (filters.startDate) queryParams.append('startDate', filters.startDate)
      if (filters.endDate) queryParams.append('endDate', filters.endDate)
      if (filters.skillCategory) queryParams.append('category', filters.skillCategory)
      
      // Fetch portfolio data with timeout
      const portfolioController = new AbortController()
      const portfolioTimeout = setTimeout(() => portfolioController.abort(), 10000)
      
      const portfolioResponse = await fetch(`/api/growth-portfolio/${studentId}?${queryParams}`, {
        signal: portfolioController.signal,
      })
      clearTimeout(portfolioTimeout)
      
      if (!portfolioResponse.ok) {
        throw new Error(`Failed to fetch portfolio data: ${portfolioResponse.status}`)
      }
      
      const portfolioResult = await portfolioResponse.json()
      if (!portfolioResult.success) {
        throw new Error(portfolioResult.error?.message || 'Failed to fetch portfolio data')
      }
      
      setPortfolioData(portfolioResult.data)

      // Fetch performance data with period filter
      const performanceParams = new URLSearchParams({ period: filters.period })
      if (filters.startDate) performanceParams.append('startDate', filters.startDate)
      if (filters.endDate) performanceParams.append('endDate', filters.endDate)
      
      const performanceController = new AbortController()
      const performanceTimeout = setTimeout(() => performanceController.abort(), 10000)
      
      const performanceResponse = await fetch(`/api/growth-portfolio/performance/${studentId}?${performanceParams}`, {
        signal: performanceController.signal,
      })
      clearTimeout(performanceTimeout)
      
      if (!performanceResponse.ok) {
        throw new Error(`Failed to fetch performance data: ${performanceResponse.status}`)
      }
      
      const performanceResult = await performanceResponse.json()
      if (!performanceResult.success) {
        throw new Error(performanceResult.error?.message || 'Failed to fetch performance data')
      }
      
      setPerformanceData(performanceResult.data)
      setLastUpdated(new Date())
      setError(null)
    } catch (error) {
      console.error('Failed to fetch portfolio data:', error)
      
      // Set error message based on context
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          setError('请求超时,请检查网络连接')
        } else {
          setError(error.message || '加载数据失败，请稍后重试')
        }
      } else {
        setError('加载数据失败，请稍后重试')
      }
    } finally {
      setLoading(false)
    }
  }, [filters, portfolioData])

  // Initial data fetch
  useEffect(() => {
    fetchData(false)
  }, [filters])

  // Set up real-time updates with polling
  useEffect(() => {
    // Clear any existing interval
    if (refreshIntervalRef.current) {
      clearInterval(refreshIntervalRef.current)
    }

    // Set up new interval for background refresh
    refreshIntervalRef.current = setInterval(() => {
      fetchData(true)
    }, REFRESH_INTERVAL)

    // Cleanup on unmount
    return () => {
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current)
      }
    }
  }, [fetchData])

  const handleFilterChange = (newFilters: FilterOptions) => {
    setFilters(newFilters)
  }

  const handleRetry = () => {
    fetchData(false)
  }

  // Error state
  if (error && !portfolioData) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <div className="text-center py-8">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">加载失败</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              重试
            </button>
          </div>
        </Card>
      </div>
    )
  }

  // Loading state
  if (loading && !portfolioData) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <div className="text-gray-600">加载中...</div>
        </div>
      </div>
    )
  }

  const summary = portfolioData?.summary || {
    totalPoints: 0,
    totalAchievements: 0,
    levelsCompleted: 0,
    hoursLearned: 0,
    averageScore: 0,
    improvementRate: 0,
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">成长档案</h1>
            <p className="text-gray-600">查看你的学习进度、成就和技能掌握情况</p>
          </div>
          
          {/* Last updated indicator */}
          {lastUpdated && (
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>
                最后更新: {lastUpdated.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          )}
        </div>

        {/* Error banner for background refresh failures */}
        {error && portfolioData && (
          <div className="mb-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                更新数据时出现问题，显示的可能是缓存数据
              </p>
            </div>
            <button
              onClick={handleRetry}
              className="text-sm text-yellow-700 hover:text-yellow-900 font-medium"
            >
              重试
            </button>
          </div>
        )}

        {/* Filter Controls */}
        <FilterControls 
          onFilterChange={handleFilterChange}
          skillCategories={skillCategories}
        />

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">总积分</p>
                <p className="text-2xl font-bold">{summary.totalPoints}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">成就数</p>
                <p className="text-2xl font-bold">{summary.totalAchievements}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">学习时长</p>
                <p className="text-2xl font-bold">{summary.hoursLearned}h</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">平均分数</p>
                <p className="text-2xl font-bold">{summary.averageScore.toFixed(1)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts and Details */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            {performanceData.length > 0 ? (
              <ProgressChart data={performanceData} title="学习进度" />
            ) : (
              <>
                <h3 className="text-lg font-semibold mb-4">学习进度</h3>
                <div className="h-64 flex items-center justify-center text-gray-400">
                  暂无数据
                </div>
              </>
            )}
          </Card>

          <Card>
            {portfolioData?.skillMastery && portfolioData.skillMastery.length > 0 ? (
              <SkillRadar data={portfolioData.skillMastery} title="技能掌握度" />
            ) : (
              <>
                <h3 className="text-lg font-semibold mb-4">技能掌握度</h3>
                <div className="h-64 flex items-center justify-center text-gray-400">
                  暂无数据
                </div>
              </>
            )}
          </Card>
        </div>

        {/* Historical Performance */}
        <Card>
          {performanceData.length > 0 ? (
            <HistoricalData data={performanceData} title="历史表现" showTimeSpent={true} />
          ) : (
            <>
              <h3 className="text-lg font-semibold mb-4">历史表现</h3>
              <div className="h-64 flex items-center justify-center text-gray-400">
                暂无数据
              </div>
            </>
          )}
        </Card>

        {/* Points and Achievements Display */}
        <PointsDisplay
          totalPoints={summary.totalPoints}
          pointsHistory={portfolioData?.pointsHistory || []}
          achievements={portfolioData?.achievements || []}
          showAchievements={true}
        />
      </div>
    </div>
  )
}
