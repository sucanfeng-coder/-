'use client'

import { Card } from '@/lib/shared-ui'
import { Sparkles } from 'lucide-react'
import type { Achievement } from '@/lib/shared-types'

interface AchievementBadgeProps {
  achievement: Achievement
  size?: 'sm' | 'md' | 'lg'
  showDetails?: boolean
  animated?: boolean
}

/**
 * AchievementBadge Component
 * Displays achievement badges with rarity-based styling
 */
export function AchievementBadge({ 
  achievement, 
  size = 'md',
  showDetails = true,
  animated = false
}: AchievementBadgeProps) {
  const sizeClasses = {
    sm: 'w-16 h-16 text-2xl',
    md: 'w-24 h-24 text-4xl',
    lg: 'w-32 h-32 text-5xl'
  }

  const rarityConfig = {
    common: {
      border: 'border-gray-400',
      bg: 'bg-gray-50',
      glow: 'shadow-gray-200',
      text: 'text-gray-700',
      badge: 'bg-gray-500'
    },
    rare: {
      border: 'border-blue-400',
      bg: 'bg-blue-50',
      glow: 'shadow-blue-200',
      text: 'text-blue-700',
      badge: 'bg-blue-500'
    },
    epic: {
      border: 'border-purple-400',
      bg: 'bg-purple-50',
      glow: 'shadow-purple-200',
      text: 'text-purple-700',
      badge: 'bg-purple-500'
    },
    legendary: {
      border: 'border-yellow-400',
      bg: 'bg-gradient-to-br from-yellow-50 to-orange-50',
      glow: 'shadow-yellow-300',
      text: 'text-yellow-700',
      badge: 'bg-gradient-to-r from-yellow-500 to-orange-500'
    }
  }

  const config = rarityConfig[achievement.rarity]
  const animationClass = animated ? 'animate-bounce' : ''

  return (
    <Card 
      className={`
        relative overflow-hidden border-2 ${config.border} ${config.bg} 
        ${animated ? 'shadow-lg ' + config.glow : ''}
        transition-all duration-300 hover:scale-105
      `}
    >
      {/* Rarity badge */}
      <div className={`absolute top-2 right-2 ${config.badge} text-white text-xs px-2 py-1 rounded-full font-semibold uppercase`}>
        {achievement.rarity}
      </div>

      {/* Sparkle effect for legendary */}
      {achievement.rarity === 'legendary' && animated && (
        <div className="absolute top-0 right-0">
          <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
        </div>
      )}

      <div className="flex flex-col items-center text-center space-y-3">
        {/* Icon */}
        <div className={`
          ${sizeClasses[size]} 
          rounded-full ${config.bg} 
          flex items-center justify-center 
          ${animationClass}
        `}>
          {achievement.iconUrl || '🏆'}
        </div>

        {/* Details */}
        {showDetails && (
          <div className="space-y-1">
            <h4 className={`font-bold ${config.text}`}>
              {achievement.title}
            </h4>
            <p className="text-sm text-gray-600">
              {achievement.description}
            </p>
            {achievement.unlockedAt && (
              <p className="text-xs text-gray-500">
                解锁于 {new Date(achievement.unlockedAt).toLocaleDateString('zh-CN')}
              </p>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}

interface AchievementGridProps {
  achievements: Achievement[]
  columns?: 2 | 3 | 4
}

/**
 * AchievementGrid Component
 * Displays a grid of achievement badges
 */
export function AchievementGrid({ achievements, columns = 3 }: AchievementGridProps) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
  }

  return (
    <div className={`grid ${gridCols[columns]} gap-4`}>
      {achievements.map((achievement) => (
        <AchievementBadge
          key={achievement.id}
          achievement={achievement}
          size="md"
          showDetails={true}
        />
      ))}
    </div>
  )
}
