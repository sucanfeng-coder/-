'use client'

import { usePathname, useRouter } from 'next/navigation'
import { Brain, Gamepad2, TrendingUp, BookOpen } from 'lucide-react'
import { clsx } from 'clsx'
import { useModuleTracking } from '@/hooks/use-navigation-state'

export function ModuleNavigator() {
  const pathname = usePathname()
  const router = useRouter()
  const { getLastVisitedModule } = useModuleTracking()

  const modules = [
    {
      id: 'ai-coach',
      title: 'AI 私教',
      icon: Brain,
      path: '/student/ai-coach',
      description: '智能动作分析',
    },
    {
      id: 'gamified-learning',
      title: '游戏闯关',
      icon: Gamepad2,
      path: '/student/gamified-learning',
      description: 'BOPPPS 学习',
    },
    {
      id: 'growth-portfolio',
      title: '成长档案',
      icon: TrendingUp,
      path: '/student/growth-portfolio',
      description: '学习进度追踪',
    },
    {
      id: 'course-learning',
      title: '课程学习',
      icon: BookOpen,
      path: '/student/course-learning',
      description: '系统化学习',
    },
  ]

  const handleNavigation = (path: string) => {
    // Client-side navigation without page reload (Requirement 7.2)
    router.push(path)
  }

  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex space-x-1 overflow-x-auto">
          {modules.map((module) => {
            const Icon = module.icon
            const isActive = pathname?.startsWith(module.path)

            return (
              <button
                key={module.id}
                onClick={() => handleNavigation(module.path)}
                className={clsx(
                  'flex items-center space-x-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap',
                  isActive
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                )}
              >
                <Icon className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-medium">{module.title}</div>
                  <div className="text-xs text-gray-500">{module.description}</div>
                </div>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
