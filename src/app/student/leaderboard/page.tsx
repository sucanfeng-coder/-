'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  BookOpen, Dumbbell, Compass, User,
  Trophy, Award, ChevronRight
} from 'lucide-react'
import { apiClient } from '@/lib/api'

interface LeaderboardUser {
  id: string
  name: string
  score: number
  rank: number
}

interface Achievement {
  id: string
  name: string
  description: string
  unlocked: boolean
  progress: number
  maxProgress: number
}

export default function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'achievements'>('leaderboard')
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [myRank, setMyRank] = useState<LeaderboardUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name?: string } | null>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const res = await apiClient.get<{ leaderboard: LeaderboardUser[]; myRank: LeaderboardUser }>(
        '/gamification/leaderboard?type=total'
      )

      if (res.success && res.data) {
        setLeaderboard(res.data.leaderboard.slice(0, 10))
        setMyRank(res.data.myRank)
      } else {
        // 模拟数据
        setLeaderboard(generateMockData())
        setMyRank({ id: 'me', name: '我', score: 1850, rank: 12 })
      }

      // 成就数据
      setAchievements([
        { id: '1', name: '初出茅庐', description: '完成第一节课程', unlocked: true, progress: 1, maxProgress: 1 },
        { id: '2', name: '勤学苦练', description: '连续学习7天', unlocked: true, progress: 7, maxProgress: 7 },
        { id: '3', name: '知识达人', description: '测试得分超过90分', unlocked: false, progress: 85, maxProgress: 90 },
        { id: '4', name: '技术新星', description: '技能等级达到3级', unlocked: false, progress: 2, maxProgress: 3 },
      ])
    } finally {
      setLoading(false)
    }
  }

  const generateMockData = (): LeaderboardUser[] => {
    const names = ['林子轩', '苏雨晴', '陈思远', '何嘉琪', '吴俊杰']
    return names.map((name, i) => ({
      id: `user-${i}`,
      name,
      score: 2900 - i * 80,
      rank: i + 1,
    }))
  }

  // 底部Tab配置
  const bottomTabs = [
    { id: 'learn', icon: BookOpen, label: '学习', href: '/student' },
    { id: 'train', icon: Dumbbell, label: '训练', href: '/student/ai-coach' },
    { id: 'discover', icon: Compass, label: '发现', href: '/student/leaderboard' },
    { id: 'profile', icon: User, label: '我的', href: '/student/profile' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="spinner w-8 h-8" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="content-wrapper py-4">
          <h1 className="text-xl font-bold text-gray-900">发现</h1>
        </div>
      </header>

      {/* 主内容 */}
      <main className="content-wrapper py-6 space-y-6">
        {/* Segment Control */}
        <div className="segment-control">
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`segment-item ${activeTab === 'leaderboard' ? 'active' : ''}`}
          >
            <Trophy className="w-4 h-4 inline mr-1" />
            排行榜
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            className={`segment-item ${activeTab === 'achievements' ? 'active' : ''}`}
          >
            <Award className="w-4 h-4 inline mr-1" />
            成就
          </button>
        </div>

        {/* 排行榜 */}
        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            {/* 我的排名卡片 */}
            {myRank && (
              <div className="card-highlight">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold">
                      {user?.name?.charAt(0) || '我'}
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">我的排名</p>
                      <p className="text-2xl font-bold text-gray-900">#{myRank.rank}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">总积分</p>
                    <p className="text-2xl font-bold text-primary-500">{myRank.score}</p>
                  </div>
                </div>
              </div>
            )}

            {/* 排行榜列表 */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="section-title">本周排行</h3>
                <span className="text-xs text-gray-400">TOP 10</span>
              </div>

              <div className="card">
                {leaderboard.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between py-3 ${index < leaderboard.length - 1 ? 'border-b border-gray-100' : ''
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${item.rank === 1 ? 'bg-yellow-100 text-yellow-600' :
                          item.rank === 2 ? 'bg-gray-100 text-gray-600' :
                            item.rank === 3 ? 'bg-orange-100 text-orange-600' :
                              'bg-gray-50 text-gray-500'
                        }`}>
                        {item.rank}
                      </div>
                      <span className="font-medium text-gray-900">{item.name}</span>
                    </div>
                    <span className="text-gray-500 font-medium">{item.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 成就 */}
        {activeTab === 'achievements' && (
          <div className="space-y-3">
            {achievements.map((achievement) => (
              <div
                key={achievement.id}
                className={`card ${achievement.unlocked ? '' : 'opacity-60'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${achievement.unlocked ? 'bg-primary-50' : 'bg-gray-100'
                    }`}>
                    <Award className={`w-6 h-6 ${achievement.unlocked ? 'text-primary-500' : 'text-gray-400'
                      }`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-900">{achievement.name}</h4>
                      {achievement.unlocked && (
                        <span className="badge badge-success">已解锁</span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{achievement.description}</p>

                    {!achievement.unlocked && (
                      <div className="mt-3">
                        <div className="flex justify-between text-xs text-gray-400 mb-1">
                          <span>进度</span>
                          <span>{achievement.progress}/{achievement.maxProgress}</span>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* 底部Tab导航 */}
      <nav className="bottom-nav">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {bottomTabs.map((tab) => {
            const isActive = tab.id === 'discover'
            const Icon = tab.icon
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={`bottom-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon className="w-6 h-6" strokeWidth={isActive ? 2 : 1.5} />
                <span className={`text-xs ${isActive ? 'font-medium' : ''}`}>
                  {tab.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
