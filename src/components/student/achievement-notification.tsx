'use client'

import { useEffect, useState } from 'react'
import { Card } from '@/lib/shared-ui'
import { X, Sparkles } from 'lucide-react'
import type { Achievement } from '@/lib/shared-types'

interface AchievementNotificationProps {
  achievement: Achievement
  onClose: () => void
  autoClose?: boolean
  autoCloseDelay?: number
}

/**
 * AchievementNotification Component
 * Shows a toast-style notification when an achievement is unlocked
 */
export function AchievementNotification({ 
  achievement, 
  onClose,
  autoClose = true,
  autoCloseDelay = 5000
}: AchievementNotificationProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Trigger animation
    setTimeout(() => setIsVisible(true), 100)

    // Auto close
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        setTimeout(onClose, 300) // Wait for exit animation
      }, autoCloseDelay)

      return () => clearTimeout(timer)
    }
  }, [autoClose, autoCloseDelay, onClose])

  const rarityConfig = {
    common: {
      border: 'border-gray-400',
      bg: 'bg-gray-50',
      text: 'text-gray-700',
      glow: 'shadow-lg shadow-gray-200'
    },
    rare: {
      border: 'border-blue-400',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      glow: 'shadow-lg shadow-blue-300'
    },
    epic: {
      border: 'border-purple-400',
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      glow: 'shadow-lg shadow-purple-300'
    },
    legendary: {
      border: 'border-yellow-400',
      bg: 'bg-gradient-to-br from-yellow-50 to-orange-50',
      text: 'text-yellow-700',
      glow: 'shadow-xl shadow-yellow-400'
    }
  }

  const config = rarityConfig[achievement.rarity]

  return (
    <div
      className={`
        fixed top-4 right-4 z-50 max-w-sm
        transition-all duration-300 ease-out
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}
    >
      <Card 
        className={`
          relative border-2 ${config.border} ${config.bg} ${config.glow}
          animate-bounce-once
        `}
      >
        {/* Close button */}
        <button
          onClick={() => {
            setIsVisible(false)
            setTimeout(onClose, 300)
          }}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Sparkle effect for legendary */}
        {achievement.rarity === 'legendary' && (
          <div className="absolute -top-1 -right-1">
            <Sparkles className="w-6 h-6 text-yellow-400 animate-pulse" />
          </div>
        )}

        <div className="flex items-start space-x-4 pr-6">
          {/* Icon */}
          <div className="text-5xl animate-bounce">
            {achievement.iconUrl || '🏆'}
          </div>

          {/* Content */}
          <div className="flex-1 space-y-1">
            <p className="text-sm font-semibold text-gray-900 uppercase tracking-wide">
              🎉 成就解锁！
            </p>
            <h4 className={`font-bold text-lg ${config.text}`}>
              {achievement.title}
            </h4>
            <p className="text-sm text-gray-600">
              {achievement.description}
            </p>
            <div className="flex items-center space-x-2 mt-2">
              <span className={`
                text-xs px-2 py-1 rounded-full font-semibold uppercase
                ${achievement.rarity === 'legendary' ? 'bg-gradient-to-r from-yellow-500 to-orange-500' : 
                  achievement.rarity === 'epic' ? 'bg-purple-500' :
                  achievement.rarity === 'rare' ? 'bg-blue-500' : 'bg-gray-500'}
                text-white
              `}>
                {achievement.rarity}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

interface AchievementNotificationManagerProps {
  achievements: Achievement[]
  onDismiss: (achievementId: string) => void
}

/**
 * AchievementNotificationManager Component
 * Manages multiple achievement notifications in a queue
 */
export function AchievementNotificationManager({ 
  achievements, 
  onDismiss 
}: AchievementNotificationManagerProps) {
  const [queue, setQueue] = useState<Achievement[]>([])
  const [current, setCurrent] = useState<Achievement | null>(null)

  useEffect(() => {
    // Add new achievements to queue
    const newAchievements = achievements.filter(
      a => !queue.find(q => q.id === a.id) && (!current || current.id !== a.id)
    )
    if (newAchievements.length > 0) {
      setQueue(prev => [...prev, ...newAchievements])
    }
  }, [achievements, queue, current])

  useEffect(() => {
    // Show next achievement from queue
    if (!current && queue.length > 0) {
      setCurrent(queue[0])
      setQueue(prev => prev.slice(1))
    }
  }, [current, queue])

  const handleClose = () => {
    if (current) {
      onDismiss(current.id)
      setCurrent(null)
    }
  }

  if (!current) return null

  return (
    <AchievementNotification
      achievement={current}
      onClose={handleClose}
      autoClose={true}
      autoCloseDelay={5000}
    />
  )
}
