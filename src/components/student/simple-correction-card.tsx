'use client'

import { AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react'

export interface SimpleCorrectionCardProps {
  mistake: {
    id: string
    name: string
    description: string
    category?: string
  }
  correction: {
    id: string
    method: string
    steps?: string[]
  } | null
  relatedSkill: {
    id: string
    name: string
  }
  onClick?: () => void
}

/**
 * 简化版纠错建议卡片
 * 用于仪表盘展示，显示错误描述、纠正方法和相关技能
 */
export function SimpleCorrectionCard({ 
  mistake, 
  correction, 
  relatedSkill,
  onClick 
}: SimpleCorrectionCardProps) {
  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl border border-orange-100 p-4
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-md hover:border-orange-200' : ''}
      `}
    >
      {/* 错误名称和相关技能 */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0" />
          <h4 className="font-semibold text-gray-800 text-sm">
            {mistake.name}
          </h4>
        </div>
        <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
          {relatedSkill.name}
        </span>
      </div>

      {/* 错误描述 */}
      <p className="text-xs text-gray-500 mb-3 line-clamp-2">
        {mistake.description}
      </p>

      {/* 纠正方法 */}
      {correction && (
        <div className="bg-green-50 rounded-lg p-2 mb-2">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-green-700 line-clamp-2">
              {correction.method}
            </p>
          </div>
        </div>
      )}

      {/* 查看详情 */}
      {onClick && (
        <div className="flex items-center justify-end text-xs text-gray-400">
          <span>查看详情</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      )}
    </div>
  )
}

export default SimpleCorrectionCard
