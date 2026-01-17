'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  BookOpen, Dumbbell, Compass, User,
  ChevronRight, TrendingUp, Settings, LogOut, HelpCircle
} from 'lucide-react'
import { apiClient } from '@/lib/api'

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null)
  const [profileData, setProfileData] = useState<{
    completedLessons?: number
    avgKnowledgeScore?: number
    points?: number
    className?: string
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))
    fetchProfileData()
  }, [])

  const fetchProfileData = async () => {
    try {
      const res = await apiClient.get<{ profile: typeof profileData }>('/users/profile')
      if (res.success && res.data) setProfileData(res.data.profile)
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    if (confirm('确定要退出登录吗？')) {
      localStorage.clear()
      router.push('/auth')
    }
  }

  // 菜单项
  const menuItems = [
    { icon: TrendingUp, label: '成长档案', desc: '查看学习进度和成长轨迹', href: '/student/growth-portfolio' },
    { icon: BookOpen, label: '学习统计', desc: '课程完成情况', href: '/student/profile/archive' },
    { icon: Settings, label: '账号设置', desc: '个人信息和偏好设置', href: '/student/profile/edit' },
    { icon: HelpCircle, label: '帮助与反馈', desc: '常见问题和意见反馈', href: '/student/settings/help' },
  ]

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
          <h1 className="text-xl font-bold text-gray-900">我的</h1>
        </div>
      </header>

      {/* 主内容 */}
      <main className="content-wrapper py-6 space-y-6">
        {/* 用户信息卡片 */}
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold text-2xl">
              {user?.name?.charAt(0) || '学'}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">{user?.name || '学生'}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{user?.email || '未设置邮箱'}</p>
              {profileData?.className && (
                <span className="badge badge-primary mt-2">{profileData.className}</span>
              )}
            </div>
          </div>

          {/* 数据统计 */}
          <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{profileData?.completedLessons || 0}</p>
              <p className="text-xs text-gray-500 mt-1">完成课时</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900">{profileData?.avgKnowledgeScore || 0}</p>
              <p className="text-xs text-gray-500 mt-1">平均分数</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-500">{profileData?.points || 0}</p>
              <p className="text-xs text-gray-500 mt-1">积分</p>
            </div>
          </div>
        </div>

        {/* 菜单列表 */}
        <div className="card p-0 overflow-hidden">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`list-item px-5 ${index === 0 ? 'border-t-0' : ''}`}
              >
                <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center">
                  <Icon className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{item.label}</h4>
                  <p className="text-xs text-gray-400">{item.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-300" />
              </Link>
            )
          })}
        </div>

        {/* 退出登录 */}
        <button
          onClick={handleLogout}
          className="w-full card flex items-center justify-center gap-2 text-red-500 hover:bg-red-50 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">退出登录</span>
        </button>

        {/* 版本信息 */}
        <p className="text-center text-xs text-gray-400">
          羽智课堂 v1.0.0
        </p>
      </main>

      {/* 底部Tab导航 */}
      <nav className="bottom-nav">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {bottomTabs.map((tab) => {
            const isActive = tab.id === 'profile'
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
