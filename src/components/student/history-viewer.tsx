'use client'

import { useState, useMemo } from 'react'
import { 
  Clock, 
  Search, 
  Filter, 
  Calendar,
  TrendingUp,
  AlertTriangle,
  Video,
  Image as ImageIcon,
  ChevronRight
} from 'lucide-react'
import { MovementAnalysis } from '@/lib/shared-types/ai-coach'

export interface HistoryViewerProps {
  analyses: MovementAnalysis[]
  onSelectAnalysis?: (analysis: MovementAnalysis) => void
  className?: string
}

/**
 * HistoryViewer Component
 * Displays past analyses in timeline with filtering and search
 * 
 * Requirements: 2.6
 */
export function HistoryViewer({ 
  analyses, 
  onSelectAnalysis,
  className = '' 
}: HistoryViewerProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest')

  // Filter and sort analyses
  const filteredAnalyses = useMemo(() => {
    let filtered = [...analyses]

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(analysis => 
        analysis.issues.some(issue => 
          issue.description.toLowerCase().includes(query) ||
          issue.type.toLowerCase().includes(query)
        ) ||
        analysis.recommendations.some(rec => rec.toLowerCase().includes(query))
      )
    }

    // Severity filter
    if (filterSeverity !== 'all') {
      filtered = filtered.filter(analysis =>
        analysis.issues.some(issue => issue.severity === filterSeverity)
      )
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.timestamp).getTime()
      const dateB = new Date(b.timestamp).getTime()
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB
    })

    return filtered
  }, [analyses, searchQuery, filterSeverity, sortOrder])

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getSeverityCount = (analysis: MovementAnalysis, severity: 'high' | 'medium' | 'low'): number => {
    return analysis.issues.filter(issue => issue.severity === severity).length
  }

  if (analyses.length === 0) {
    return (
      <div className={`bg-white rounded-xl p-8 text-center ${className}`}>
        <Video className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-800 mb-2">暂无分析记录</h3>
        <p className="text-gray-600">上传视频或图片开始您的第一次分析</p>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Header with Search and Filters */}
      <div className="bg-white rounded-xl p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索问题、建议..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">所有严重度</option>
              <option value="high">高严重</option>
              <option value="medium">中等</option>
              <option value="low">轻微</option>
            </select>
          </div>

          {/* Sort Order */}
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="newest">最新优先</option>
              <option value="oldest">最早优先</option>
            </select>
          </div>
        </div>

        {/* Results count */}
        <div className="mt-3 text-sm text-gray-600">
          显示 {filteredAnalyses.length} / {analyses.length} 条记录
        </div>
      </div>

      {/* Timeline */}
      <div className="space-y-3">
        {filteredAnalyses.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center">
            <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">没有找到匹配的记录</p>
          </div>
        ) : (
          filteredAnalyses.map((analysis, index) => (
            <AnalysisCard
              key={analysis.id}
              analysis={analysis}
              onSelect={onSelectAnalysis}
              isFirst={index === 0}
            />
          ))
        )}
      </div>
    </div>
  )
}

interface AnalysisCardProps {
  analysis: MovementAnalysis
  onSelect?: (analysis: MovementAnalysis) => void
  isFirst: boolean
}

function AnalysisCard({ analysis, onSelect, isFirst }: AnalysisCardProps) {
  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'bg-green-100 text-green-700 border-green-300'
    if (score >= 60) return 'bg-yellow-100 text-yellow-700 border-yellow-300'
    return 'bg-red-100 text-red-700 border-red-300'
  }

  const getSeverityCount = (severity: 'high' | 'medium' | 'low'): number => {
    return analysis.issues.filter(issue => issue.severity === severity).length
  }

  const highCount = getSeverityCount('high')
  const mediumCount = getSeverityCount('medium')
  const lowCount = getSeverityCount('low')

  return (
    <div
      className={`bg-white rounded-xl p-5 border-2 transition-all hover:shadow-lg cursor-pointer ${
        isFirst ? 'border-blue-300 bg-blue-50/30' : 'border-gray-200 hover:border-blue-200'
      }`}
      onClick={() => onSelect?.(analysis)}
    >
      <div className="flex items-start justify-between">
        {/* Left side - Date and Type */}
        <div className="flex items-start gap-4 flex-1">
          {/* Timeline indicator */}
          <div className="flex flex-col items-center">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              isFirst ? 'bg-blue-600' : 'bg-gray-400'
            }`}>
              {analysis.videoUrl ? (
                <Video className="w-5 h-5 text-white" />
              ) : (
                <ImageIcon className="w-5 h-5 text-white" />
              )}
            </div>
            {isFirst && (
              <span className="mt-1 text-xs font-medium text-blue-600">最新</span>
            )}
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                {new Date(analysis.timestamp).toLocaleString('zh-CN', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
            </div>

            {/* Issue Summary */}
            <div className="flex items-center gap-2 mb-3">
              {highCount > 0 && (
                <span className="inline-flex items-center px-2 py-1 bg-red-100 text-red-700 rounded-md text-xs font-medium">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {highCount} 高严重
                </span>
              )}
              {mediumCount > 0 && (
                <span className="inline-flex items-center px-2 py-1 bg-orange-100 text-orange-700 rounded-md text-xs font-medium">
                  {mediumCount} 中等
                </span>
              )}
              {lowCount > 0 && (
                <span className="inline-flex items-center px-2 py-1 bg-yellow-100 text-yellow-700 rounded-md text-xs font-medium">
                  {lowCount} 轻微
                </span>
              )}
              {analysis.issues.length === 0 && (
                <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded-md text-xs font-medium">
                  ✓ 无问题
                </span>
              )}
            </div>

            {/* Top Issues Preview */}
            {analysis.issues.length > 0 && (
              <div className="space-y-1 mb-3">
                {analysis.issues.slice(0, 2).map((issue, idx) => (
                  <div key={idx} className="text-sm text-gray-700 flex items-start">
                    <span className="inline-block w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                    <span className="line-clamp-1">{issue.description}</span>
                  </div>
                ))}
                {analysis.issues.length > 2 && (
                  <div className="text-xs text-gray-500 ml-3.5">
                    还有 {analysis.issues.length - 2} 个问题...
                  </div>
                )}
              </div>
            )}

            {/* Recommendations Preview */}
            {analysis.recommendations.length > 0 && (
              <div className="bg-blue-50 rounded-lg p-2 text-xs text-gray-600">
                <TrendingUp className="w-3 h-3 inline mr-1 text-blue-600" />
                {analysis.recommendations[0]}
                {analysis.recommendations.length > 1 && (
                  <span className="text-gray-500 ml-1">
                    +{analysis.recommendations.length - 1} 条建议
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right side - Score and Action */}
        <div className="flex flex-col items-end gap-2 ml-4">
          <div className={`px-3 py-2 rounded-lg border-2 font-bold text-lg ${getScoreColor(analysis.overallScore)}`}>
            {analysis.overallScore}
          </div>
          <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium">
            查看详情
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default HistoryViewer
