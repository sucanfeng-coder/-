'use client'

import { Card } from '@/lib/shared-ui'
import { TrendingUp, Calendar, Award, Sparkles } from 'lucide-react'
import { AchievementBadge, AchievementGrid } from '@/components/student/achievement-badge'
import type { PointsHistory, Achievement } from '@/lib/shared-types/growth-portfolio'

interface PointsDisplayProps {
  totalPoints: number
  pointsHistory: PointsHistory[]
  achievements: Achievement[]
  showAchievements?: boolean
}

/**
 * PointsDisplay Component
 * Displays student's points, points history, and achievements
 */
export function PointsDisplay({ 
  totalPoints, 
  pointsHistory, 
  achievements,
  showAchievements = true 
}: PointsDisplayProps) {
  // Sort points history by date (most recent first)
  const sortedHistory = [...pointsHistory].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  // Calculate points earned in last 7 days
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  const recentPoints = pointsHistory
    .filter(item => new Date(item.date) >= sevenDaysAgo)
    .reduce((sum, item) => sum + item.points, 0)

  // Group achievements by rarity
  const achievementsByRarity = {
    legendary: achievements.filter(a => a.rarity === 'legendary'),
    epic: achievements.filter(a => a.rarity === 'epic'),
    rare: achievements.filter(a => a.rarity === 'rare'),
    common: achievements.filter(a => a.rarity === 'common'),
  }

  return (
    <div className="space-y-6">
      {/* Points Summary */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">积分统计</h3>
          <Sparkles className="w-5 h-5 text-yellow-500" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Total Points */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">总积分</p>
                <p className="text-3xl font-bold text-blue-600">{totalPoints}</p>
              </div>
            </div>
          </div>

          {/* Recent Points */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-600">近7天获得</p>
                <p className="text-3xl font-bold text-green-600">+{recentPoints}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Points History */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">积分历史</h3>
          <Calendar className="w-5 h-5 text-gray-500" />
        </div>

        {sortedHistory.length > 0 ? (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {sortedHistory.map((item, index) => (
              <div 
                key={`${item.date}-${index}`}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {item.source}
                    </span>
                    <span className={`
                      text-sm font-bold
                      ${item.points > 0 ? 'text-green-600' : 'text-red-600'}
                    `}>
                      {item.points > 0 ? '+' : ''}{item.points}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">{item.description}</p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-xs text-gray-500">
                    {new Date(item.date).toLocaleDateString('zh-CN', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(item.date).toLocaleTimeString('zh-CN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            <Award className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>暂无积分记录</p>
          </div>
        )}
      </Card>

      {/* Achievements Gallery */}
      {showAchievements && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">成就展示</h3>
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-yellow-500" />
              <span className="text-sm font-medium text-gray-600">
                {achievements.length} 个成就
              </span>
            </div>
          </div>

          {achievements.length > 0 ? (
            <div className="space-y-6">
              {/* Legendary Achievements */}
              {achievementsByRarity.legendary.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-yellow-600 mb-3 flex items-center">
                    <Sparkles className="w-4 h-4 mr-1" />
                    传奇成就
                  </h4>
                  <AchievementGrid 
                    achievements={achievementsByRarity.legendary} 
                    columns={3}
                  />
                </div>
              )}

              {/* Epic Achievements */}
              {achievementsByRarity.epic.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-purple-600 mb-3">
                    史诗成就
                  </h4>
                  <AchievementGrid 
                    achievements={achievementsByRarity.epic} 
                    columns={3}
                  />
                </div>
              )}

              {/* Rare Achievements */}
              {achievementsByRarity.rare.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-blue-600 mb-3">
                    稀有成就
                  </h4>
                  <AchievementGrid 
                    achievements={achievementsByRarity.rare} 
                    columns={3}
                  />
                </div>
              )}

              {/* Common Achievements */}
              {achievementsByRarity.common.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-600 mb-3">
                    普通成就
                  </h4>
                  <AchievementGrid 
                    achievements={achievementsByRarity.common} 
                    columns={4}
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Award className="w-16 h-16 mx-auto mb-3 opacity-50" />
              <p className="text-lg font-medium mb-1">还没有成就</p>
              <p className="text-sm">完成学习任务来解锁你的第一个成就吧!</p>
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

/**
 * PointsHistoryTimeline Component
 * Displays points history in a compact timeline format
 */
export function PointsHistoryTimeline({ pointsHistory }: { pointsHistory: PointsHistory[] }) {
  const sortedHistory = [...pointsHistory]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10) // Show only last 10 entries

  if (sortedHistory.length === 0) {
    return (
      <div className="text-center py-6 text-gray-400 text-sm">
        暂无积分记录
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {sortedHistory.map((item, index) => (
        <div 
          key={`${item.date}-${index}`}
          className="flex items-center space-x-3 text-sm"
        >
          <div className={`
            w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
            ${item.points > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}
          `}>
            <span className="font-bold text-xs">
              {item.points > 0 ? '+' : ''}{item.points}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{item.source}</p>
            <p className="text-xs text-gray-500 truncate">{item.description}</p>
          </div>
          <div className="text-xs text-gray-400 flex-shrink-0">
            {new Date(item.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
          </div>
        </div>
      ))}
    </div>
  )
}
