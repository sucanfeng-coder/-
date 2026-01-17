'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { User, GraduationCap } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'

export function RoleSelection() {
  const router = useRouter()
  const { setRole } = useAuth()
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher' | null>(null)

  const handleRoleSelect = (role: 'student' | 'teacher') => {
    setSelectedRole(role)
    setRole(role) // 设置用户角色
    if (role === 'student') {
      router.push('/student')
    } else {
      router.push('/teacher')
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        {/* 学生端入口 */}
        <div 
          className="card hover:shadow-lg transition-shadow cursor-pointer group"
          onClick={() => handleRoleSelect('student')}
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-200 transition-colors">
              <User className="w-8 h-8 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              我是学生
            </h2>
            <p className="text-gray-600 mb-6">
              开始我的羽毛球学习之旅，获得个性化指导和反馈
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <div>✓ 课程流程导航</div>
              <div>✓ 个性化技能分析</div>
              <div>✓ 学习进度跟踪</div>
              <div>✓ 成长档案记录</div>
            </div>
          </div>
        </div>

        {/* 教师端入口 */}
        <div 
          className="card hover:shadow-lg transition-shadow cursor-pointer group"
          onClick={() => handleRoleSelect('teacher')}
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-secondary-200 transition-colors">
              <GraduationCap className="w-8 h-8 text-secondary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              我是教师
            </h2>
            <p className="text-gray-600 mb-6">
              管理班级，分析学情，提供数据驱动的教学支持
            </p>
            <div className="space-y-2 text-sm text-gray-500">
              <div>✓ 班级数据驾驶舱</div>
              <div>✓ 学情分析报告</div>
              <div>✓ 教学资源管理</div>
              <div>✓ 智能教学建议</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="text-center mt-12">
        <p className="text-gray-500 text-sm">
          基于BOPPPS教学流程 · 支持五维能力评价
        </p>
      </div>
    </div>
  )
}