'use client'

import { useState } from 'react'
import { 
  AlertTriangle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Lightbulb, 
  Target,
  TrendingUp,
  Clock,
  Award
} from 'lucide-react'
import { MovementAnalysis, MovementIssue } from '@/lib/shared-types/ai-coach'

export interface AnalysisResultsProps {
  analysis: MovementAnalysis
  className?: string
}

/**
 * AnalysisResults Component
 * Displays movement analysis results with severity indicators,
 * recommendations, and correction tips
 * 
 * Requirements: 2.1, 2.2
 */
export function AnalysisResults({ analysis, className = '' }: AnalysisResultsProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0)

  const toggleExpand = (index: number) => {
    setExpandedIndex(expandedIndex === index ? null : index)
  }

  // Get severity color and badge
  const getSeverityColor = (severity: MovementIssue['severity']): string => {
    switch (severity) {
      case 'high':
        return 'border-red-400 bg-red-50'
      case 'medium':
        return 'border-orange-400 bg-orange-50'
      case 'low':
        return 'border-yellow-400 bg-yellow-50'
      default:
        return 'border-gray-400 bg-gray-50'
    }
  }

  const getSeverityBadge = (severity: MovementIssue['severity']): { text: string; color: string } => {
    switch (severity) {
      case 'high':
        return { text: '高严重', color: 'bg-red-100 text-red-700' }
      case 'medium':
        return { text: '中等', color: 'bg-orange-100 text-orange-700' }
      case 'low':
        return { text: '轻微', color: 'bg-yellow-100 text-yellow-700' }
      default:
        return { text: '未知', color: 'bg-gray-100 text-gray-700' }
    }
  }

  const getIssueTypeLabel = (type: MovementIssue['type']): string => {
    const labels: Record<MovementIssue['type'], string> = {
      posture: '姿势',
      footwork: '步法',
      swing: '挥拍',
      timing: '时机'
    }
    return labels[type] || type
  }

  const getScoreColor = (score: number): string => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score: number): string => {
    if (score >= 90) return '优秀'
    if (score >= 80) return '良好'
    if (score >= 60) return '及格'
    return '需改进'
  }

  // No issues detected
  if (analysis.issues.length === 0) {
    return (
      <div className={`bg-white rounded-xl p-6 ${className}`}>
        <div className="flex items-center justify-center h-32 text-center">
          <div>
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-800 mb-1">动作标准！</h3>
            <p className="text-gray-600">没有检测到明显问题，继续保持</p>
            <div className="mt-4">
              <span className="inline-flex items-center px-4 py-2 bg-green-100 text-green-700 rounded-full font-semibold">
                <Award className="w-5 h-5 mr-2" />
                综合评分: {analysis.overallScore}
              </span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Overall Score Section */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-1">分析结果</h3>
            <p className="text-sm text-gray-500">
              分析时间: {new Date(analysis.timestamp).toLocaleString('zh-CN')}
            </p>
          </div>
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor(analysis.overallScore)}`}>
              {analysis.overallScore}
            </div>
            <div className="text-sm text-gray-500 mt-1">{getScoreLabel(analysis.overallScore)}</div>
          </div>
        </div>
      </div>

      {/* Issues Section */}
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 flex items-center">
            <Target className="w-5 h-5 mr-2 text-orange-500" />
            检测到的问题
          </h3>
          <span className="text-sm text-gray-500">
            共 {analysis.issues.length} 个问题
          </span>
        </div>

        <div className="space-y-3">
          {analysis.issues.map((issue, index) => {
            const isExpanded = expandedIndex === index
            const severityBadge = getSeverityBadge(issue.severity)
            
            return (
              <div
                key={index}
                className={`rounded-xl border-l-4 overflow-hidden transition-all ${getSeverityColor(issue.severity)}`}
              >
                {/* Issue Header */}
                <div
                  className="p-4 cursor-pointer hover:bg-white/50 transition-colors"
                  onClick={() => toggleExpand(index)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-md text-xs font-medium">
                          {getIssueTypeLabel(issue.type)}
                        </span>
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${severityBadge.color}`}>
                          {severityBadge.text}
                        </span>
                        {issue.videoTimestamp !== undefined && (
                          <span className="flex items-center text-xs text-gray-500">
                            <Clock className="w-3 h-3 mr-1" />
                            {Math.floor(issue.videoTimestamp / 60)}:{String(issue.videoTimestamp % 60).padStart(2, '0')}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 font-medium">{issue.description}</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
                    )}
                  </div>
                </div>

                {/* Expanded Content - Correction Tips */}
                {isExpanded && issue.correctionTips.length > 0 && (
                  <div className="px-4 pb-4">
                    <div className="bg-white rounded-lg p-4">
                      <h5 className="font-medium text-green-700 mb-3 flex items-center text-sm">
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        纠正建议
                      </h5>
                      <ul className="space-y-2">
                        {issue.correctionTips.map((tip, tipIndex) => (
                          <li key={tipIndex} className="flex items-start text-sm text-gray-600">
                            <span className="inline-block w-1.5 h-1.5 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Recommendations Section */}
      {analysis.recommendations.length > 0 && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
          <h3 className="font-bold text-gray-800 flex items-center mb-4">
            <Lightbulb className="w-5 h-5 mr-2 text-blue-600" />
            训练建议
          </h3>
          <div className="space-y-3">
            {analysis.recommendations.map((recommendation, index) => (
              <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-start">
                  <TrendingUp className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">{recommendation}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default AnalysisResults
