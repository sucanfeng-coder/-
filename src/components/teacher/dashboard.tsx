'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Users, BarChart3, BookOpen, GraduationCap, FileEdit, Video,
  ChevronRight, LogOut, Sparkles, TrendingUp, AlertCircle
} from 'lucide-react'
import { ClassOverview } from './class-overview'
import { CockpitDashboard } from './cockpit-dashboard'
import { apiClient } from '@/lib/api'

interface ClassData {
  id: string
  name: string
  semester: string
  _count?: { students: number }
}

export function TeacherDashboard() {
  const router = useRouter()
  const [classes, setClasses] = useState<ClassData[]>([])
  const [selectedClass, setSelectedClass] = useState<ClassData | null>(null)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const [stats] = useState({ avgScore: 85.2, participation: 92, attention: 2 })

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const res = await apiClient.get<{ classes: ClassData[] }>('/classes')
      if (res.success && res.data) {
        setClasses(res.data.classes)
        if (res.data.classes.length > 0) setSelectedClass(res.data.classes[0])
      }
    } catch (error) {
      console.error('Failed to fetch classes:', error)
      setSelectedClass({ id: '1', name: '2024春季羽毛球班A', semester: '2024春' })
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    router.push('/auth')
  }

  // 功能入口配置
  const menuItems = [
    {
      icon: BarChart3,
      title: '学情分析',
      desc: '班级学习分析',
      href: '/teacher/analytics',
      color: 'bg-primary-50 text-primary-500'
    },
    {
      icon: FileEdit,
      title: '课程编辑',
      desc: '编辑课程内容',
      href: '/teacher/courses',
      color: 'bg-accent-50 text-accent-500'
    },
    {
      icon: BookOpen,
      title: '资源管理',
      desc: '题库练习库',
      href: '/teacher/resources',
      color: 'bg-success-50 text-success-500'
    },
    {
      icon: GraduationCap,
      title: '班级管理',
      desc: '管理学生',
      href: '/teacher/classes',
      color: 'bg-warning-50 text-warning-600'
    },
    {
      icon: Video,
      title: '视频库',
      desc: '教学视频',
      href: '/teacher/videos',
      color: 'bg-danger-50 text-danger-500'
    },
  ]

  // 统计数据配置
  const statsData = [
    {
      label: '班级人数',
      value: selectedClass?._count?.students || 5,
      icon: Users,
      color: 'bg-primary-50 text-primary-500',
      change: '+2',
      changeType: 'positive'
    },
    {
      label: '平均分数',
      value: stats.avgScore,
      icon: TrendingUp,
      color: 'bg-success-50 text-success-500',
      change: '+5.3',
      changeType: 'positive'
    },
    {
      label: '参与率',
      value: `${stats.participation}%`,
      icon: BookOpen,
      color: 'bg-accent-50 text-accent-500',
      change: '+3%',
      changeType: 'positive'
    },
    {
      label: '重点关注',
      value: stats.attention,
      icon: AlertCircle,
      color: 'bg-danger-50 text-danger-500',
      change: '需辅导',
      changeType: 'warning'
    },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">👨‍🏫</span>
          </div>
          <div className="spinner mx-auto" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-6 pb-8">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center">
              <span className="text-2xl">👨‍🏫</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-surface-900 flex items-center gap-2">
                教师工作台
                <Sparkles className="w-5 h-5 text-primary-500" />
              </h1>
              {selectedClass && (
                <p className="text-surface-500 text-sm">{selectedClass.name} · {selectedClass.semester}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden md:flex items-center gap-2 bg-surface-50 px-4 py-2 rounded-lg">
                <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {user.name?.charAt(0)}
                </div>
                <span className="text-sm font-medium text-surface-700">{user.name}</span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="btn-ghost text-surface-500 hover:text-danger-500"
            >
              <LogOut className="w-5 h-5" />
              <span className="hidden md:inline">退出</span>
            </button>
          </div>
        </div>

        {/* 班级选择 */}
        {classes.length > 1 && (
          <div className="mb-6">
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {classes.map((cls) => (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClass(cls)}
                  className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${selectedClass?.id === cls.id
                      ? 'bg-primary-500 text-white'
                      : 'bg-surface-50 text-surface-600 hover:bg-surface-100'
                    }`}
                >
                  {cls.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {statsData.map((item, i) => (
            <div
              key={i}
              className="card animate-slide-up"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-surface-500 text-sm">{item.label}</p>
                  <p className="text-2xl font-bold text-surface-900 mt-1">{item.value}</p>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-5 h-5" />
                </div>
              </div>
              <p className={`text-xs mt-3 ${item.changeType === 'warning' ? 'text-danger-500' : 'text-success-500'
                }`}>
                {item.changeType !== 'warning' && '↑ '}{item.change}
              </p>
            </div>
          ))}
        </div>

        {/* Cockpit Dashboard */}
        <CockpitDashboard classId={selectedClass?.id || '1'} />

        {/* 详细分析 */}
        <div className="mt-8">
          <h2 className="section-title mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary-500" />
            详细分析
          </h2>
          <ClassOverview classId={selectedClass?.id || '1'} />
        </div>

        {/* 功能入口 */}
        <div className="mt-8">
          <h2 className="section-title mb-4">功能入口</h2>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-4">
            {menuItems.map((item, i) => (
              <Link
                key={i}
                href={item.href}
                className="card-interactive p-4 text-center animate-slide-up"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 ${item.color}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-medium text-surface-900 text-sm">{item.title}</h3>
                <p className="text-xs text-surface-400 mt-1 hidden md:block">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
