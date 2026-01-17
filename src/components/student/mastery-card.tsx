'use client'

import { 
  getMasteryColor, 
  getMasteryLabel, 
  formatMasteryPercent,
  getLevelBadgeClass,
  needsImprovement,
  MASTERY_COLORS 
} from '@/lib/mastery-utils'

export interface MasteryCardProps {
  skill: {
    id: string
    name: string
    level?: string
    description?: string
  }
  mastery: number
  onClick?: () => void
}

/**
 * 技能掌握度卡片组件
 * 显示技能名称、掌握度百分比、进度条
 * 使用颜色编码区分掌握程度
 */
export function MasteryCard({ skill, mastery, onClick }: MasteryCardProps) {
  const colorKey = getMasteryColor(mastery)
  const colors = MASTERY_COLORS[colorKey]
  const label = getMasteryLabel(mastery)
  const showWarning = needsImprovement(mastery)

  return (
    <div
      onClick={onClick}
      className={`
        bg-white rounded-xl shadow-sm border p-4 
        transition-all duration-200 
        ${onClick ? 'cursor-pointer hover:shadow-md hover:scale-[1.02]' : ''}
        ${colors.border}
      `}
    >
      {/* 头部：技能名称和等级 */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-800 text-sm md:text-base">
            {skill.name}
          </h3>
          {skill.level && (
            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${getLevelBadgeClass(skill.level)}`}>
              {skill.level}
            </span>
          )}
        </div>
        
        {/* 掌握度百分比 */}
        <div className={`px-2 py-1 rounded-lg text-sm font-bold ${colors.bg} ${colors.text}`}>
          {formatMasteryPercent(mastery)}
        </div>
      </div>

      {/* 描述（可选） */}
      {skill.description && (
        <p className="text-xs text-gray-500 mb-3 line-clamp-2">
          {skill.description}
        </p>
      )}

      {/* 进度条 */}
      <div className="mb-2">
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${colors.progress}`}
            style={{ width: `${Math.min(mastery * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* 状态标签 */}
      <div className="flex items-center justify-between">
        <span className={`text-xs font-medium ${colors.text}`}>
          {label}
        </span>
        {showWarning && (
          <span className="text-xs text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
            需要加强
          </span>
        )}
      </div>
    </div>
  )
}

export default MasteryCard
