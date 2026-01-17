'use client'

import { Target, ChevronRight, Zap } from 'lucide-react'
import { 
  getMasteryColor, 
  formatMasteryPercent,
  getLevelBadgeClass,
  MASTERY_COLORS 
} from '@/lib/mastery-utils'

export interface RecommendationCardProps {
  skill: {
    id: string
    name: string
    level?: string
  }
  mastery: number
  reason: string
  onClick?: () => void
  index?: number
}

/**
 * 推荐技能卡片组件
 * 显示推荐学习的技能，包含当前掌握度和推荐原因
 */
export function RecommendationCard({ 
  skill, 
  mastery, 
  reason, 
  onClick,
  index = 0 
}: RecommendationCardProps) {
  const colorKey = getMasteryColor(mastery)
  const colors = MASTERY_COLORS[colorKey]

  return (
    <div
      onClick={onClick}
      className={`
        bg-gradient-to-r from-blue-50 to-green-50 
        rounded-xl border border-blue-100 p-4
        transition-all duration-200
        ${onClick ? 'cursor-pointer hover:shadow-md hover:from-blue-100 hover:to-green-100' : ''}
      `}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3 flex-1">
          {/* 序号 */}
          <div className="w-7 h-7 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
            {index + 1}
          </div>
          
          <div className="flex-1 min-w-0">
            {/* 技能名称和等级 */}
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-gray-800 text-sm md:text-base">
                {skill.name}
              </h4>
              {skill.level && (
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadgeClass(skill.level)}`}>
                  {skill.level}
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${colors.bg} ${colors.text}`}>
                {formatMasteryPercent(mastery)}
              </span>
            </div>
            
            {/* 推荐原因 */}
            <div className="mt-2 flex items-center text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full w-fit">
              <Zap className="w-3 h-3 mr-1" />
              {reason}
            </div>
          </div>
        </div>
        
        {/* 箭头 */}
        {onClick && (
          <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
        )}
      </div>
    </div>
  )
}

export default RecommendationCard
