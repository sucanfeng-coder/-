'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  BookOpen, Dumbbell, Compass, User, ChevronRight, Check
} from 'lucide-react'
import { apiClient } from '@/lib/api'
import { Navbar } from '@/components/layout/navbar'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

// 课程数据类型
interface Lesson {
  id: string
  weekNumber: number
  title: string
  technique: string
}

interface Course {
  id: string
  name: string
  lessons: Lesson[]
}

// Tab配置
interface TabConfig {
  id: string
  icon: React.ElementType
  label: string
  href: string
}

export function StudentDashboard() {
  const router = useRouter()
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null)
  const [allLessons, setAllLessons] = useState<Lesson[]>([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<{ name?: string } | null>(null)
  const [stats, setStats] = useState({
    completedLessons: 0,
    totalLessons: 16,
    earnedPoints: 0,
  })

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))

    Promise.all([fetchCurrentLesson(), fetchStats()])
  }, [])

  // 获取当前课程
  const fetchCurrentLesson = async () => {
    try {
      const res = await apiClient.get<{ courses: Course[] }>('/courses')
      if (res.success && res.data?.courses?.length > 0) {
        const course = res.data.courses[0]
        if (course.lessons?.length > 0) {
          setCurrentLesson(course.lessons[0])
          setAllLessons(course.lessons)
        }
      }
    } catch (error) {
      console.error('Failed to fetch current lesson:', error)
    } finally {
      setLoading(false)
    }
  }

  // 获取学习统计
  const fetchStats = async () => {
    try {
      const [profileRes, pointsRes] = await Promise.all([
        apiClient.get<{ profile: { completedLessons?: number; totalLessons?: number } }>('/users/profile'),
        apiClient.get<{ points: number }>('/shop/my-points')
      ])

      const profile = profileRes.data?.profile
      const completed = profile?.completedLessons || 0
      const total = profile?.totalLessons || 16

      setStats({
        completedLessons: completed,
        totalLessons: total,
        earnedPoints: pointsRes.data?.points || 0,
      })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  // 底部Tab配置 - 新的4Tab结构
  const tabs: TabConfig[] = [
    { id: 'learn', icon: BookOpen, label: '学习', href: '/student' },
    { id: 'train', icon: Dumbbell, label: '训练', href: '/student/ai-coach' },
    { id: 'discover', icon: Compass, label: '发现', href: '/student/leaderboard' },
    { id: 'profile', icon: User, label: '我的', href: '/student/profile' },
  ]

  // 本周任务
  const weeklyTasks = [
    { id: 1, text: '完成正手高远球前测', done: stats.completedLessons > 0 },
    { id: 2, text: '观看教学视频 2 个', done: stats.completedLessons > 1 },
    { id: 3, text: '提交动作练习视频', done: false },
  ]

  // 加载状态
  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="spinner w-8 h-8 mx-auto mb-3" />
          <p className="text-muted">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white pb-24">
      {/* 顶部导航栏 - 极简 */}
      <Navbar
        title="羽智课堂"
        sticky={true}
        rightAction={
          <Link href="/student/profile" className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 rounded-full">
            <Avatar
              name={user?.name?.trim() || '学生'}
              size="sm"
            />
          </Link>
        }
      />

      {/* 主内容区 - 添加顶部padding以避免被固定导航遮挡 */}
      <main className="content-wrapper py-6 space-y-8 pt-20">
        {/* 问候语 */}
        <div>
          <p className="text-muted">Hi, {user?.name?.trim().replace(/\s+/g, ' ') || '同学'}</p>
          <h2 className="page-title mt-1">今日学习</h2>
        </div>

        {/* 当前课程卡片 - 核心焦点 */}
        {currentLesson && (
          <section>
            <Link 
              href="/student/learn" 
              className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 rounded-xl"
            >
              <Card variant="interactive" padding="lg">
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="primary" size="md">
                    第{currentLesson.weekNumber}周
                  </Badge>
                  <span className="text-sm text-gray-500">
                    进度 {stats.completedLessons}/{stats.totalLessons}
                  </span>
                </div>

                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {currentLesson.title}
                </h3>
                <p className="text-base text-gray-500 mb-6">
                  {currentLesson.technique}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-primary-500 font-medium">继续学习</span>
                  <ChevronRight className="w-5 h-5 text-primary-300" />
                </div>
              </Card>
            </Link>
          </section>
        )}

        {/* 课程进度 - 圆点时间线 */}
        <section>
          <h3 className="section-title mb-4">课程进度</h3>
          <div className="progress-dots overflow-x-auto pb-2 scrollbar-hide">
            {allLessons.slice(0, 8).map((lesson, index) => {
              const isComplete = index < stats.completedLessons
              const isCurrent = lesson.id === currentLesson?.id

              return (
                <div key={lesson.id} className="flex flex-col items-center gap-2 min-w-[40px]">
                  <div
                    className={`progress-dot ${
                      isComplete
                        ? 'progress-dot-completed'
                        : isCurrent
                          ? 'progress-dot-current'
                          : 'progress-dot-pending'
                    }`}
                    role="status"
                    aria-label={`第${lesson.weekNumber}周 - ${
                      isComplete ? '已完成' : isCurrent ? '当前课程' : '待完成'
                    }`}
                  />
                  <span className={`text-xs ${isComplete || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>
                    {lesson.weekNumber}周
                  </span>
                </div>
              )
            })}
            {allLessons.length > 8 && (
              <span className="text-xs text-gray-400 whitespace-nowrap ml-2">+{allLessons.length - 8}更多</span>
            )}
          </div>
        </section>

        {/* 本周任务 - Requirements 4.6 */}
        <section>
          <h3 className="section-title mb-4">本周任务</h3>
          <Card variant="default" padding="md">
            <ul className="space-y-4" role="list" aria-label="本周任务列表">
              {weeklyTasks.map((task) => (
                <li 
                  key={task.id} 
                  className="flex items-start gap-3"
                  role="listitem"
                >
                  {/* 复选框 - 完成状态指示器 */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    aria-label={`${task.done ? '已完成' : '未完成'}: ${task.text}`}
                    className={`
                      flex-shrink-0 w-5 h-5 mt-0.5 rounded-full 
                      flex items-center justify-center
                      transition-all duration-150 ease-out
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500
                      ${task.done
                        ? 'bg-primary-500 hover:bg-primary-600 active:bg-primary-700'
                        : 'border-2 border-gray-200 hover:border-gray-300 active:border-gray-400 bg-white'
                      }
                    `}
                    onClick={() => {
                      // TODO: 实现任务完成状态切换
                      console.log('Toggle task:', task.id)
                    }}
                  >
                    {task.done && (
                      <Check 
                        className="w-3 h-3 text-white" 
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  
                  {/* 任务文本 */}
                  <span 
                    className={`
                      flex-1 text-base leading-relaxed
                      transition-colors duration-150
                      ${task.done 
                        ? 'text-gray-400 line-through' 
                        : 'text-gray-900'
                      }
                    `}
                  >
                    {task.text}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </section>

        {/* 快捷入口 */}
        <section>
          <h3 className="section-title mb-4">快捷入口</h3>
          <div className="grid grid-cols-2 gap-3">
            <Link 
              href="/student/gamified-learning" 
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 rounded-xl"
            >
              <Card variant="interactive" padding="md">
                <BookOpen className="w-6 h-6 text-primary-500 mb-3" />
                <h4 className="font-medium text-gray-900">游戏闯关</h4>
                <p className="text-xs text-gray-500 mt-1">BOPPPS趣味学习</p>
              </Card>
            </Link>
            <Link 
              href="/student/recommend" 
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500 rounded-xl"
            >
              <Card variant="interactive" padding="md">
                <Dumbbell className="w-6 h-6 text-primary-500 mb-3" />
                <h4 className="font-medium text-gray-900">智能推荐</h4>
                <p className="text-xs text-gray-500 mt-1">个性化练习方案</p>
              </Card>
            </Link>
          </div>
        </section>
      </main>

      {/* 底部Tab导航 - 极简 */}
      <nav className="bottom-nav">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {tabs.map((tab) => {
            const isActive = tab.id === 'learn'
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
